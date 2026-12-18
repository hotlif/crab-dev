import { checkDemoRequests } from './demo-requests.mjs';
import { configureBrowserEnvironment } from '../../scripts/visual/browser-environment.mjs';
import { checkHomePaint } from './home-paint.mjs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createDocsPreview } from '../../.website/scripts/dev/preview-docs.mjs';

configureBrowserEnvironment();
// Playwright reads the Windows browser cache path when its module loads.
const { chromium } = await import('@playwright/test');
const server = createDocsPreview({ root: resolve(process.argv[2] ?? '.website/docs-dist') });
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
    browser = await chromium.launch({ executablePath: process.env.CRAB_TEST_BROWSER_PATH || undefined });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
    const scripts = [];
    const styles = [];
    const fonts = [];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => {
        if (['script', 'stylesheet', 'font'].includes(request.resourceType())) errors.push(request.url());
    });
    page.on('response', response => {
        const file = new URL(response.url()).pathname;
        const type = response.request().resourceType();
        if (type === 'font') {
            fonts.push(response);
            if (!response.ok()) errors.push(file);
        }
        const css = type === 'stylesheet' || file.endsWith('.css');
        if (!css && type !== 'script' && !/\.m?js$/.test(file)) return;
        if (!response.ok()) errors.push(file);
        (css ? styles : scripts).push(response);
    });
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    const html = await page.goto(url, { waitUntil: 'networkidle' });
    const markup = await html.body();
    const htmlGzip = gzipSync(markup, { level: 9 }).length;
    await page.locator('.crab-build-controls').waitFor();
    await checkSearchGlyph(page.locator('.crab-docs-rail-search'));
    const measure = responses => Promise.all(responses.map(async response => {
        const body = await response.body();
        return { file: new URL(response.url()).pathname, bytes: body.length, gzip: gzipSync(body, { level: 9 }).length };
    }));
    const [files, sheets] = await Promise.all([measure(scripts), measure(styles)]);
    console.table([...files, ...sheets]);
    const entry = files.find(item => /^\/entry\.[^/]+\.js$/.test(item.file));
    assert.ok(entry, 'Missing production entry');
    const total = resources => resources.reduce((sum, item) => ({ bytes: sum.bytes + item.bytes, gzip: sum.gzip + item.gzip }), { bytes: 0, gzip: 0 });
    assert.ok(sheets.length, 'Missing production stylesheets');
    const home = total(files);
    const css = total(sheets);
    const critical = await page.locator('style[data-home-critical]').textContent();
    css.bytes += Buffer.byteLength(critical);
    css.gzip += gzipSync(critical, { level: 9 }).length;
    console.log({ entry, home, css });
    assert.equal(await page.locator(".crab-home-title-group").evaluate(el => globalThis.getComputedStyle(el).animationName), "none");
    assert.equal(await page.locator('link[rel=preload][as=font][crossorigin]').count(), 1);
    const initialFonts = await measure(fonts);
    assert.deepEqual(initialFonts.map(item => item.file), ['/fonts/roboto-core.woff2']);
    const font = initialFonts[0].bytes;
    const stage = page.locator('.crab-home-stage');
    await stage.locator('.crab-build').waitFor();
    assert.equal(await stage.locator('input').count(), 0, 'Interactive form mounted before selection');
    const requests = files.length + sheets.length + initialFonts.length;
    const compressed = home.gzip + total(sheets).gzip + font + htmlGzip;
    console.log({ font, requests, htmlGzip, compressed });
    const controls = page.getByRole('group', { name: '预览外观' });
    assert.equal(await controls.count(), 0, 'Offscreen showcase mounted on initial load');
    await page.setViewportSize({ width: 1920, height: 1080 });
    await controls.waitFor();
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator('.crab-home-component-wall').count(), 0, "Offscreen form loaded with preview header");
    const header = total(await measure(scripts.slice(files.length)));
    const headerCss = total(await measure(styles.slice(sheets.length)));
    const beforeFields = scripts.length;
    await page.locator('#component-preview').scrollIntoViewIfNeeded();
    await page.locator('.crab-home-component-wall').waitFor();
    await page.waitForLoadState('networkidle');
    const [previewScripts, previewSheets] = await Promise.all([
        measure(scripts.slice(files.length)), measure(styles.slice(sheets.length)),
    ]);
    const preview = total(previewScripts);
    const fields = total(previewScripts.slice(beforeFields - files.length));
    const combinedCss = total([...sheets, ...previewSheets]);
    combinedCss.bytes += Buffer.byteLength(critical);
    assert.ok(fields.bytes, 'Missing deferred preview scripts');
    console.log({ header, headerCss, fields, preview, combinedCss });
    await page.evaluate(() => globalThis.document.fonts.load('16px Roboto', 'é'));
    assert.equal(fonts.filter(response => response.url().endsWith('/fonts/roboto-latin.woff2')).length, 1);
    assert.deepEqual(errors, []);
    const budgets = [
        ['entry', entry.bytes, 240000], ['entry gzip', entry.gzip, 68000],
        ['home', home.bytes, 280000], ['home gzip', home.gzip, 83000],
        ['home CSS', css.bytes, 270000], ['home CSS gzip', css.gzip, 36000],
        ['core font', font, 25000], ['home requests', requests, 15],
        ['compressed home', compressed, 145000], ['home HTML gzip', htmlGzip, 3000],
        // Shared controls moved out of the initial pool. Count them exactly once
        // at the first viewport that needs them, including a direct scroll.
        ['large viewport JS', home.bytes + header.bytes, 320000],
        ['large viewport CSS', css.bytes + headerCss.bytes, 285000],
        ['home + preview JS', home.bytes + preview.bytes, 640000],
        ['home + preview CSS', combinedCss.bytes, 535000],
    ];
    const exceeded = budgets.filter(([, actual, limit]) => actual > limit);
    assert.ok(!exceeded.length, exceeded.map(([name, actual, limit]) =>
        name + ' exceeds budget: ' + actual + ' > ' + limit + ' (+' + (actual - limit) + ')').join('\n'));
    await page.close();
    await checkDeferredStyles(browser, url);
    await checkDemoPreload(browser, url);
    await checkDemoRequests(browser, server);
    for (const viewport of [{ width: 390, height: 844 }, { width: 824, height: 841 }, { width: 1440, height: 900 }]) {
        await checkHomePaint(browser, url, viewport);
    }
} finally {
    await browser?.close();
    server.close();
}

async function checkSearchGlyph(trigger) {
    const icon = trigger.locator('svg');
    await icon.waitFor();
    const painted = await icon.evaluate(svg => ['circle', 'path'].every(tag => {
        const style = globalThis.getComputedStyle(svg.querySelector(tag));
        return style.fill === 'none' && style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
    }));
    assert.ok(painted, 'Search lens and handle must render before opening the search dialog');
}

async function checkDeferredStyles(browser, url) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const searchAssets = [];
    page.on('request', request => {
        if (request.url().includes('search-dialog')) searchAssets.push(request.url());
    });
    await page.goto(url + 'components/rc-select');
    await checkSearchGlyph(page.locator('.crab-docs-filter-toggle:visible'));
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ['', 'components/rc-select']) {
        await page.goto(url + route);
        await page.getByRole('button', { name: '导航', exact: true }).click();
        const drawer = page.locator('.crab-docs-mobile-drawer:visible');
        await drawer.waitFor();
        const width = await drawer.locator('[data-placement="left"]').first().evaluate(el => el.getBoundingClientRect().width);
        assert.equal(width, 272, 'Mobile drawer should use the site width on first open');
    }
    assert.deepEqual(searchAssets, [], 'Opening navigation should not load search');
    await page.close();
}

// Guard the request chain instead of wall-clock timings on shared CI machines.
async function checkDemoPreload(browser, url) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const followUp = page.waitForResponse(response =>
        response.url().includes('/validation.demo.') && response.url().endsWith('.js')
        && response.request().resourceType() === 'fetch' && response.ok()
    );
    await page.goto(url + 'components/rc-form');
    await page.locator('[data-component-hero="rc-form"] [data-federated-demo][aria-busy="false"]').waitFor();
    const hints = await page.locator('link[rel=preload][as=fetch][href*="/federated-demos/"]').evaluateAll(
        links => links.map(link => new URL(link.href).pathname)
    );
    assert.ok(hints.length <= 33, 'Too many speculative demo requests');
    assert.equal(new Set(hints).size, hints.length, 'Duplicate demo preload');
    assert.ok(hints.every(path => path.startsWith('/federated-demos/di/')));
    assert.ok(!hints.some(path => path.endsWith('/wake-federation.json')));
    const lock = await (await page.request.get(url + 'federated-demos/di/lock.json')).json();
    const manifest = JSON.parse(lock.manifestText);
    const demo = manifest.exposes['./demo'];
    const startup = [manifest.remoteEntry, demo.entry, ...demo.css, ...demo.synchronousAssets];
    assert.ok(!startup.some(asset => hints.some(path => path.endsWith(asset.url.slice(1)))),
        'Wake already downloads startup assets');
    assert.ok(hints.some(path => path.includes('/base.demo') && path.endsWith('.js')));
    assert.ok(!hints.some(path => path.includes('/validation.demo')));
    await followUp;
    assert.equal(await page.locator('[data-component-demo-id] [data-federated-demo][aria-busy="false"]').count(), 0,
        'Idle downloads should not mount offscreen form demos');
    await page.close();
}
