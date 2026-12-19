import { expect } from '@playwright/test';
import { join } from 'node:path';
import { repositoryRoot } from '../../scripts/library-manifest.mjs';
import { scenario } from './scenario.mjs';

export const tools = [
    scenario('rc-component-preview', 'base', '键盘折叠一份源码时保留另一份', async root => {
        const open = root.getByRole('button', { name: '收起源码' });
        await expect(open).toHaveCount(2);
        await open.first().press('Enter');
        const collapsed = root.getByRole('button', { name: '查看源码' });
        await expect(collapsed).toHaveAttribute('aria-expanded', 'false');
        await expect(open).toHaveCount(1);
        await collapsed.press('Space');
        await expect(open).toHaveCount(2);
    }),
    scenario('rc-realm', 'basic', '更新宿主消息时保留远程组件的计数', async root => {
        const counter = root.getByRole('button', { name: /远程内部状态/ });
        await counter.click();
        await expect(counter).toContainText('1');
        await root.getByRole('button', { name: /切换宿主消息/ }).click();
        await expect(root).toContainText('宿主消息 = world');
        await expect(counter).toContainText('1');
    }),
    scenario('rc-flow-diagram', 'editing', '改接连线可以撤销，切换只读后拒绝再次提交', async root => {
        const connect = root.getByRole('button', { name: '改接到 C' });
        const undo = root.getByRole('button', { name: '撤销' });
        await expect(undo).toBeDisabled();
        await connect.press('Enter');
        await expect(root.getByRole('status')).toHaveText('已提交 1 次操作');
        await undo.click();
        await expect(root.getByRole('status')).toHaveText('已提交 0 次操作');
        await root.getByRole('checkbox', { name: '只读' }).check();
        await expect(connect).toBeDisabled();
    }),
    scenario('rc-pdf-editor', 'basic', '载入本地文档后首屏可以旋转', async (root, page) => {
        const [chooser] = await Promise.all([
            page.waitForEvent('filechooser'),
            root.getByRole('button', { name: '选择 PDF 文件' }).click(),
        ]);
        await chooser.setFiles(join(repositoryRoot, 'components/rc-pdf-editor/public/fixtures/visual-document.pdf'));
        await expect(root.locator('canvas:visible').first()).toBeVisible();
        await expect(root.getByRole('button', { name: '旋转页面' })).toBeEnabled();
    }),
    scenario('rc-canvas', 'draggable', '拖动卡片后原位置释放命中区域', async (root, page) => {
        const canvas = root.locator('canvas').first();
        const position = { x: 70, y: 85 };
        await canvas.hover({ position });
        await expect(canvas).toHaveCSS('cursor', 'grab');
        await page.mouse.down();
        const bounds = await canvas.boundingBox();
        await page.mouse.move(bounds.x + 200, bounds.y + position.y, { steps: 8 });
        await page.mouse.up();
        await canvas.hover({ position });
        await expect(canvas).not.toHaveCSS('cursor', 'grab');
        await canvas.hover({ position: { x: 200, y: position.y } });
        await expect(canvas).toHaveCSS('cursor', 'grab');
    }),
];
