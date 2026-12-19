import { expect } from '@playwright/test';
import { measureTextContrast } from '../visual/text-contrast.mjs';

async function expectNoOverflow(page) {
    const overflow = await page.locator('html').evaluate(root => root.scrollWidth - root.clientWidth);
    expect(overflow, 'The document should fit its viewport').toBe(0);
}

function longContent(slug, state) {
    return {
        slug, demo: 'visual-matrix', name: '长文本下的窄屏布局',
        async run(page) {
            await page.getByLabel('长文本').check();
            await page.getByLabel('验收状态').selectOption(state);
            const scene = page.locator('[data-visual-scene]');
            await expect(scene).toHaveAttribute('data-state', state);
            await expect(scene).toContainText('abcdefghijklmnopqrstuvwxyz');
            await expectNoOverflow(page);
            if (state === 'action') {
                const buttons = scene.getByRole('button');
                await expect(buttons).toHaveCount(slug === 'rc-alert' ? 2 : 1);
                for (const button of await buttons.all()) {
                    await button.scrollIntoViewIfNeeded();
                    await expect(button).toBeInViewport({ ratio: 1 });
                    await button.click({ trial: true });
                }
            }
        },
    };
}

function labelContrast(slug, demo, name, labels) {
    return {
        slug, demo, name,
        async run(page) {
            const targets = labels(page);
            await expect(targets.first()).toBeVisible();
            for (const target of await targets.all()) {
                const { samples, failures } = await target.evaluate(measureTextContrast);
                expect(samples).not.toHaveLength(0);
                expect(failures).toEqual([]);
            }
        },
    };
}

export const layout = [
    longContent('rc-empty', 'action'),
    longContent('rc-alert', 'action'),
    longContent('rc-divider', 'vertical'),
    longContent('rc-skeleton', 'loaded'),
    {
        slug: 'rc-color-picker', demo: 'colorPicker', name: '键盘打开后面板焦点环与归焦', width: 375, height: 800,
        async run(page) {
            const trigger = page.getByRole('button', { name: '主题色', exact: true });
            await trigger.focus();
            await page.keyboard.press('Enter');
            const dialog = page.getByRole('dialog');
            await expect(dialog).toBeFocused();
            await expect(dialog).toHaveCSS('outline-style', 'solid');
            const outline = await dialog.evaluate(node => {
                const style = node.ownerDocument.defaultView.getComputedStyle(node);
                return {
                    radius: parseFloat(style.borderTopLeftRadius),
                    inset: -parseFloat(style.outlineOffset),
                    width: parseFloat(style.outlineWidth),
                    fits: node.scrollWidth <= node.clientWidth,
                };
            });
            expect(outline.radius).toBeGreaterThan(0);
            expect(outline.width).toBeGreaterThan(0);
            expect(outline.inset).toBeGreaterThanOrEqual(outline.width);
            expect(outline.fits).toBe(true);
            await page.keyboard.press('Escape');
            await expect(trigger).toBeFocused();
        },
    },
    {
        slug: 'rc-color-picker', demo: 'visual-matrix', name: '已确认颜色完整换行',
        async run(page) {
            await expect(page.getByLabel('已确认颜色')).toContainText('lightness');
            await expectNoOverflow(page);
        },
    },
    {
        slug: 'rc-color-picker', demo: 'colorPicker', name: '窄屏尺寸示例保持一组',
        async run(page) {
            const swatches = page.getByRole('button', { name: /^[小中大]号色块$/ });
            await expect(swatches).toHaveCount(3);
            const centers = await swatches.evaluateAll(nodes => nodes.map(node => {
                const { y, height } = node.getBoundingClientRect();
                return y + height / 2;
            }));
            expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1);
            await expectNoOverflow(page);
        },
    },
    {
        slug: 'rc-prose', demo: 'basic', name: '正文链接默认可辨认',
        async run(page) {
            await expect(page.getByRole('link', { name: '链接' })).toHaveCSS('text-decoration-line', 'underline');
        },
    },
    labelContrast('rc-prose', 'size', '尺寸标签对比度', page => page.getByText(/^size=/i)),
    labelContrast('rc-prose', 'semantic-tag', '语义标签对比度', page =>
        page.getByText(/^<(div|article|section|main)>$/).and(page.locator('div'))),
    labelContrast('rc-tree', 'keyboard', '键盘导航按键对比度', page => page.locator('kbd')),
    labelContrast('rc-tree', 'inline-edit', '编辑操作按键对比度', page => page.locator('kbd')),
];
