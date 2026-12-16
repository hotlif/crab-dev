import { test, expect, configurations, environmentCases, applyEnvironment, captureVisual, settleFiniteAnimations } from '../../../test/visual/component-fixture.mjs';
import { sitePages, openSite, assertDocumentWidth } from './site-visual-support.mjs';

// Include the initial home route, card geometry and saved-anchor navigation.
test.describe.configure({ timeout: 60_000 });
const home = sitePages.find(page => page.id === 'home');
const environments = environmentCases.filter(environment => ['narrow', 'tablet', 'desktop', 'forced-colors', 'reduced-motion'].includes(environment.id));
for (const config of configurations) for (const environment of environments) {
    test('Site task categories ' + [config.designSystem, config.colorMode, environment.id].join(' '), {
        tag: ['@website', '@site-categories', '@chromium-only'],
        annotation: { type: 'site', description: JSON.stringify({ ...config, environment: environment.id, state: 'task-categories-keyboard' }) },
    }, async ({ page, previewOrigin }, info) => {
        await page.setViewportSize(environment.viewport ?? { width: 1440, height: 900 });
        await applyEnvironment(page, environment);
        await openSite(page, previewOrigin, home, config);
        const section = page.getByRole('region', { name: '按用途查找组件', exact: true });
        const cards = section.getByRole('article');
        const links = section.locator('.crab-home-component-links').getByRole('link');
        await expect(cards).toHaveCount(6);
        await expect(links).toHaveCount(24);
        await expect(section.getByRole('navigation', { name: '任务入口跳转', exact: true })).toHaveCount(0);
        for (const title of ['输入与操作', '信息展示', '反馈与浮层', '导航', '布局与性能', '数据与可视化']) {
            await expect(section.getByRole('navigation', { name: `${title}组件`, exact: true })).toBeVisible();
        }
        const geometry = await section.evaluate(node => {
            const articles = Array.from(node.querySelectorAll('article'));
            const firstRow = articles[0].getBoundingClientRect().top;
            return {
                width: node.clientWidth,
                rem: Number.parseFloat(getComputedStyle(globalThis.document.documentElement).fontSize),
                columns: articles.filter(article => Math.abs(article.getBoundingClientRect().top - firstRow) < 1).length,
                overflow: articles.some(article => article.scrollWidth > article.clientWidth + 1),
            };
        });
        expect(geometry.columns).toBe(geometry.width >= 64 * geometry.rem ? 3 : geometry.width >= 40 * geometry.rem ? 2 : 1);
        expect(geometry.overflow).toBe(false);
        await assertDocumentWidth(page, info);
        await expect(links.first()).toHaveAccessibleName('按钮');
        await expect(links.last()).toHaveAccessibleName('画布');

        const catalog = section.getByRole('link', { name: '查看全部组件', exact: true });
        await catalog.focus();
        await catalog.press('Tab');
        for (let index = 0; index < await links.count(); index += 1) {
            const link = links.nth(index);
            await expect(link).toBeFocused();
            await expect(link).toBeInViewport();
            expect(await link.evaluate(node => node.matches(':focus-visible') && Number.parseFloat(getComputedStyle(node).outlineWidth) > 0)).toBe(true);
            if (index < await links.count() - 1) await link.press('Tab');
        }
        await links.first().hover();
        await settleFiniteAnimations(page);
        await section.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
        await captureVisual(section, [config.designSystem, config.colorMode, environment.id, 'task-categories'].join('-') + '.png', info);
        if (environment.id === 'desktop') {
            await page.goto(previewOrigin + '/#home-data-visualization');
            await expect(page.locator('#home-data-visualization')).toBeInViewport();
        }
    });
}

test('The home preview keeps a black canvas and a single desktop control row', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1352, height: 900 });
    await openSite(page, previewOrigin, home, { designSystem: 'crab', colorMode: 'dark' });
    const controls = page.getByRole('group', { name: '预览外观' });
    await expect(controls).toHaveCount(0);
    await page.locator('#component-preview').scrollIntoViewIfNeeded();
    await expect(controls).toBeVisible();
    const rows = await controls.getByRole('radiogroup').evaluateAll(nodes =>
        nodes.map(node => Math.round(node.getBoundingClientRect().top)));
    expect(rows).toHaveLength(3);
    expect(new Set(rows).size).toBe(1);
    const surface = page.locator('.crab-home-demo-surface');
    const name = surface.getByRole('textbox', { name: '工作区名称' });
    await name.fill('版本规划');
    const option = name => controls.getByRole('radio', { name, exact: true });
    await option('葡萄紫').locator('..').click();
    await expect(option('葡萄紫')).toBeChecked();
    await expect(surface).toHaveAttribute('data-crab-brand', /.+/);
    for (const element of [page.locator('.crab-docs').first(), page.locator('.crab-docs-topbar'), surface]) {
        const bytes = await element.evaluate(node => {
            const ctx = document.createElement('canvas').getContext('2d');
            ctx.fillStyle = getComputedStyle(node).backgroundColor;
            ctx.fillRect(0, 0, 1, 1);
            return Array.from(ctx.getImageData(0, 0, 1, 1).data);
        });
        expect(bytes).toEqual([0, 0, 0, 255]);
    }
    await option('亮色').locator('..').click();
    await expect(option('亮色')).toBeChecked();
    await expect(surface).toHaveAttribute('data-theme', 'light');
    await page.getByRole('button', { name: '重置外观' }).click();
    await expect(surface).toHaveAttribute('data-theme', 'dark');
    await expect(surface).not.toHaveAttribute('data-crab-brand', /.+/);
    await expect(name).toHaveValue('版本规划');
    for (const width of [360, 320]) {
        await page.setViewportSize({ width, height: 880 });
        const clipped = await controls.locator('[data-segment-label]').evaluateAll(nodes =>
            nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent));
        expect(clipped).toEqual([]);
    }
});

test('The home preview hands off the current screen until explicitly released', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 953, height: 841 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openSite(page, previewOrigin, home, { designSystem: 'crab', colorMode: 'light' });
    const preview = page.locator('#component-preview');
    const button = name => preview.getByRole('button', { name, exact: true });
    await preview.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(preview).toHaveAttribute('data-tour', 'paused');
    await button('继续演示').click({ timeout: 3000 });
    const name = preview.getByRole('textbox', { name: '工作区名称' });
    await name.hover();
    await expect(preview).toHaveAttribute('data-tour', 'playing');
    const surface = preview.locator('.crab-home-demo-surface');
    await expect(surface).toHaveAttribute('data-theme', 'dark');
    await button('暂停演示').click();
    await expect(preview).toHaveAttribute('data-tour', 'paused');
    await button('获取控制').click();
    await expect(surface).toHaveAttribute('data-theme', 'dark');
    await expect(preview.locator('.crab-tour-pointer')).not.toHaveAttribute('data-visible', '');
    await name.fill('设计草稿');
    await page.mouse.move(0, 0);
    await expect(preview).toHaveAttribute('data-tour', 'manual');
    await button('释放控制').click();
    await expect(preview).toHaveAttribute('data-tour', 'playing');
    await expect(preview.locator('.crab-tour-pointer')).toHaveAttribute('data-visible', '');
    await expect(name).toHaveValue('设计草稿');
    await button('重新播放').click();
    await expect(name).toHaveValue('Crab Design');
});

test('The home scene playback button stays square and centered in both states', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 824, height: 889 });
    await openSite(page, previewOrigin, home, { designSystem: 'crab', colorMode: 'dark' });
    const controls = page.getByRole('group', { name: '组件组合演示' });
    const playback = controls.getByRole('button', { name: /^(暂停|播放)动画$/ });
    for (const width of [824, 320]) {
        await page.setViewportSize({ width, height: 889 });
        for (let i = 0; i < 2; i++) {
            const label = await playback.getAttribute('aria-label');
            const box = await playback.boundingBox();
            expect([box.width, box.height]).toEqual([32, 32]);
            const ring = await playback.locator('.crab-clock').boundingBox();
            const icon = await playback.locator('svg:not(.crab-clock)').boundingBox();
            for (const part of [ring, icon]) {
                expect(part.x + part.width / 2).toBeCloseTo(box.x + box.width / 2, 1);
                expect(part.y + part.height / 2).toBeCloseTo(box.y + box.height / 2, 1);
            }
            await playback.click();
            await expect(playback).toHaveAccessibleName(label === '暂停动画' ? '播放动画' : '暂停动画');
        }
    }
});

test('Home scene indicator follows selection and resizing', async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, home, { designSystem: 'crab', colorMode: 'light' });
    const controls = page.getByRole('group', { name: '组件组合演示' });
    for (const [width, name] of [[1440, '工作台'], [320, '商店'], [824, '仪表盘']]) {
        await page.setViewportSize({ width, height: 900 });
        const tab = controls.getByRole('button', { name, exact: true });
        await tab.click();
        await expect(tab).toHaveAttribute('aria-pressed', 'true');
        await expect.poll(() => tab.evaluate(node => {
            const indicator = getComputedStyle(node.parentElement, '::before');
            const left = new window.DOMMatrixReadOnly(indicator.transform).m41;
            return Math.max(Math.abs(left - node.offsetLeft), Math.abs(parseFloat(indicator.width) - node.offsetWidth));
        })).toBeLessThan(1);
    }
});

test('Keyboard navigation reaches the deferred preview before the footer', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openSite(page, previewOrigin, home, { designSystem: 'crab', colorMode: 'light' });
    const last = page.locator('.crab-home-component-links a').last();
    await last.focus();
    await last.press('Tab');
    const control = page.getByRole('button', { name: '获取控制', exact: true });
    await expect(control).toBeVisible();
    if (!await control.evaluate(node => node === document.activeElement)) await page.keyboard.press('Tab');
    await expect(control).toBeFocused();
});

test('The home preview remains usable without host Temporal', async ({ page, previewOrigin }) => {
    await page.addInitScript(() => { Reflect.deleteProperty(globalThis, 'Temporal'); });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(previewOrigin + '/#component-preview');
    const preview = page.locator('#component-preview');
    await expect(preview.getByText('当前浏览器不支持 Temporal，日期选择不可用。')).toBeVisible();
    await preview.getByRole('button', { name: '获取控制' }).click();
    const name = preview.getByRole('textbox', { name: '工作区名称' });
    await name.fill('设计团队');
    await expect(name).toHaveValue('设计团队');
    expect(await page.evaluate(() => typeof globalThis.Temporal)).toBe('undefined');
});

test('Home counters leave hidden tasks and bar geometry untouched', async ({ page, previewOrigin }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openSite(page, previewOrigin, home, { designSystem: 'crab', colorMode: 'light' });
    const pool = page.locator('.crab-build');
    await pool.waitFor();
    await page.getByRole('group', { name: '组件组合演示' }).getByRole('button', { name: '商店' }).click();
    await expect(pool).toHaveAttribute('data-scene', '2');
    const writes = await pool.evaluate(async root => {
        let changes = 0;
        const observer = new MutationObserver(records => { changes += records.length; });
        for (const node of root.querySelectorAll('.crab-task, .crab-build-stat svg')) {
            observer.observe(node, { subtree: true, attributes: true, characterData: true, childList: true });
        }
        const deadline = performance.now() + 5000;
        try {
            while (root.dataset.phase !== 'page' || root.querySelector('.crab-build-stat strong').textContent !== '¥ 8,620') {
                if (performance.now() > deadline) throw new Error('Store counter did not finish');
                await new Promise(resolve => requestAnimationFrame(resolve));
            }
            return changes;
        } finally {
            observer.disconnect();
        }
    });
    expect(writes).toBe(0);
    const chart = pool.locator('.crab-build-stat svg').first();
    expect(await chart.evaluate(svg => {
        const { x, y, width, height } = svg.getBBox();
        return [x, y, width, height];
    })).toEqual([0, 0, 53, 30]);
    await page.getByRole('group', { name: '组件组合演示' }).getByRole('button', { name: '工作台' }).click();
    await expect(pool).toHaveAttribute('data-phase', 'page');
    await expect(pool.locator('.crab-task progress').first()).toHaveAttribute('value', '80');
});
