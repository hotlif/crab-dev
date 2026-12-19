import { expect } from '@playwright/test';
import { measureTextContrast } from '../visual/text-contrast.mjs';

function scenario(slug, demo, name, verify) {
    return {
        slug, demo, name, checkSite: true,
        run(page, root = page.locator('.demo-default-preview')) {
            return verify(root, page);
        },
    };
}

async function checkContrast(surface) {
    const { samples, failures } = await surface.evaluate(measureTextContrast);
    expect(samples.length).toBeGreaterThan(0);
    expect(failures).toEqual([]);
}

export const core = [
    scenario('rc-button', 'selected', '键盘和指针切换视图时选中项互斥', async root => {
        const list = root.getByRole('button', { name: '列表视图' });
        const card = root.getByRole('button', { name: '卡片视图' });
        await expect(list).toHaveAttribute('aria-pressed', 'true');
        await card.press('Space');
        await expect(card).toBeFocused();
        await expect(card).toHaveAttribute('aria-pressed', 'true');
        await expect(list).toHaveAttribute('aria-pressed', 'false');
        await list.click();
        await expect(card).toHaveAttribute('aria-pressed', 'false');
        await expect(list).toHaveAttribute('aria-pressed', 'true');
    }),
    scenario('rc-spin', 'wrapper', '遮罩有可访问的提示名并隔离草稿控件', async (root, page) => {
        const toggle = root.getByRole('switch', { name: '加载状态' });
        const draft = root.getByRole('switch', { name: '自动保存草稿' });
        const saving = root.getByRole('status', { name: '正在保存' });
        await expect(saving).toBeVisible();
        await expect(root.locator('[inert] [role="switch"]')).toHaveCount(1);
        await toggle.focus();
        await page.keyboard.press('Tab');
        await expect(draft).not.toBeFocused();
        await toggle.press('Space');
        await expect(saving).toHaveCount(0);
        await page.keyboard.press('Tab');
        await expect(draft).toBeFocused();
        await draft.press('Space');
        await toggle.click();
        await expect(saving).toBeVisible();
        await expect(root.locator('[inert] [role="switch"]')).toHaveCount(1);
        await toggle.click();
        await expect(draft).toHaveAttribute('aria-checked', 'false');
    }),
    scenario('rc-hooks', 'use-countdown', '倒计时暂停、继续与中途重置', async root => {
        const press = name => root.getByRole('button', { name, exact: true }).click();
        const output = root.locator('output');
        await press('开始');
        await press('暂停');
        await expect(output).toHaveText(/^已暂停 · 剩余 \d+ ms$/);
        await press('继续');
        await expect(output).toHaveText('计时中');
        await press('重置');
        await expect(output).toHaveText('待开始');
        await expect(root.getByRole('button', { name: '开始' })).toBeEnabled();
    }),
    scenario('rc-config-provider', 'nested', '局部明暗与尺寸覆盖不污染相邻配置', async root => {
        const panels = root.locator('[data-resolved-config]');
        await expect(panels).toHaveCount(4);
        const [outer, light, small, sibling] = await panels.evaluateAll(nodes =>
            nodes.map(node => JSON.parse(node.dataset.resolvedConfig)));
        expect(outer).toMatchObject({ colorMode: 'dark', locale: 'en-US', size: 'large', density: 'compact' });
        expect(light).toEqual({ ...outer, colorMode: 'light' });
        expect(small).toEqual({ ...outer, size: 'small' });
        expect(sibling).toEqual(outer);
    }),
    scenario('rc-auto-sizer', 'basic', '容器收窄和恢复时子内容跟随实际可用尺寸', async (root, page) => {
        const content = root.getByText(/^容器尺寸：/);
        // ResizeObserver can replace the content node mid-resize. Read the
        // parent and its rendered result together, from the same DOM snapshot.
        const measuredWidth = () => content.evaluateAll(nodes => {
            const el = nodes[0];
            const width = el?.parentElement?.clientWidth;
            if (nodes.length !== 1 || !width || el.textContent !== '容器尺寸：' + width + ' × 178 px') return 0;
            return width;
        });
        const viewport = page.viewportSize();
        let original = 0;
        await expect.poll(async () => {
            original = await measuredWidth();
            return original;
        }).toBeGreaterThan(0);
        const grow = viewport.width === 320;
        await page.setViewportSize({ ...viewport, width: grow ? 520 : 720 });
        await expect.poll(async () => {
            const width = await measuredWidth();
            return grow ? width > original : width > 0 && width < original;
        }).toBe(true);
        await page.setViewportSize(viewport);
        await expect.poll(measuredWidth).toBe(original);
    }),
    scenario('rc-theme', 'light-dark', '浅深主题边界独立且文字对比度达标', async root => {
        const light = root.locator('section[data-theme="light"]');
        const dark = root.locator('section[data-theme="dark"]');
        const background = el => globalThis.getComputedStyle(el).backgroundColor;
        expect(await light.evaluate(background)).not.toBe(await dark.evaluate(background));
        await checkContrast(light);
        await checkContrast(dark);
    }),
    scenario('rc-token-global', 'base', '全局色板与尺度输出正确的色值、边长和圆角', async root => {
        const swatch = root.locator('div[aria-hidden="true"]').first();
        await expect(swatch).toHaveCSS('background-color', 'oklch(0.546 0.245 262)');
        await expect(swatch).toHaveCSS('width', '64px');
        await expect(swatch).toHaveCSS('height', '64px');
        await expect(swatch).toHaveCSS('border-radius', '6px');
    }),
    scenario('rc-token-semantic', 'base', '语义表面具有可读文字、实际边框与控件圆角', async root => {
        const surface = root.getByText('语义表面', { exact: true });
        await expect(surface).toHaveCSS('border-top-width', '1px');
        await expect(surface).toHaveCSS('border-radius', '8px');
        await expect(surface).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await checkContrast(surface);
    }),
];
