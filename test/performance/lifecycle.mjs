import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createDocsPreview } from '../../.website/scripts/dev/preview-docs.mjs';
import { configureBrowserEnvironment } from '../../scripts/visual/browser-environment.mjs';
import { loadLibraryManifest } from '../../scripts/library-manifest.mjs';
import { assertCoverage, assertPrepared, scenarios, viewport } from './config.mjs';
import { inspect, lifecycleSummary } from './lifecycle-policy.mjs';
import { measure } from './scenarios.mjs';

assertCoverage((await loadLibraryManifest()).packages);
const rounds = process.argv.includes('--stress') ? 40 : 10;
const out = '.tmp/performance';
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

if (process.argv.includes('--prepared')) {
    const built = JSON.parse(await readFile('.tmp/workbench.json', 'utf8'));
    assertPrepared(built, process.env.GITHUB_RUN_ID, revision, [...new Set(scenarios.map(s => s.slug))]);
}

async function interact(page, scenario) {
    if (scenario.slug !== 'rc-pdf-editor') return measure(page, scenario, 0, process.cwd());
    // Playwright's file chooser retains input handles in the same document.
    const bytes = await readFile('components/rc-pdf-editor/public/fixtures/visual-document.pdf');
    await page.evaluate(data => {
        const transfer = new globalThis.DataTransfer();
        transfer.items.add(new globalThis.File([new Uint8Array(data)], 'test.pdf', { type: 'application/pdf' }));
        const input = globalThis.document.querySelector('input[accept*="application/pdf"]');
        input.files = transfer.files;
        input.dispatchEvent(new globalThis.Event('change', { bubbles: true }));
    }, [...bytes]);
    await page.locator('canvas:visible').first().waitFor();
    await page.locator('[aria-label="旋转页面"]:enabled').first().waitFor();
}

async function checkpoint(page, session, round) {
    await page.waitForTimeout(480);
    await session.send('HeapProfiler.collectGarbage');
    await session.send('HeapProfiler.collectGarbage');
    const { nodes, jsEventListeners: listeners } = await session.send('Memory.getDOMCounters');
    const { usedSize } = await session.send('Runtime.getHeapUsage');
    const roots = await page.evaluate(() => globalThis.previousRoots.filter(ref => ref.deref()).length);
    return { round, roots, nodes, listeners, heap: Math.round(usedSize / 1024) };
}

async function exercise(browser, scenario) {
    const { slug, id, demo } = scenario;
    const server = createDocsPreview({ root: resolve('components', slug, '.cache/performance') });
    const page = await browser.newPage({ viewport });
    const points = [];
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    try {
        server.listen(0, '127.0.0.1');
        await once(server, 'listening');
        const session = await page.context().newCDPSession(page);
        await page.goto('http://127.0.0.1:' + server.address().port + '/?__wake_demo=docs%2Fdemos%2F' + demo + '.demo.tsx');
        await page.locator('.demo-frame-root').first().waitFor();
        await page.waitForTimeout(600);
        await page.evaluate(() => { globalThis.previousRoots = []; });
        for (let round = 1; round <= rounds; round++) {
            if (round % 2 === 1) await interact(page, scenario);
            await page.evaluate(() => {
                globalThis.previousRoots.push(new globalThis.WeakRef(globalThis.document.querySelector('.demo-frame-root')));
                globalThis.postMessage({ type: 'wake:args', args: {} }, globalThis.location.origin);
            });
            await page.waitForFunction(() => !globalThis.previousRoots.at(-1).deref()?.isConnected &&
                globalThis.document.querySelector('.demo-frame-root') !== null);
            await page.waitForTimeout(scenario.run ? 100 : 490);
            if ([4, Math.floor(rounds * 0.6), rounds].includes(round)) points.push(await checkpoint(page, session, round));
            if (errors.length) throw Error(errors[0]);
        }
        return { slug, id, points };
    } catch (error) {
        console.error(slug, id, error);
        return { slug, id, points, error: true };
    } finally {
        await page.close();
        server.close();
    }
}

configureBrowserEnvironment();
const { chromium } = await import('@playwright/test');
const browser = await chromium.launch({ executablePath: process.env.CRAB_TEST_BROWSER_PATH || undefined });
const dirty = Boolean(execFileSync('git', ['status', '--porcelain', '--', 'components', 'yarn.lock'], { encoding: 'utf8' }).trim());
const report = { revision, dirty, date: new Date().toISOString(), browser: browser.version(), rounds, results: [] };
const queue = scenarios.filter(s => !s.static);
async function worker() {
    while (queue.length) {
        const result = await exercise(browser, queue.shift());
        const label = result.error ? '未完成' : inspect(result.points, rounds);
        console.log(result.slug, result.id, label);
        if (!['通过', '需复测'].includes(label)) process.exitCode = 1;
        report.results.push(result);
    }
}
try {
    await Promise.all(Array.from({ length: rounds === 40 ? 4 : 2 }, worker));
} finally {
    await browser.close();
}
report.results.sort((a, b) => (a.slug + a.id).localeCompare(b.slug + b.id));
await mkdir(out, { recursive: true });
await writeFile(out + '/lifecycle.json', JSON.stringify(report, null, 2) + '\n');
await writeFile(out + '/lifecycle.md', lifecycleSummary(report) + '\n\n');
