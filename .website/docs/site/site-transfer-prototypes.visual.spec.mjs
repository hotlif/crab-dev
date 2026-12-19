import { Buffer } from 'node:buffer';
import { test, expect } from '../../../test/visual/component-fixture.mjs';
import { assertDocumentWidth, designIds, openSite } from './site-visual-support.mjs';

for (const designSystem of designIds) {
    for (const [colorMode, width] of [['light', 1440], ['dark', 320]]) {
        test(`Icon, Progress and Upload illustrate report delivery in ${designSystem} ${colorMode}`, { tag: ['@website'] }, async ({ page, previewOrigin }, info) => {
            await page.setViewportSize({ width, height: 830 });
            const open = (name, heading) => openSite(page, previewOrigin, { path: '/design/' + name, heading }, { designSystem, colorMode });
            await open('icon', 'Icon 图标');
            const action = page.getByRole('button', { name: '下载报告', exact: true });
            await expect(action.locator('svg')).toHaveAttribute('aria-hidden', 'true');
            await action.press('Enter');
            await expect(page.getByRole('img', { name: '已下载' })).toBeVisible();
            await assertDocumentWidth(page, info);

            await open('progress', 'Progress 进度条');
            const progress = page.getByRole('progressbar', { name: '生成报告' });
            await expect(progress).toHaveAttribute('aria-valuenow', '2');
            await page.getByRole('button', { name: '完成一份' }).click();
            await expect(progress).toHaveAttribute('aria-valuenow', '3');
            await page.getByRole('button', { name: '模拟失败' }).click();
            await expect(progress).toHaveAttribute('aria-valuenow', '3');
            await page.getByRole('button', { name: '重试' }).click();
            await page.getByRole('button', { name: '完成一份' }).click();
            await expect(progress).toHaveAttribute('aria-valuenow', '4');
            await assertDocumentWidth(page, info);

            await open('upload', 'Upload 上传');
            const status = page.locator('[data-upload-summary]');
            const file = { name: '巡检报告.pdf', mimeType: 'application/pdf', buffer: Buffer.from('local sample') };
            await page.locator('input[type=file]').setInputFiles(file);
            await expect(status).toHaveText('待提交 1 份报告');
            await page.getByRole('button', { name: '移除 巡检报告.pdf' }).click();
            await expect(status).toHaveText('尚未选择报告');
            await assertDocumentWidth(page, info);
        });
    }
}
