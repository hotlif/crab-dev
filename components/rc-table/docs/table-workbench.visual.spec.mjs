import process from 'node:process';
import { expect, test } from '../../../test/visual/component-fixture.mjs';

// The aggregate site embeds just the demo. The package build includes the catalog and toolbar.
if (process.env.CRAB_VISUAL_WORKBENCH_ROOT) {
    test.beforeEach(async ({ page, previewOrigin }) => {
        await page.setViewportSize({ width: 922, height: 893 });
        await page.goto(`${previewOrigin}/components/rc-table/workbench/#/components/docs%2Fdemos%2Fsort.demo.tsx`);
        await expect(page.getByRole('navigation', { name: '组件示例' })).toBeVisible();
        await expect(page.frameLocator('iframe').getByRole('grid')).toBeVisible();
        await page.evaluate(() => globalThis.document.fonts.ready);
    });

    test('shows the selected sort example with related column examples on first load', async ({ page }) => {
        const catalog = page.getByRole('tree');
        await expect(catalog.getByRole('treeitem', { name: '列与表头' })).toBeInViewport();
        await expect(catalog.getByRole('treeitem', { name: '列排序 · 人员薪酬核对', selected: true })).toBeInViewport();
        await page.getByRole('textbox', { name: '搜索组件' }).fill('列与表头');
        await expect(catalog.getByText('列宽调整 · 仓库库存台账')).toBeVisible();
        await expect(catalog.getByText('基础表格 · 企业采购订单')).toHaveCount(0);
        await catalog.getByText('列宽调整 · 仓库库存台账').click();
        await expect(page).toHaveURL(/columnResize\.demo\.tsx/);
        await expect(catalog.getByRole('treeitem', { name: '列宽调整 · 仓库库存台账', selected: true })).toBeVisible();
    });

    test('fits the full purchase order heading beside the desktop actions', async ({ page }) => {
        await page.getByRole('treeitem', { name: '基础表格 · 企业采购订单' }).click();
        const title = page.locator('main > header').getByText(/基础表格 · 企业采购订单/);
        await expect(title).toBeVisible();
        expect(await title.evaluate(element => element.scrollHeight <= Math.ceil(parseFloat(getComputedStyle(element).lineHeight)))).toBe(true);
    });

    test.describe('touch navigation', () => {
        test.use({ hasTouch: true });

        test('opens a different example from a deep link in the phone drawer', async ({ page }) => {
            await page.setViewportSize({ width: 320, height: 800 });
            await page.getByRole('button', { name: '打开组件列表' }).tap();
            const drawer = page.getByRole('dialog');
            await drawer.getByText('列宽调整 · 仓库库存台账').tap();
            await expect(drawer).toBeHidden();
            await expect(page).toHaveURL(/columnResize\.demo\.tsx/);
        });
    });
}
