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
    scenario('rc-realm', 'script-entry', '独立工作台按部署目录加载脚本并渲染宿主消息', async root => {
        await expect(root.getByText('message = 来自宿主的问候', { exact: true })).toBeVisible();
    }),
    scenario('rc-realm', 'network-web-component', '两种远程入口更新属性时保留 Shadow DOM 草稿，卸载时清除实例', async root => {
        const draft = root.getByRole('textbox', { name: 'Web Component draft' });
        for (const format of ['var', 'module']) {
            await root.getByRole('combobox', { name: '远程入口格式' }).selectOption(format);
            await root.getByRole('button', { name: '加载远程 Web Component' }).click();
            await expect(draft).toHaveValue('Network CRAB-2026');
            await draft.fill('远程草稿');
            await root.getByRole('button', { name: '更新远程属性' }).click();
            await expect(root.getByText('Updated through the mount lifecycle')).toBeVisible();
            await expect(draft).toHaveValue('远程草稿');
            await root.getByRole('button', { name: '卸载远程内容' }).click();
            await expect(draft).toHaveCount(0);
        }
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
    scenario('rc-canvas', 'draggable', '拖动卡片后原位置释放命中区域', async root => {
        const canvas = root.locator('canvas').first();
        const sourcePosition = { x: 70, y: 85 };
        const targetPosition = { x: 220, y: 85 };
        // The docs can restore the fragment as preceding demos finish loading.
        // Reacquire the card on hover, then let Playwright resolve both points
        // against the current canvas for a single drag.
        await expect.poll(async () => {
            await canvas.hover({ position: sourcePosition });
            return canvas.evaluate(node => globalThis.getComputedStyle(node).cursor);
        }).toBe('grab');
        await canvas.dragTo(canvas, { sourcePosition, targetPosition, steps: 8 });
        await canvas.hover({ position: sourcePosition });
        await expect(canvas).not.toHaveCSS('cursor', 'grab');
        await canvas.hover({ position: targetPosition });
        await expect(canvas).toHaveCSS('cursor', 'grab');
    }),
];
