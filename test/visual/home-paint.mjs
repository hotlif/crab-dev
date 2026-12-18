import assert from 'node:assert/strict';

// Gate external JS and CSS instead of setting a hardware-dependent CI timeout
// for the network. Both paints must happen while the application is unavailable.
export async function checkHomePaint(browser, url, viewport) {
    const dark = viewport.width < 900;
    const page = await browser.newPage({
        viewport, colorScheme: viewport.width === 824 ? 'dark' : 'light', serviceWorkers: 'block',
    });
    const { promise: gate, resolve: release } = Promise.withResolvers();
    const home = Promise.withResolvers();
    const preview = Promise.withResolvers();
    try {
        // Exercise both the system preference and a saved override before any sheet arrives.
        if (viewport.width === 390) await page.addInitScript(() => globalThis.localStorage.setItem('wake-docs-theme', 'dark'));
        await page.addInitScript(() => {
            globalThis.homePlaceholders = 0;
            new globalThis.MutationObserver(records => {
                for (const record of records) {
                    for (const node of record.addedNodes) {
                        if (node.matches?.('.crab-docs-page-placeholder') || node.querySelector?.('.crab-docs-page-placeholder')) {
                            globalThis.homePlaceholders++;
                        }
                    }
                }
            }).observe(globalThis.document, { childList: true, subtree: true });
            const observer = new globalThis.PerformanceObserver(list => {
                const entry = list.getEntries().at(-1);
                globalThis.homeLcp = { time: entry.startTime, element: entry.element };
            });
            observer.observe({ type: 'largest-contentful-paint', buffered: true });
        });
        await page.route(/\.(css|js)$/, async route => {
            await gate;
            const file = new URL(route.request().url()).pathname;
            if (/^\/index\..*\.css$/.test(file)) await home.promise;
            if (/^\/heroPreview\..*\.css$/.test(file)) await preview.promise;
            await route.continue();
        });
        await page.goto(url, { waitUntil: 'commit' });
        await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length
            && globalThis.document.getElementById('crab-first-view')?.contains(globalThis.homeLcp?.element), null, { timeout: 5000 });
        const early = await page.evaluate(async () => {
            await globalThis.document.fonts.ready;
            await new Promise(resolve => globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)));
            const heading = globalThis.document.querySelector('#crab-first-view h1');
            const { x, y } = heading.getBoundingClientRect();
            return { x, y, fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime,
                lcp: globalThis.homeLcp.time, released: performance.now() };
        });
        assert.ok(early.fcp > 0 && early.lcp >= early.fcp);
        const bottom = locator => locator.evaluate(node => Math.round(globalThis.innerHeight - node.getBoundingClientRect().bottom));
        if (dark) assert.equal(await page.locator('html').evaluate(node => globalThis.getComputedStyle(node).backgroundColor), 'rgb(0, 0, 0)');
        assert.equal(await bottom(page.locator('#crab-first-view [role=note]')), 0);
        const cta = page.locator('#crab-first-view nav a').first();
        const button = await cta.boundingBox();
        const warning = await page.locator('#crab-first-view [role=note]').boundingBox();
        release();
        const note = page.locator('.crab-docs-alpha-note');
        await note.waitFor();
        assert.equal(await bottom(note), 0, 'Alpha note appeared below the header');
        assert.equal((await note.boundingBox()).height, warning.height, 'Alpha note changed height');
        await cta.focus();
        home.resolve();
        const stage = page.locator('.crab-home-stage');
        await stage.waitFor();
        const pending = await stage.boundingBox();
        assert.equal(await page.locator('.crab-home-stage-loading').count(), 1);
        assert.ok(await stage.locator('[data-loading=hero] [aria-busy=true]').count() > 0);
        preview.resolve();
        await page.locator('.crab-build').waitFor();
        await page.waitForLoadState('networkidle');
        const final = await page.evaluate(() => {
            const { x, y } = globalThis.document.querySelector('.crab-home-title-group h1').getBoundingClientRect();
            return { x, y, lcp: globalThis.homeLcp.time, placeholders: globalThis.homePlaceholders };
        });
        console.log('Homepage paint', viewport, { early, final });
        assert.equal(await bottom(note), 0);
        assert.equal((await stage.boundingBox()).height, pending.height);
        const action = page.locator('.crab-home-actions a').first();
        const mounted = await action.boundingBox();
        assert.ok(Math.abs(mounted.x - button.x) < 2 && Math.abs(mounted.y - button.y) < 2, 'Home action moved during startup');
        assert.ok(await action.evaluate(node => node === globalThis.document.activeElement), 'Startup lost keyboard focus');
        assert.equal(final.placeholders, 0, 'Document skeleton mounted over home content');
        assert.ok(final.lcp <= early.released, 'Largest content was replaced during application startup');
        assert.ok(Math.abs(final.x - early.x) < 2 && Math.abs(final.y - early.y) < 2, 'Home title moved during startup');
    } finally {
        release();
        home.resolve();
        preview.resolve();
        await page.close();
    }
}
