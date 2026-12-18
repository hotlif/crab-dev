// Run with yarn node test/visual/table-performance.mjs [baseline-dist] [candidate-dist].
// Use an idle machine. Each pair replays the same input in both directions.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { createDocsPreview } from '../../.website/scripts/dev/preview-docs.mjs';
import { configureBrowserEnvironment } from '../../scripts/visual/browser-environment.mjs';

configureBrowserEnvironment();
const { chromium } = await import('@playwright/test');
const roots = process.argv.slice(2).filter(arg => arg !== '--focus');
if (!roots.length) roots.push('.website/docs-dist');

async function sample(page, session, grid, action, sign) {
    const viewport = grid.locator('[data-table-viewport]');
    const position = () => viewport.evaluate(el => [el.scrollLeft, el.scrollTop]);
    const before = await position();
    const handle = grid.getByRole('separator').first();
    const header = grid.getByRole('columnheader', { name: '姓名', exact: true });
    const target = action === 'resize' ? handle : action === 'sort' ? header : grid;
    const box = await target.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.waitForTimeout(200);
    const metrics = async () => Object.fromEntries((await session.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    const start = await metrics();
    await page.evaluate(resize => {
        let released;
        if (resize) globalThis.addEventListener('pointerup', () => { released = performance.now(); }, { capture: true, once: true });
        const times = [];
        const tick = () => {
            times.push(performance.now());
            id = globalThis.requestAnimationFrame(tick);
        };
        let id = globalThis.requestAnimationFrame(tick);
        globalThis.finishSample = () => {
            globalThis.cancelAnimationFrame(id);
            const intervals = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b);
            return {
                ...(released === undefined ? {} : {
                    releaseFrameMs: Math.round(times.find(t => t >= released) - released),
                    releaseMaxMs: Math.round(Math.max(...times.slice(1).map((t, i) => t >= released ? t - times[i] : 0))),
                }),
                fps: Math.round(1000 * intervals.length / (times.at(-1) - times[0])),
                p95: Math.round(intervals[Math.floor(intervals.length * 0.95)]),
                max: Math.round(intervals.at(-1)),
            };
        };
    }, action === 'resize');
    await page.evaluate(() => new Promise(resolve => globalThis.requestAnimationFrame(() => resolve())));
    if (action === 'resize') {
        await page.mouse.down();
        await page.mouse.move(x + sign * 110, y, { steps: 32 });
        await page.mouse.up();
    } else if (action === 'sort') {
        await page.mouse.click(x, y);
    } else {
        for (let i = 0; i < 12; i++) {
            await page.mouse.wheel(action === 'x' ? sign * 150 : 0, action === 'y' ? sign * 240 : 0);
            await page.waitForTimeout(5);
        }
    }
    // Include the smooth scroll tail and the pointer-up commit.
    await page.waitForTimeout(400);
    const frames = await page.evaluate(() => globalThis.finishSample());
    const end = await metrics();
    if (action === 'resize') assert.ok(Math.abs((await handle.boundingBox()).x - box.x - sign * 110) < 1);
    else if (action === 'sort') assert.equal(await header.getAttribute('aria-sort'), sign > 0 ? 'ascending' : 'descending');
    else {
        const axis = action === 'x' ? 0 : 1;
        assert.ok(Math.abs((await position())[axis] - before[axis] - sign * (axis ? 2880 : 1800)) <= 1);
    }
    return { ...frames, scriptMs: Math.round(1000 * (end.ScriptDuration - start.ScriptDuration)) };
}

async function openSite(browser, root) {
    const server = createDocsPreview({ root: resolve(root) });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, reducedMotion: 'no-preference' });
    try {
        const session = await page.context().newCDPSession(page);
        await session.send('Performance.enable');
        await page.goto('http://127.0.0.1:' + server.address().port + '/components/rc-table', { waitUntil: 'domcontentloaded' });
        return { root, page, session, server };
    } catch (error) {
        await page.close();
        server.close();
        throw error;
    }
}

async function run(browser, sites, round) {
    const opened = [];
    try {
        for (const root of sites) opened.push(await openSite(browser, root));
        const focused = process.argv.includes('--focus');
        for (const [demo, actions] of Object.entries(focused ? { largeScale: ['y', 'x'], columnResize: ['resize'] } : {
            basis: ['y', 'x'], highlight: ['y', 'x'], largeScale: ['y', 'x'], sort: ['sort'], columnResize: ['resize'],
        })) {
            const targets = [];
            for (const site of opened) {
                const { page } = site;
                await page.bringToFront();
                const card = page.locator('[data-component-demo-id$="/' + demo + '.demo.tsx"]').first();
                await card.scrollIntoViewIfNeeded();
                const grid = card.getByRole('grid').first();
                await grid.waitFor();
                for (const wait of [900, 1450]) {
                    await grid.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
                    await page.waitForTimeout(wait);
                }
                targets.push({ ...site, grid });
            }
            // Alternate the same gesture between builds, then reverse the order.
            for (let pass = 0; pass < (focused ? 2 : 1); pass++) {
                for (const action of actions) for (const sign of [1, -1]) {
                    for (const { root, page, session, grid } of targets) {
                        if (targets.length > 1) await page.bringToFront();
                        const result = await sample(page, session, grid, action, sign);
                        console.log(JSON.stringify({ root, round, pass, demo, action, sign, ...result }));
                    }
                    targets.reverse();
                }
            }
        }
    } finally {
        for (const { page, server } of opened) {
            await page.close();
            server.close();
        }
    }
}

const browser = await chromium.launch({ executablePath: process.env.CRAB_TEST_BROWSER_PATH || undefined });
try {
    await run(browser, roots, 1);
    await run(browser, roots.reverse(), 2);
} finally {
    await browser.close();
}
