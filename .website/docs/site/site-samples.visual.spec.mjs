import { test, expect } from '../../../test/visual/component-fixture.mjs';

test.use({ viewport: { width: 360, height: 840 }, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce' });

async function preview(page, origin, id) {
    await page.goto(origin + '/components/rc-' + id);
    const demo = page.locator('[data-component-hero] [data-federated-demo]').first();
    await expect(demo).toHaveAttribute('aria-busy', 'false', { timeout: 20000 });
    return demo;
}

test('Form feedback never echoes a password after submission or inspection', async ({ page, previewOrigin }) => {
    const form = await preview(page, previewOrigin, 'form');
    const secret = 'private-demo-input';
    await form.locator('input[type=password]').fill(secret);
    await form.getByRole('button', { name: '提交', exact: true }).click();
    const result = form.locator('output');
    await expect(result).toContainText('提交成功');
    await expect(result).not.toContainText(secret, { timeout: 500 });
    await form.locator('summary').click();
    for (const label of ['getFieldsValue', 'getFieldValue']) {
        await form.getByRole('button', { name: label, exact: true }).click();
        await expect(result).toContainText(label);
        await expect(result).not.toContainText(secret);
    }
});

test('SplitPane leaves both panes usable on a phone after End and reset', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'split-pane');
    const bar = demo.getByRole('separator');
    for (const key of ['End', 'Enter']) {
        await bar.press(key);
        await expect.poll(() => bar.evaluate(node =>
            Math.min(node.previousElementSibling.clientWidth, node.nextElementSibling.clientWidth)
        ), { timeout: 1800 }).toBeGreaterThanOrEqual(64);
    }
});

test('Hooks exposes an adjustable handle inside the embedded example', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'hooks');
    const handle = demo.getByRole('separator');
    await expect(handle).toBeVisible({ timeout: 1800 });
    expect((await handle.boundingBox()).width).toBeGreaterThanOrEqual(24);
    await handle.press('Home');
    const min = Number(await handle.getAttribute('aria-valuenow'));
    await handle.press('ArrowRight');
    await expect.poll(async () => Number(await handle.getAttribute('aria-valuenow'))).toBeGreaterThan(min);
    await handle.press('End');
    await expect(handle).toHaveAttribute('aria-valuenow', await handle.getAttribute('aria-valuemax'));
});

test('AutoSizer preserves dark surfaces when the live preview resizes', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'auto-sizer');
    const readout = demo.getByText(/容器尺寸/).last();
    await expect(readout).toBeVisible();
    const initial = await readout.innerText();
    await page.setViewportSize({ width: 480, height: 840 });
    await expect(readout).not.toHaveText(initial);
    const brightness = await readout.evaluate(node => {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = getComputedStyle(node).backgroundColor;
        ctx.fillRect(0, 0, 1, 1);
        return Math.max(...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
    });
    expect(brightness).toBeLessThan(128);
});

test('Drawer opens from the quick preview and Escape restores its trigger', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'drawer');
    const trigger = demo.getByRole('button', { name: '打开抽屉' });
    await expect(trigger).toBeVisible({ timeout: 1800 });
    await trigger.focus();
    await trigger.press('Enter');
    await expect(page.getByRole('dialog', { name: '基本信息' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
});

test('Radio preview offers a second choice without resetting the example', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'radio');
    const choices = demo.getByRole('radio');
    expect(await choices.count()).toBeGreaterThan(1);
    await choices.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(choices.nth(1)).toBeChecked();
    await expect(choices.first()).not.toBeChecked();
});

test('Error recovery reserves a separate action row when the message needs the width', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'realm');
    const retry = demo.getByRole('button', { name: '重试' });
    const message = demo.getByText('远程模块加载失败', { exact: true });
    await expect(retry).toBeVisible();
    const actionBox = await retry.boundingBox();
    const titleBox = await message.boundingBox();
    expect(actionBox.y).toBeGreaterThanOrEqual(titleBox.y + titleBox.height);
    const alert = await demo.getByRole('alert').boundingBox();
    expect(actionBox.y + actionBox.height).toBeLessThan(alert.y + alert.height);
});

test('Dialog shows the result only after explicit confirmation', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const demo = await preview(page, previewOrigin, 'dialog');
    const open = demo.getByRole('button', { name: '发布项目周报' });
    await expect(open).toBeVisible({ timeout: 1800 });
    expect((await open.boundingBox()).width).toBeLessThan((await demo.boundingBox()).width / 2);
    await open.click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: '继续编辑' }).click();
    await expect(demo.getByRole('status')).toContainText('仅自己可见');
    await open.click();
    await dialog.getByRole('button', { name: '确认发布' }).click();
    await expect(demo.getByRole('status')).toContainText('团队成员可见');
    await expect(demo.getByRole('button', { name: '恢复草稿' })).toBeFocused();
});

test.describe('Desktop field actions', () => {
    test.use({ hasTouch: false, viewport: { width: 1440, height: 900 } });

    test('Clicking a visible calendar opens it without clearing the date', async ({ page, previewOrigin }) => {
        const demo = await preview(page, previewOrigin, 'date-picker');
        const field = demo.locator('input').first();
        await field.focus();
        await expect(page.getByRole('dialog', { name: '选择日期' })).toBeVisible();
        await field.press('ArrowRight');
        await field.press('Enter');
        await expect(field).not.toHaveValue('');
        const value = await field.inputValue();
        await page.mouse.move(1, 1);
        await demo.getByRole('button', { name: '打开日历' }).click();
        await expect(field).toHaveValue(value);
        await expect(field).not.toHaveAttribute('aria-expanded');
        await expect(demo.locator('button[aria-haspopup="dialog"]').first()).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Escape');
        await field.hover();
        await demo.getByRole('button', { name: '清除日期' }).click();
        await expect(field).toHaveValue('');
        await expect(field).toBeFocused();
    });

    test('Clicking a visible caret opens the options without losing the selection', async ({ page, previewOrigin }) => {
        const demo = await preview(page, previewOrigin, 'select');
        const field = demo.getByRole('combobox').first();
        await expect(field).toContainText('产品设计');
        await page.mouse.move(1, 1);
        await field.getByRole('button', { name: '展开选项' }).click();
        await expect(field).toHaveAttribute('aria-expanded', 'true');
        await expect(page.getByRole('option', { name: '产品设计', selected: true })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(field).toHaveAttribute('aria-expanded', 'false');
        await expect(field).toContainText('产品设计');
        await field.hover();
        await field.getByRole('button', { name: '清除', exact: true }).click();
        await expect(field).not.toContainText('产品设计');
        await expect(field).toBeFocused();
    });
});

test('Order totals and both paging actions stay inside a phone preview', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'table-pro');
    const next = demo.getByRole('button', { name: '下一页', exact: true });
    await expect(next).toBeVisible();
    const frame = await demo.boundingBox();
    for (const action of [demo.getByRole('button', { name: '上一页', exact: true }), next]) {
        const box = await action.boundingBox();
        expect(box.x).toBeGreaterThanOrEqual(frame.x);
        expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
    }
    await next.click();
    await expect(demo.getByText(/第 21–40 条/)).toBeVisible();
});

test('A narrow order toolbar shows the full scope of both batch actions', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'table-pro');
    for (const label of ['选择全部匹配记录', '导出全部匹配记录']) {
        const button = demo.getByRole('button', { name: label, exact: true });
        await expect(button).toBeVisible();
        const clipped = await button.evaluate(node => [node, ...node.querySelectorAll('*')].some(el =>
            el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden'
        ));
        expect(clipped).toBe(false);
    }
});

test('The first order number is not covered by the status column on a phone', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'table-pro');
    const first = demo.getByText('ORD-26-00001', { exact: true }).first();
    await expect(first).toBeVisible();
    await first.scrollIntoViewIfNeeded();
    await expect(first).toBeInViewport();
    await first.click({ trial: true, timeout: 3000 });
});

test('The order summary fits one scan line on a phone', async ({ page, previewOrigin }) => {
    const demo = await preview(page, previewOrigin, 'table-pro');
    const metrics = demo.locator('dl dt');
    await expect(metrics).toHaveCount(3);
    const rows = await metrics.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top));
    expect(new Set(rows).size).toBe(1);
});
