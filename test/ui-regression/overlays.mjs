import { expect } from '@playwright/test';
import { scenario } from './scenario.mjs';

export const overlays = [
    scenario('rc-dropdown-container', 'base', '键盘收起与重新展开浮层时保留输入焦点和内容', async (root, page) => {
        const trigger = root.getByRole('textbox', { name: '浮层触发输入框' });
        const panel = page.getByText('这是一个测试页面', { exact: true });
        await trigger.fill('示例');
        await expect(panel).toBeVisible();
        await trigger.press('Escape');
        await expect(panel).toBeHidden();
        await expect(trigger).toBeFocused();
        await trigger.press('ArrowDown');
        await expect(panel).toBeVisible();
        await expect(trigger).toHaveValue('示例');
        await expect(trigger).toBeFocused();
    }),
    scenario('rc-menu', 'commands', '键盘进入二级菜单执行命令后焦点返回触发器', async (root, page) => {
        const trigger = root.getByRole('button', { name: '设备操作' });
        const item = name => page.getByRole('menuitem', { name });
        await trigger.press('ArrowDown');
        await expect(item('查看状态')).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(item('导出记录')).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(item('下载 CSV')).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(root.locator('output')).toHaveText('已生成 CSV');
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await expect(trigger).toBeFocused();
    }),
    scenario('rc-message', 'queue', '重复消息合并计数并在关闭后显示下一条', async root => {
        const save = root.getByRole('button', { name: '保存巡检记录' });
        const dismiss = root.getByRole('button', { name: '关闭消息' });
        const status = root.getByRole('status');
        await save.press('Enter');
        await root.getByRole('button', { name: '复制编号' }).press('Enter');
        await save.press('Enter');
        await expect(status).toContainText('巡检记录已保存 ×2');
        await expect(status).not.toContainText('记录编号已复制');
        await dismiss.press('Space');
        // The previous item stays inert until its exit animation completes.
        await expect(status).toHaveCount(1);
        await expect(status).toContainText('记录编号已复制');
        await dismiss.press('Space');
        await expect(status).toHaveCount(0);
    }),
    scenario('rc-notification', 'tasks', '重试同一任务原位更新并可关闭通知', async root => {
        await root.getByRole('button', { name: '启动索引同步' }).click();
        const task = root.getByRole('list', { name: '后台任务' }).getByRole('button', { name: '索引同步' });
        await expect(task).toHaveAttribute('aria-pressed', 'true');
        await root.getByRole('button', { name: '重试同步' }).press('Enter');
        await expect(root.getByRole('status')).toContainText('任务已完成');
        await expect(task).toHaveCount(1);
        await root.getByRole('button', { name: '关闭通知' }).press('Enter');
        await expect(root.getByRole('status')).toHaveCount(0);
        await expect(task).toHaveCount(0);
    }),
    scenario('rc-segmented', 'disabled', '方向键跳过禁用选项且不改变整组禁用的值', async root => {
        const groups = root.getByRole('radiogroup');
        const first = groups.first();
        const disabled = groups.last();
        const day = first.getByRole('radio', { name: '日' });
        const month = first.getByRole('radio', { name: '月' });
        await expect(day).toBeChecked();
        await expect(first.getByRole('radio', { name: '周' })).toBeDisabled();
        await day.press('ArrowRight');
        await expect(month).toBeFocused();
        await expect(month).toBeChecked();
        await expect(day).not.toBeChecked();
        await expect(disabled.getByRole('radio', { name: '周' })).toBeChecked();
        await expect(disabled.locator('input:disabled')).toHaveCount(3);
    }),
];
