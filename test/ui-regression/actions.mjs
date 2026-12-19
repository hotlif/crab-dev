import { expect } from '@playwright/test';

function editCard(key) {
    return {
        slug: 'rc-card', demo: 'clickable', name: '编辑与整卡动作隔离 · ' + key,
        async run(page) {
            const edit = page.getByRole('button', { name: '编辑', exact: true });
            const status = page.getByRole('status');
            if (key === 'click') await edit.click();
            else {
                await edit.focus();
                await page.keyboard.press(key);
            }
            await expect(status).toContainText('点击了操作区');
            await expect(edit).toBeFocused();
            await expect(page.getByRole('button').getByRole('button')).toHaveCount(0);
            await page.getByRole('button', { name: '更多', exact: true }).click();
            await expect(status).toContainText('点击了 extra');
            await page.getByRole('button', { name: '可点击卡片', exact: true }).press('Enter');
            await expect(status).toContainText('整卡点击');
        },
    };
}

function jumpTo(next) {
    return {
        slug: 'rc-pagination', demo: 'quick-jumper', width: 640,
        name: '待提交的跳转页码不会覆盖' + (next ? '下一页' : '数字按钮'),
        async run(page) {
            const current = page.locator('[aria-current="page"]');
            await expect(current).toHaveText('1');
            await page.locator('input').fill('27');
            const button = next ? page.getByRole('button', { name: '下一页' }) : page.getByText('3', { exact: true });
            await button.click();
            await expect(current).toHaveText(next ? '2' : '3');
            await page.locator('input').fill('27');
            await page.locator('input').press('Enter');
            await expect(current).toHaveText('27');
        },
    };
}

function picker(slug, demo) {
    return {
        slug, demo, name: '输入与弹层展开状态 · ' + demo,
        async run(page) {
            const field = page.locator('input[aria-haspopup="dialog"]').first();
            await expect(field).toBeVisible();
            await expect(field).not.toHaveAttribute('aria-expanded');
            const trigger = page.locator('button[aria-haspopup="dialog"]').first();
            await expect(trigger).toHaveAttribute('aria-expanded', 'false');
            // The populated time field changes its suffix to Clear on hover.
            // Open from the keyboard so that the same trigger keeps its identity.
            if (demo === 'timePicker') await field.press('ArrowDown');
            else await field.click();
            await expect(trigger).toHaveAttribute('aria-expanded', 'true');
            const id = await field.getAttribute('aria-controls');
            await expect(trigger).toHaveAttribute('aria-controls', id);
            await expect(page.locator('[id="' + id + '"]')).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        },
    };
}

export const actions = [
    ...['click', 'Enter', 'Space'].map(editCard),
    {
        slug: 'rc-select', demo: 'searchable', name: '输入法组合期间保留候选', width: 375,
        async run(page) {
            const field = page.getByRole('combobox');
            await expect(field).toContainText('上海');
            await field.press('Enter');
            await expect(page.getByRole('textbox')).toBeFocused();
            const session = await page.context().newCDPSession(page);
            await session.send('Input.imeSetComposition', { text: '深', selectionStart: 1, selectionEnd: 1 });
            const option = page.getByRole('option', { name: '深圳' });
            await expect(option).toBeVisible();
            await page.keyboard.press('Enter');
            await expect(field).toHaveAttribute('aria-expanded', 'true');
            await expect(option).toBeVisible();
            await session.send('Input.insertText', { text: '深' });
            await page.keyboard.press('Enter');
            await expect(field).toHaveAttribute('aria-expanded', 'false');
            await expect(field).toContainText('深圳');
        },
    },
    jumpTo(false), jumpTo(true),
    picker('rc-cron-picker', 'basic'),
    ...['datePicker', 'dateTimePicker', 'timePicker'].map(demo => picker('rc-date-picker', demo)),
    {
        slug: 'rc-date-picker', demo: 'dateTimePicker', name: '短屏确认按钮首开可见', height: 540,
        async run(page) {
            await page.locator('input').first().click();
            const dialog = page.getByRole('dialog');
            for (const name of ['取消', '确定']) {
                const action = dialog.getByRole('button', { name, exact: true });
                await expect(action).toBeInViewport({ ratio: 1 });
            }
        },
    },
    {
        slug: 'rc-form', demo: 'validation', name: '回车提交并定位首个错误',
        async run(page) {
            const account = page.getByRole('textbox', { name: '账号' });
            await account.press('Enter');
            await expect(page.getByText('请输入账号', { exact: true })).toBeVisible();
            await expect(account).toBeFocused();
        },
    },
];
