import { expect } from '@playwright/test';

async function expectActiveItem(tree, item) {
    await expect(tree).toBeFocused();
    await expect(item).toHaveAttribute('id', /.+/);
    await expect(tree).toHaveAttribute('aria-activedescendant', await item.getAttribute('id'));
}

async function expectHandleReachable(handle) {
    await expect(handle).toBeFocused();
    // A sticky column can cover a focused handle that is still inside the grid's scroll box.
    await expect.poll(() => handle.evaluate(node => {
        const rect = node.getBoundingClientRect();
        return node.contains(node.ownerDocument.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
    })).toBe(true);
}

async function resizeColumn(page, name, tabCount) {
    const grid = page.getByRole('grid');
    const handle = page.getByRole('separator', { name: `调整 ${name} 列宽` });
    const header = grid.getByRole('columnheader').filter({ has: handle });
    const width = () => header.evaluate(node => node.getBoundingClientRect().width);
    await expect(handle).toBeVisible();
    await grid.focus();
    for (let i = 0; i < tabCount; i++) await page.keyboard.press('Tab');
    await expectHandleReachable(handle);
    const before = await width();
    await expect(handle).toHaveAttribute('aria-valuenow', String(before));
    await page.keyboard.press('ArrowRight');
    await expect.poll(width).toBeGreaterThan(before);
    await expectHandleReachable(handle);
    await expect(handle).toHaveAttribute('aria-valuenow', String(await width()));
}

export const navigation = [
    {
        slug: 'rc-tree', demo: 'keyboard', name: '取消选择后保留键盘位置', width: 390, height: 844,
        async run(page) {
            const tree = page.getByRole('tree');
            const picture = tree.getByRole('treeitem', { name: '图片' });
            await tree.focus();
            await page.keyboard.press('ArrowDown');
            await page.keyboard.press('ArrowDown');
            await expect(picture).toHaveAttribute('aria-selected', 'true');
            await page.keyboard.press('Enter');
            await expect(picture).toHaveAttribute('aria-selected', 'false');
            await expectActiveItem(tree, picture);
            await page.keyboard.press('Enter');
            await expect(picture).toHaveAttribute('aria-selected', 'true');
            await page.keyboard.press('ArrowDown');
            await expectActiveItem(tree, tree.getByRole('treeitem', { name: '视频' }));
        },
    },
    {
        slug: 'rc-tree', demo: 'expand-all', name: '虚拟滚动不遗留失效活动项', width: 390, height: 844,
        async run(page) {
            const tree = page.getByRole('tree');
            const first = tree.getByRole('treeitem', { name: '前端' });
            await page.getByRole('button', { name: '展开全部' }).click();
            await expect(tree.getByRole('treeitem', { name: 'Hooks' })).toBeVisible();
            // Children become visible while their rows are still growing. A wheel
            // event during expansion is clamped to the temporary scroll range.
            await expect(tree.locator('[data-moving]')).toHaveCount(0);
            await tree.focus();
            await page.keyboard.press('ArrowDown');
            await expectActiveItem(tree, first);
            await tree.locator('[data-tree-viewport]').hover();
            await page.mouse.wheel(0, 1000);
            await expect(tree.getByRole('treeitem', { name: 'gin.go' })).toBeInViewport();
            await expect(first).toHaveCount(0);
            await expect(tree).toBeFocused();
            await expect.poll(() => tree.evaluate(node => {
                const id = node.getAttribute('aria-activedescendant');
                return id === null || node.contains(node.ownerDocument.getElementById(id));
            })).toBe(true);
            await page.mouse.wheel(0, -1000);
            await expect(first).toBeInViewport();
            await expectActiveItem(tree, first);
        },
    },
    {
        slug: 'rc-table', demo: 'columnResize', name: '窄屏固定列旁的调宽手柄可见且同步宽度', width: 320, height: 844,
        async run(page) {
            await resizeColumn(page, '商品名称', 2);
        },
    },
    {
        slug: 'rc-table-pro', demo: 'order-operations', name: '订单表调宽手柄同步实际列宽', width: 390, height: 844,
        async run(page) {
            await expect(page.getByRole('gridcell', { name: /ORD-/ }).first()).toBeVisible();
            await resizeColumn(page, '区域', 5);
        },
    },
    {
        slug: 'rc-table-pro', demo: 'order-operations', name: '快速调宽时手柄避开垂直滚动条', width: 390, height: 844,
        async run(page) {
            const grid = page.getByRole('grid');
            const handle = grid.getByRole('separator', { name: '调整 区域 列宽' });
            await expect(grid.getByRole('gridcell', { name: /ORD-/ }).first()).toBeVisible();
            const before = Number(await handle.getAttribute('aria-valuenow'));
            await grid.focus();
            for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
            // No layout read between Tab and ArrowRight. The browser may still
            // be dispatching the scroll caused by focus when the column grows.
            await page.keyboard.press('ArrowRight');
            await expect(handle).toHaveAttribute('aria-valuenow', String(before + 10));
            await expectHandleReachable(handle);
        },
    },
    {
        slug: 'rc-pagination', demo: 'many-pages', name: '跳转省略号消失后焦点移到当前页', width: 640,
        async run(page) {
            const jump = page.getByRole('button', { name: '向前跳转' });
            const current = page.locator('[aria-current="page"]');
            await jump.focus();
            for (const number of [18, 13, 8, 3]) {
                await page.keyboard.press('Enter');
                await expect(current).toHaveText(String(number));
            }
            await expect(jump).toHaveCount(0);
            await expect(current).toBeFocused();
        },
    },
    {
        slug: 'rc-tooltip', demo: 'basic', name: '鼠标移出时保留键盘提示与描述', width: 360,
        async run(page) {
            const button = page.getByRole('button', { name: '悬停或聚焦' });
            const tooltip = page.getByRole('tooltip');
            await page.clock.install();
            await page.keyboard.press('Tab');
            await expect(tooltip).toBeVisible();
            await button.hover();
            await page.mouse.move(1, 1);
            // Pass the default 1.5 s leave delay without sleeping the test process.
            await page.clock.fastForward(2000);
            await expect(button).toBeFocused();
            await expect(button).toHaveAccessibleDescription('提示文字');
            await expect(tooltip).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(tooltip).toBeHidden();
        },
    },
    {
        slug: 'rc-drawer', demo: 'nested', name: '关闭子抽屉后归焦父层触发器', width: 360,
        async run(page) {
            const trigger = page.getByRole('button', { name: '打开第 2 层' });
            const child = page.getByRole('dialog', { name: '第 2 层抽屉' });
            await page.getByRole('button', { name: '打开第 1 层' }).click();
            await trigger.click();
            await expect(child).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(child).toBeHidden();
            await expect(trigger).toBeFocused();
        },
    },
    {
        slug: 'rc-tabs', demo: 'closable', name: '关闭中间标签后焦点与面板一致', width: 360,
        async run(page) {
            const tab = number => page.getByRole('tab', { name: `编辑器 ${number}` });
            await tab(1).focus();
            await page.keyboard.press('ArrowRight');
            await expect(tab(2)).toBeFocused();
            await page.keyboard.press('Delete');
            await expect(tab(2)).toHaveCount(0);
            await expect(tab(3)).toBeFocused();
            await expect(tab(3)).toHaveAttribute('aria-selected', 'true');
            await expect(page.getByRole('tabpanel')).toHaveText('编辑器 3 的内容');
        },
    },
];
