import { expect } from '@playwright/test';
import { scenario } from './scenario.mjs';

export const display = [
    scenario('rc-avatar', 'action', '键盘激活头像一次并跳过禁用入口', async (root, page) => {
        const action = root.getByRole('button', { name: '打开个人资料' });
        const disabled = root.getByRole('button', { name: '不可用的个人资料' });
        const count = root.getByRole('status');
        await expect(disabled).toBeDisabled();
        await action.press('Enter');
        await expect(count).toHaveText('个人资料打开次数：1');
        await action.press('Space');
        await expect(count).toHaveText('个人资料打开次数：2');
        await page.keyboard.press('Tab');
        await expect(disabled).not.toBeFocused();
    }),
    scenario('rc-badge', 'wrapped', '角标缩写保留准确计数并允许操作被包裹的按钮', async root => {
        const badge = root.getByRole('status', { name: '200', exact: true });
        await expect(badge).toHaveText('99+');
        await root.getByRole('button', { name: '归档，200 条记录' }).click();
        await expect(root.getByRole('status').filter({ hasText: '归档中有 200 条记录' })).toBeVisible();
        await expect(badge).toHaveText('99+');
    }),
    scenario('rc-breadcrumbs', 'collapsed-path', '展开路径后跳过禁用项并用 Escape 返回展开按钮', async (root, page) => {
        const toggle = root.getByRole('button', { name: '查看折叠路径' });
        await toggle.press('Space');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Tab');
        await expect(root.getByRole('link', { name: '工程目录' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(root.getByRole('button', { name: '北区泵站' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(root.getByRole('button', { name: /长路径/ })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle).toBeFocused();
        await expect(root.locator('[aria-current="page"]')).toHaveText('巡检记录');
    }),
    scenario('rc-code-highlight', 'counter', '聚焦源码并保留事件标记和可复制的 JSX 文本', async root => {
        const code = root.getByLabel('计数器源码', { exact: true });
        await code.focus();
        await expect(code).toBeFocused();
        await expect(code.locator('[data-token="event"]')).toHaveText('onClick');
        await expect(code.locator('button')).toHaveCount(0);
        expect(await code.textContent()).toContain('        <button onClick={() => setCount(count + 1)}>\n            已点击 {count} 次');
    }),
    scenario('rc-tag', 'checkable', '键盘添加筛选项后用鼠标取消并保留原有选择', async root => {
        const movies = root.getByRole('checkbox', { name: 'Movies' });
        const books = root.getByRole('checkbox', { name: 'Books' });
        await books.press('Space');
        await expect(books).toBeFocused();
        await expect(books).toBeChecked();
        await expect(root.getByText('已选择：Movies / Books', { exact: true })).toBeVisible();
        await books.click();
        await expect(books).not.toBeChecked();
        await expect(movies).toBeChecked();
        await expect(root.getByText('已选择：Movies', { exact: true })).toBeVisible();
    }),
];
