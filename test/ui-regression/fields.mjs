import { expect } from '@playwright/test';
import { scenario } from './scenario.mjs';

export const fields = [
    scenario('rc-checkbox', 'group', '点击标签和空格切换复选项时保留其他选项', async root => {
        const apple = root.getByRole('checkbox', { name: '苹果' });
        const banana = root.getByRole('checkbox', { name: '香蕉' });
        await expect(apple).toBeChecked();
        await root.getByText('香蕉', { exact: true }).click();
        await expect(banana).toBeChecked();
        await expect(apple).toBeChecked();
        await apple.press('Space');
        await expect(apple).not.toBeChecked();
        await expect(banana).toBeChecked();
        await expect(root.getByText('当前选中: banana', { exact: true })).toBeVisible();
    }),
    scenario('rc-radio', 'group', '方向键在同一单选组内互斥切换并更新摘要', async root => {
        const group = root.getByRole('radiogroup', { name: '项目摘要频率' });
        const weekly = group.getByRole('radio', { name: '每周' });
        const daily = group.getByRole('radio', { name: '每天' });
        await expect(weekly).toBeChecked();
        await weekly.press('ArrowDown');
        await expect(daily).toBeFocused();
        await expect(daily).toBeChecked();
        await expect(weekly).not.toBeChecked();
        await expect(root.getByRole('status')).toHaveText('每天收到前一天的摘要。');
    }),
    scenario('rc-switch', 'basic', '点击说明文字开启提醒后可用空格关闭', async root => {
        const control = root.getByRole('switch', { name: '接收评论提醒' });
        await expect(control).toHaveAttribute('aria-checked', 'false');
        await root.getByText('接收评论提醒', { exact: true }).click();
        await expect(control).toHaveAttribute('aria-checked', 'true');
        await control.press('Space');
        await expect(control).toHaveAttribute('aria-checked', 'false');
    }),
    scenario('rc-slider', 'base', '数值输入与滑块双向同步并限制上界', async root => {
        const knob = root.getByRole('slider', { name: '滑块角度' });
        const angle = root.getByRole('spinbutton', { name: '角度数值' });
        await angle.fill('359');
        await expect(knob).toHaveAttribute('aria-valuenow', '359');
        await knob.press('ArrowUp');
        await expect(angle).toHaveValue('360');
        await knob.press('ArrowUp');
        await expect(knob).toHaveAttribute('aria-valuenow', '360');
        await knob.press('Home');
        await expect(angle).toHaveValue('0');
    }),
    scenario('rc-line-edit', 'allow-clear', '清除搜索词后恢复焦点，禁用字段保持原值', async root => {
        const keyword = root.getByRole('textbox', { name: '搜索关键词' });
        const disabled = root.getByRole('textbox', { name: '禁用清除示例' });
        const clear = root.getByRole('button', { name: '清除' });
        await expect(keyword).toHaveValue('设计心理学');
        await clear.click();
        await expect(keyword).toHaveValue('');
        await expect(keyword).toBeFocused();
        await expect(clear).toHaveCount(0);
        await expect(disabled).toBeDisabled();
        await expect(disabled).toHaveValue('禁用状态不显示清除按钮');
    }),
    scenario('rc-number-edit', 'commit', '按回车提交越界阈值时表单获取修正后的数值', async root => {
        const threshold = root.getByRole('spinbutton', { name: '告警阈值' });
        await threshold.fill('123');
        await threshold.press('Enter');
        await expect(root.getByRole('status', { name: '调整反馈' })).toHaveText('已调整到上限');
        await expect(root.getByText(/^表单提交值 100(?:\.0)?$/)).toBeVisible();
    }),
    scenario('rc-text-edit', 'allow-clear', '键盘清空多行草稿后可继续输入', async root => {
        const note = root.getByRole('textbox', { name: '项目备注' });
        const clear = root.getByRole('button', { name: '清除' });
        await note.fill('一行\n二行');
        await clear.press('Enter');
        await expect(note).toHaveValue('');
        await expect(note).toBeFocused();
        await expect(clear).toHaveCount(0);
        await note.press('a');
        await expect(note).toHaveValue('a');
        await expect(clear).toBeVisible();
    }),
];
