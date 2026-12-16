import { readFile, readdir } from 'node:fs/promises';
import { test, expect, captureVisual, settleFiniteAnimations } from '../../../test/visual/component-fixture.mjs';
import { openSite, toggleMode, chooseMode, assertDocumentWidth, openAppearance, readySitePage } from './site-visual-support.mjs';

const overview = JSON.parse(await readFile(new URL('../../content/catalog/overview.json', import.meta.url), 'utf8'));
const buttonDocs = new URL('../../../components/rc-button/docs/', import.meta.url);
const { demoDesigns = {}, heroDemo } = JSON.parse(await readFile(new URL('presentation.json', buttonDocs), 'utf8'));
const files = await readdir(new URL('demos/', buttonDocs));
const demoNames = design => files.filter(name => name.endsWith('.demo.tsx') && !/^visual-(matrix|states)\./.test(name)
    && (!demoDesigns[name] || demoDesigns[name].includes(design)));
const definition = { path: '/components/rc-button', heading: 'Button 按钮' };

test('component example navigation keeps tabs available and returns to the selected card', async ({ page, previewOrigin }, info) => {
    const config = { designSystem: 'crab', colorMode: 'light' };
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openSite(page, previewOrigin, definition, config);
    const tabs = page.getByRole('tablist').first();
    const outline = page.getByRole('navigation', { name: '章节导航' });
    const cards = page.locator('[data-component-demo-id]');
    await expect(cards.first()).toBeVisible();
    for (const width of [1920, 375, 320]) {
        await page.setViewportSize({ width, height: 820 });
        await cards.last().scrollIntoViewIfNeeded();
        await expect(tabs).toBeInViewport({ ratio: 1 });
        await expect(tabs.getByRole('tab', { name: 'API', exact: true })).toBeInViewport({ ratio: 1 });
        const toggle = page.getByRole('button', { name: '本页内容', exact: true });
        if (width < 1280) await toggle.click();
        await expect(outline.locator('a[href*="#demo-"]')).toHaveCount(await cards.count());
        const link = outline.getByRole('link', { name: '图标位置', exact: true });
        const target = page.locator('#' + (await link.getAttribute('href')).split('#')[1]);
        const expectCurrentExample = () => width < 1280
            ? expect(toggle).toContainText('图标位置')
            : expect(link).toHaveAttribute('aria-current', 'location');
        await link.click();
        await expect(target).toBeFocused();
        await expect(target.locator('[data-federated-demo]')).toHaveAttribute('aria-busy', 'false');
        await expectCurrentExample();
        await expect(target).toBeInViewport();
        const bar = width < 1280 ? toggle : tabs;
        const above = await bar.boundingBox();
        expect((await target.boundingBox()).y).toBeGreaterThanOrEqual(above.y + above.height - 1);
        await tabs.getByRole('tab', { name: 'API', exact: true }).click();
        await expect(page.locator('.crab-docs-api').first()).toBeInViewport();
        await tabs.getByRole('tab', { name: '组件预览', exact: true }).click();
        await expect(target).toBeInViewport();
        await expectCurrentExample();
        await expect(tabs).toBeInViewport({ ratio: 1 });
        await assertDocumentWidth(page, info);
    }
});

test('component example navigation realigns a reloaded link after live examples mount', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 375, height: 820 });
    await page.goto(previewOrigin + '/components/rc-button#demo-icon-after');
    const card = page.locator('#demo-icon-after');
    const ready = card.locator('[data-federated-demo]');
    await expect(ready).toHaveAttribute('aria-busy', 'false');
    await page.reload();
    await expect(ready).toHaveAttribute('aria-busy', 'false');
    const toggle = page.getByRole('button', { name: '本页内容', exact: true });
    await expect(toggle).toContainText('图标位置');
    await expect.poll(async () => {
        const toolbar = await toggle.boundingBox();
        const gap = (await card.boundingBox()).y - toolbar.y - toolbar.height;
        return gap >= 0 && gap < toolbar.height;
    }).toBe(true);
    await page.mouse.move(180, 550);
    await page.mouse.wheel(0, 650);
    await expect(toggle).not.toContainText('图标位置');
});

test('component introduction search reveals the requested row across routes and tabs', async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    for (const [term, id] of [
        ['Select onValueChange', 'api-SelectProps-onValueChange'],
        ['Button onMouseOver', 'api-ButtonPropsNativeAttributes-onMouseOver'],
        ['图标位置', 'demo-icon-after'],
        ['Button appearance', 'api-ButtonProps-appearance'],
    ]) {
        await page.getByRole('button', { name: '搜索文档', exact: true }).click();
        const input = page.getByRole('combobox', { name: '搜索组件、属性或教程' });
        await input.fill(term);
        await expect(page.getByRole('option', { selected: true })).toHaveAccessibleName(term.split(' ').at(-1));
        await input.press('Enter');
        await expect(page).toHaveURL(new RegExp('#' + id + '$'));
        await expect(page.locator('#' + id)).toBeInViewport();
    }
});

test('component introduction keeps prototype chapters and API deep links accessible', async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    const tabs = page.getByRole('tablist').first().getByRole('tab');
    await expect(tabs).toHaveText(['设计原型', '组件预览', 'API']);
    await tabs.first().click();
    await page.locator('.crab-docs-prototype-intro a[href="#button-states"]').click();
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#button-states-heading')).toBeInViewport();
    await page.goto(previewOrigin + '/components/rc-select#api-SelectProps-onValueChange');
    await expect(page.getByRole('tab', { name: 'API', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#api-SelectProps-onValueChange')).toBeInViewport();
});

test('component introduction connects city search, quick start and related controls', async ({ page, previewOrigin }, info) => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await openSite(page, previewOrigin, { path: '/components/rc-select', heading: 'Select 选择器' }, { designSystem: 'crab', colorMode: 'light' });
    const hero = page.locator('[data-component-hero]');
    const field = hero.getByRole('combobox', { name: '工作城市' });
    await expect(field).toBeVisible();
    await field.click();
    await page.keyboard.insertText('杭州');
    await expect(page.getByRole('option', { name: '杭州' })).toBeVisible();
    await expect(page.getByRole('option', { name: '上海' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(field).toBeFocused();
    const code = page.locator('.crab-docs-prose .crab-docs-code').first();
    await expect(code).toContainText('import Select from "@crab-dev/rc-select"');
    await expect(code.getByRole('button', { name: '复制' })).toBeVisible();
    for (const width of [1440, 768, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await assertDocumentWidth(page, info);
        const block = await code.boundingBox();
        expect(block.x + block.width).toBeLessThanOrEqual(width);
        const tops = await page.getByRole('tablist').first().getByRole('tab')
            .evaluateAll(links => links.map(link => link.getBoundingClientRect().top));
        expect(new Set(tops).size).toBe(1);
    }
    await page.locator('.crab-docs-related').getByRole('link', { name: /Radio/ }).click();
    await expect(page).toHaveURL(/\/components\/rc-radio$/);
});

test('component introduction keeps long examples in a keyboard accessible scroll area', async ({ page, previewOrigin }, info) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openSite(page, previewOrigin, { path: '/components/rc-virtual', heading: 'Virtual 虚拟滚动' }, { designSystem: 'crab', colorMode: 'light' });
    const pre = page.locator('.crab-docs-code pre').first();
    await pre.focus();
    await expect(pre).toBeFocused();
    const { height, content } = await pre.evaluate(node => ({ height: node.clientHeight, content: node.scrollHeight }));
    expect(height).toBeLessThan(content);
    await pre.press('Control+End');
    await expect.poll(() => pre.evaluate(node => node.scrollTop + node.clientHeight)).toBeGreaterThanOrEqual(content - 1);
    await assertDocumentWidth(page, info);
});

test('component introduction lets readers sort orders and select rows', async ({ page, previewOrigin }, info) => {
    await openSite(page, previewOrigin, { path: '/components/rc-table', heading: 'Table 表格' }, { designSystem: 'crab', colorMode: 'dark' });
    const table = page.locator('[data-component-hero]');
    const amount = table.getByRole('columnheader', { name: /金额/ });
    await amount.click({ timeout: 10000 });
    await expect(amount).toHaveAttribute('aria-sort', /ascending|descending/);
    await expect(table.getByRole('checkbox').first()).toBeVisible();
    await page.setViewportSize({ width: 320, height: 800 });
    await assertDocumentWidth(page, info);
});

for (const [designSystem, headline] of Object.entries({ crab: '为复杂的工作界面而设计' })) {
    test(`home and catalog follow the document design ${designSystem}`, async ({ page, previewOrigin }, info) => {
        const home = { id: 'home', path: '/', heading: 'Crab UI' };
        await page.setViewportSize({ width: 1440, height: 960 });
        await openSite(page, previewOrigin, home, { designSystem, colorMode: 'light' });
        await expect(page.locator('.crab-home-headline')).toContainText(headline);
        await assertDocumentWidth(page, info);
        await captureVisual(page, `home-${designSystem}-desktop.png`, info);
        await page.setViewportSize({ width: 375, height: 812 });
        await assertDocumentWidth(page, info);
        await captureVisual(page, `home-${designSystem}-mobile.png`, info);
        await chooseMode(page, 'dark');
        await page.setViewportSize({ width: 1440, height: 960 });
        const catalog = { id: 'catalog', path: '/learn/components', heading: '组件目录' };
        await page.goto(previewOrigin + catalog.path);
        await readySitePage(page, catalog, { designSystem, colorMode: 'dark' });
        const button = page.locator('.crab-catalog-item').filter({ hasText: 'Button' }).first();
        await expect(button).toContainText(overview['rc-button']);
        await button.scrollIntoViewIfNeeded();
        await expect.poll(() => button.evaluate(node => globalThis.getComputedStyle(node.closest('.crab-catalog-section')).opacity)).toBe('1');
        await settleFiniteAnimations(page);
        await assertDocumentWidth(page, info);
        await captureVisual(page, `catalog-${designSystem}-desktop.png`, info);
        await page.setViewportSize({ width: 375, height: 812 });
        await button.scrollIntoViewIfNeeded();
        await settleFiniteAnimations(page);
        await assertDocumentWidth(page, info);
        await captureVisual(page, `catalog-${designSystem}-mobile.png`, info);
    });
}

for (const designSystem of ['crab']) for (const colorMode of ['light', 'dark']) {
    test(`shared component guide and filtered examples ${designSystem} ${colorMode}`, async ({ page, previewOrigin }, info) => {
        await page.setViewportSize({ width: 1440, height: 960 });
        await openSite(page, previewOrigin, definition, { designSystem, colorMode });
        await expect(page.locator('.crab-docs-page-heading')).toContainText(overview['rc-button']);
        await expect(page.getByRole('heading', { name: '使用要点', exact: true })).toBeVisible();
        await page.getByRole('tab', { name: '设计原型', exact: true }).click();
        await expect(page.getByRole('link', { name: '独立查看原型' })).toHaveAttribute('href', /\/design\/button$/);
        await page.getByRole('tab', { name: '组件预览', exact: true }).click();
        await expect(page.locator('[data-design-guide], [data-design-document]')).toHaveCount(0);
        const demos = page.locator('[data-design-examples] [data-component-demo-id]');
        await expect(demos).toHaveCount(demoNames(designSystem).length);
        await expect(page.locator('[data-component-hero] [data-demo-id]')).toHaveAttribute('data-demo-id', 'docs/demos/' + heroDemo);
        const preview = page.locator('[data-component-hero] [data-federated-demo]');
        await expect(preview).toBeVisible();
        await expect(preview.locator('.crab-federated-demo')).toHaveAttribute('data-crab-design', designSystem);
        await expect(preview.locator('[data-crab-design]').first()).toBeVisible();
        expect(await preview.locator(`[data-crab-design]:not([data-crab-design="${designSystem}"])`).count()).toBe(0);
        await assertDocumentWidth(page, info);
        await captureVisual(page, `docs-${designSystem}-${colorMode}-desktop.png`, info);
        await page.locator('.crab-docs-rail-search').click();
        const search = page.getByRole('dialog', { name: '搜索文档', exact: true });
        const query = search.getByRole('combobox');
        await query.fill('链接按钮');
        await expect(search.getByRole('option', { name: '链接按钮', exact: true })).toBeVisible();
        await query.fill('macOS Tahoe');
        const desktopDemo = search.getByRole('option', { name: 'macOS Tahoe：桌面控件与浮动玻璃操作', exact: true });
        await expect(desktopDemo).toHaveCount(0);
        await query.press('Escape');
        await expect(search).not.toBeVisible();
        await page.setViewportSize({ width: 375, height: 812 });
        await assertDocumentWidth(page, info);
        const menu = await openAppearance(page, { keyboard: true });
        await page.keyboard.press('Escape');
        await expect(menu).not.toBeVisible();
        await expect(preview).toBeVisible();
        await expect(preview).toHaveAttribute('aria-busy', 'false');
        await captureVisual(page, `docs-${designSystem}-${colorMode}-mobile.png`, info);
        await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
        await expect(page.getByRole('button', { name: /^文档外观：/ })).toBeFocused();
        await assertDocumentWidth(page, info);
    });
}

test('document switching preserves the common live input and updates its design', async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-line-edit', heading: 'LineEdit 单行输入框' }, { designSystem: 'crab', colorMode: 'light' });
    const card = page.locator('[data-component-demo-id="docs/demos/simple.demo.tsx"]');
    await card.scrollIntoViewIfNeeded();
    const preview = card.locator('[data-federated-demo]');
    await expect(page.locator('[data-presentation] iframe')).toHaveCount(0);
    const input = preview.getByRole('textbox').first();
    await input.fill('切换主题保留的草稿');
    const handle = await input.elementHandle();
    for (const design of ['crab']) {
        await toggleMode(page);
        expect(await input.evaluate((node, previous) => node === previous, handle)).toBe(true);
        await expect(input).toHaveValue('切换主题保留的草稿');
        await expect(preview.locator('.crab-federated-demo')).toHaveAttribute('data-crab-design', design);
        await expect(page.locator('.crab-docs-page-heading')).toContainText(overview['rc-line-edit']);
    }
    await handle.dispose();
});

for (const failed of [false, true]) {
    test(`offscreen preload resumes after the hero ${failed ? 'fails' : 'loads'}`, async ({ page, previewOrigin }) => {
        await page.setViewportSize({ width: 1440, height: 820 });
        const lock = Promise.withResolvers();
        await page.route('**/federated-demos/*/lock.json', async route => {
            await lock.promise;
            if (failed) await route.fulfill({ status: 503 });
            else await route.continue();
        }, { times: 1 });
        try {
            await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
            const hero = page.locator('[data-component-hero="rc-button"]');
            const demos = page.locator('[data-design-examples] [data-presentation="interactive"]');
            const entered = demos.nth(3);
            const nearby = demos.nth(5);
            const placeBelowViewport = demo => demo.evaluate(async node => {
                window.scrollBy({ top: node.getBoundingClientRect().top - window.innerHeight - 100, behavior: 'instant' });
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                return node.getBoundingClientRect().top - window.innerHeight;
            });

            expect(await placeBelowViewport(entered)).toBeGreaterThan(0);
            await expect(entered.getByText('演示进入可视区域后加载', { exact: true })).toBeVisible();
            await entered.scrollIntoViewIfNeeded();
            await expect(entered.getByText('正在加载交互演示…', { exact: true })).toBeVisible();

            const distance = await placeBelowViewport(nearby);
            expect(distance).toBeGreaterThan(0);
            expect(distance).toBeLessThan(300);
            await expect(nearby.getByText('演示进入可视区域后加载', { exact: true })).toBeVisible();
            lock.resolve();
            if (failed) {
                await expect(hero.getByText('预览暂时无法显示。', { exact: true })).toBeVisible();
                // Visible cards can grow to show retry actions after the shared lock fails.
                const distanceAfterFailure = await placeBelowViewport(nearby);
                expect(distanceAfterFailure).toBeGreaterThan(0);
                expect(distanceAfterFailure).toBeLessThan(300);
            } else {
                await expect(hero.locator('[data-federated-demo]')).toHaveAttribute('aria-busy', 'false');
            }
            await expect(nearby.locator('[data-federated-demo] .crab-federated-demo')).toBeVisible();
            expect(await nearby.evaluate(node => node.getBoundingClientRect().top)).toBeGreaterThan(820);
        } finally {
            lock.resolve();
        }
    });
}

test('production demos share parallel verified GETs over HTTPS', async ({ page, previewOrigin }) => {
    const productionOrigin = 'https://crab-docs.test';
    const verifiedGets = new Map();
    let headRequests = 0;
    let pendingVerifications = 0;
    let concurrentVerifications = 0;
    let corruptStyles = false;
    let corruptedResponses = 0;

    await page.route(productionOrigin + '/**', async route => {
        const request = route.request();
        const url = new URL(request.url());
        const asset = url.pathname.startsWith('/federated-demos/') && url.pathname.includes('/federation/');
        const verification = asset && request.method() === 'GET' && request.resourceType() === 'fetch';
        if (verification) {
            verifiedGets.set(url.pathname, (verifiedGets.get(url.pathname) ?? 0) + 1);
            pendingVerifications++;
            concurrentVerifications = Math.max(pendingVerifications, concurrentVerifications);
        }
        try {
            const response = await route.fetch({ url: new URL(url.pathname + url.search, previewOrigin).href });
            if (asset && request.method() === 'HEAD') {
                headRequests++;
                const headers = response.headers();
                delete headers['content-length'];
                await route.fulfill({ status: response.status(), headers });
            } else if (verification && corruptStyles && url.pathname.endsWith('.css')) {
                const body = await response.body();
                body[0] ^= 1;
                corruptedResponses++;
                await route.fulfill({ response, body });
            } else {
                await route.fulfill({ response });
            }
        } finally {
            if (verification) pendingVerifications--;
        }
    });

    await openSite(page, productionOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    const cards = page.locator('[data-design-examples] [data-component-demo-id]');
    await expect(cards).toHaveCount(demoNames('crab').length);
    for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        await expect(card.locator('[data-federated-demo] .crab-federated-demo')).toBeVisible({ timeout: 20_000 });
    }

    await expect(page.locator('[data-presentation] iframe')).toHaveCount(0);
    expect(headRequests).toBe(0);
    expect(verifiedGets.size).toBeGreaterThan(0);
    expect([...verifiedGets.values()].every(count => count === 1)).toBe(true);
    expect(concurrentVerifications).toBeGreaterThan(1);
    const stylesheetIntegrity = await cards.first().locator('[data-federated-demo]').evaluate(host =>
        Array.from(host.shadowRoot.querySelectorAll('link[rel="stylesheet"]'), link => link.integrity));
    expect(stylesheetIntegrity.length).toBeGreaterThan(0);
    expect(stylesheetIntegrity.every(value => value.startsWith('sha384-'))).toBe(true);

    corruptStyles = true;
    await page.reload();
    await cards.first().scrollIntoViewIfNeeded();
    await expect(cards.first().getByRole('alert')).toContainText('演示加载失败');
    await expect(cards.first().locator('[data-federated-demo] .crab-federated-demo')).toHaveCount(0);
    expect(corruptedResponses).toBeGreaterThan(0);
});
