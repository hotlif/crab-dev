import { test, expect, settleFiniteAnimations } from '../../../test/visual/component-fixture.mjs';
import { chooseMode, openSite } from './site-visual-support.mjs';

const definition = { path: '/design/line-edit', heading: 'LineEdit 单行输入框' };
const form = page => page.getByRole('form', { name: '编辑工作区名称' });
const field = page => form(page).getByRole('textbox', { name: '工作区名称', exact: true });

test('LineEdit prototype is linked from the design overview and component docs', { tag: ['@website'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/design', heading: '设计' }, { designSystem: 'crab', colorMode: 'light' });
    const entry = page.getByRole('link', { name: /体验输入框原型/ });
    await expect(entry.locator('..').locator('[data-field-control]')).toHaveAttribute('data-appearance', 'outlined');
    await entry.click();
    await expect(page.getByRole('heading', { level: 1, name: definition.heading })).toBeVisible();
    await page.getByRole('link', { name: /查看 LineEdit 组件文档/ }).click();
    await expect(page).toHaveURL(/\/components\/rc-line-edit\/?$/);
    await page.getByRole('tab', { name: '设计原型', exact: true }).click();
    await expect(page.getByRole('link', { name: '独立查看原型', exact: true })).toHaveAttribute('href', /\/design\/line-edit\/?$/);
});

async function describedText(input) {
    return input.evaluate(node => (node.getAttribute('aria-describedby') ?? '').split(' ')
        .map(id => node.ownerDocument.getElementById(id)?.textContent ?? '').join(' '));
}

function placeholderOpacity(input) {
    return input.evaluate(node => getComputedStyle(node, '::placeholder').opacity);
}

function controlGeometry(input) {
    return input.evaluate(node => {
        const control = node.closest('[data-field-control]');
        const { x, y, width, height } = control.getBoundingClientRect();
        return [x + globalThis.scrollX, y + globalThis.scrollY, width, height, getComputedStyle(control).borderRadius];
    });
}

for (const [colorMode, width] of [['light', 1440], ['dark', 320]]) {
    test(`Crab LineEdit uses a fixed outlined shape and fixed label in ${colorMode}`, { tag: ['@website'] }, async ({ page, previewOrigin }, info) => {
        await page.setViewportSize({ width, height: 980 });
        await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode });
        const input = field(page);
        const root = form(page).locator('[data-field-root]');
        const label = root.locator('label');
        const control = root.locator('[data-field-control]');
        await expect(control.locator('fieldset, legend')).toHaveCount(0);
        const empty = page.getByRole('button', { name: '空值', exact: true });
        const readout = page.locator('.crab-line-edit-readout dd');
        const labelOffset = () => label.evaluate(node => node.getBoundingClientRect().y - node.parentElement.getBoundingClientRect().y);

        await expect(control).toHaveAttribute('data-appearance', 'outlined');
        await expect(page.locator('[data-line-edit-prototype] [data-field-control]:not([data-appearance="outlined"])')).toHaveCount(0);
        await expect(page.getByRole('radiogroup', { name: '字段外观', exact: true })).toHaveCount(0);
        await expect(control).toHaveCSS('border-radius', '8px');
        await empty.click();
        await empty.focus();
        await settleFiniteAnimations(page);
        const geometry = await controlGeometry(input);
        expect(geometry[3]).toBe(40);
        await expect(label).toHaveCSS('font-size', '14px');
        const offset = await labelOffset();
        await expect(control).toHaveCSS('border-top-width', '1px');
        await input.focus();
        await settleFiniteAnimations(page);
        await expect(label).toHaveCSS('font-size', '14px');
        expect(await labelOffset()).toBe(offset);
        await expect(control).not.toHaveCSS('box-shadow', 'none');
        expect(await controlGeometry(input)).toEqual(geometry);
        await input.fill('北区调试工作区');
        await empty.focus();
        await settleFiniteAnimations(page);
        await expect(input).toHaveValue('北区调试工作区');
        await expect(label).toHaveCSS('font-size', '14px');
        expect(await labelOffset()).toBe(offset);
        expect(await controlGeometry(input)).toEqual(geometry);
        await expect(readout).toHaveText('北区巡检工作区');
        if (colorMode === 'light') {
            await input.focus();
            await settleFiniteAnimations(page);
            await captureScene(page, info, 'crab-outlined');
        }

        await empty.click();
        await input.press('Enter');
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(form(page).getByRole('alert')).toContainText('请输入工作区名称');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (colorMode === 'dark') await captureScene(page, info, 'crab-outlined-dark-error');

        const sample = page.getByRole('textbox', { name: '待编辑名称', exact: true });
        const emptySample = page.locator('#line-edit-placeholder');
        await expect(page.getByRole('link', { name: '试用空值提示' })).toHaveAttribute('href', '#line-edit-placeholder');
        await sample.hover();
        await expect(sample).toHaveAttribute('placeholder', '例如北区巡检');
        await expect(sample).toHaveValue('');
        const labelGap = () => sample.evaluate(node =>
            node.parentElement.getBoundingClientRect().top - node.labels[0].getBoundingClientRect().bottom);
        const gap = await labelGap();
        expect(gap).toBeGreaterThanOrEqual(3);
        expect(await placeholderOpacity(sample)).toBe('1');
        await sample.focus();
        expect(await labelGap()).toBe(gap);
        expect(await placeholderOpacity(sample)).toBe('1');
        await sample.blur();
        expect(await labelGap()).toBe(gap);
        expect(await placeholderOpacity(sample)).toBe('1');

        const overlaps = await sample.evaluate(node => {
            const label = node.labels[0];
            node.focus();
            // Paint the empty focus state and deliver text before its first animation frame.
            label.getBoundingClientRect();
            const setValue = Object.getOwnPropertyDescriptor(globalThis.HTMLInputElement.prototype, 'value').set;
            setValue.call(node, '巡');
            node.dispatchEvent(new globalThis.InputEvent('input', { bubbles: true, inputType: 'insertText', data: '巡' }));
            return label.getBoundingClientRect().bottom > node.getBoundingClientRect().top;
        });
        expect(overlaps).toBe(false);
        await expect(sample).toHaveValue('巡');
        await sample.fill('');
        await sample.press('Tab');
        if (colorMode === 'dark') await captureScene(page, info, 'crab-empty-label', emptySample);

        const hoverSample = page.getByRole('heading', { name: '鼠标悬停' }).locator('..');
        const hovered = hoverSample.getByRole('textbox', { name: '巡检区域' });
        const hoveredControl = hoverSample.locator('[data-field-control]');
        await hoveredControl.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        const idleBorder = await hoveredControl.evaluate(node => getComputedStyle(node).borderTopColor);
        const idleGeometry = await controlGeometry(hovered);
        await hovered.hover();
        await expect(hoveredControl).toHaveCSS('border-top-width', '1px');
        await expect(hoveredControl).not.toHaveCSS('border-top-color', idleBorder);
        expect(await controlGeometry(hovered)).toEqual(idleGeometry);
        if (colorMode === 'dark') await captureScene(page, info, 'crab-hover', hoverSample);
        await hovered.focus();
        await expect(hoveredControl).not.toHaveCSS('box-shadow', 'none');
        await hovered.evaluate(node => node.blur());
        await page.mouse.move(0, 0);
        await expect(hoveredControl).toHaveCSS('border-top-width', '1px');
        await expect(hoveredControl).toHaveCSS('border-top-color', idleBorder);
    });
}

test('LineEdit design validates on submit and preserves focus, geometry and the saved value', { tag: ['@website'] }, async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 320, height: 880 });
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'dark' });
    const input = field(page);
    const scene = page.locator('#line-edit-scenario');
    const save = form(page).getByRole('button', { name: '保存配置' });
    await expect(input).toHaveValue('北区巡检工作区');
    await expect(input).toHaveAttribute('required', '');
    expect(await describedText(input)).toContain('最多 32 个字符');

    await scene.getByRole('button', { name: '空值', exact: true }).click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('placeholder', '例如北区设备巡检');
    await expect.poll(() => placeholderOpacity(input)).toBe('1');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await input.press('Enter');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toBeFocused();
    expect(await describedText(input)).toContain('请输入工作区名称');

    await scene.getByRole('button', { name: '已占用名称', exact: true }).click();
    await settleFiniteAnimations(page);
    const beforeError = await controlGeometry(input);
    await save.click();
    await expect(input).toHaveValue('系统默认');
    await expect(form(page).getByRole('alert')).toContainText('此名称已被占用');
    expect(await describedText(input)).toContain('此名称已被占用');
    await settleFiniteAnimations(page);
    expect(await controlGeometry(input)).toEqual(beforeError);
    await expect(scene.locator('.crab-line-edit-readout dd')).toHaveText('北区巡检工作区');
    await input.press('End');
    await input.press('Space');
    await expect(input).toHaveValue('系统默认 ');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(form(page).getByRole('alert')).toContainText('此名称已被占用');
    await input.fill('系统/默认');
    await expect(form(page).getByRole('alert')).toContainText('不能包含斜杠');
    await input.fill('南区巡检');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await expect(form(page).getByRole('alert')).toHaveCount(0);
    expect(await describedText(input)).toContain('用于区分巡检配置');

    await scene.getByRole('button', { name: '长名称', exact: true }).click();
    await expect(input).toHaveValue('华东区域配电巡检与远程设备运行状态联合调试工作区');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await input.press('End');
    expect(await input.evaluate(node => node.selectionStart)).toBe((await input.inputValue()).length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await input.press('Tab');
    const clear = form(page).getByRole('button', { name: '清除工作区名称' });
    await expect(clear).toBeFocused();
    await clear.press('Space');
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(clear).toHaveCount(0);
    await expect(scene.locator('.crab-line-edit-readout dd')).toHaveText('北区巡检工作区');

    await input.fill('南区设备巡检');
    await input.press('Enter');
    await expect(form(page).getByRole('status')).toHaveText('工作区名称已保存。');
    await expect(scene.locator('.crab-line-edit-readout dd')).toHaveText('南区设备巡检');
});

for (const designSystem of ['crab']) {
    test(`LineEdit padding focuses the input and clear actions name their field in ${designSystem}`, { tag: ['@website'] }, async ({ page, previewOrigin }) => {
        await page.setViewportSize({ width: 320, height: 900 });
        await openSite(page, previewOrigin, definition, { designSystem, colorMode: 'light' });
        const prototype = page.locator('[data-line-edit-prototype]');
        const sample = prototype.getByRole('textbox', { name: '待编辑名称' });
        const control = sample.locator('..');
        const { height } = await control.boundingBox();
        await control.click({ position: { x: 5, y: height / 2 } });
        await expect(sample).toBeFocused();

        const backup = prototype.getByRole('textbox', { name: '备用名称' });
        await expect(prototype.getByRole('button', { name: '清除工作区名称', exact: true })).toHaveAttribute('aria-controls', await field(page).getAttribute('id'));
        const clear = prototype.getByRole('button', { name: '清除备用名称', exact: true });
        await expect(clear).toHaveAttribute('aria-controls', await backup.getAttribute('id'));
        await backup.press('Tab');
        await expect(clear).toBeFocused();
        await clear.press('Space');
        await expect(backup).toHaveValue('');
        await expect(backup).toBeFocused();
        await expect(field(page)).toHaveValue('北区巡检工作区');
    });
}

test('LineEdit counts complete characters and preserves a draft over the save limit', { tag: ['@website'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    const input = field(page);
    const count = form(page).locator('.crab-line-edit-count');
    const readout = page.locator('.crab-line-edit-readout dd');
    const allowed = '𠮷'.repeat(30) + 'e\u0301' + '👩‍🔧';
    await input.fill('');
    await page.keyboard.insertText(allowed);
    await expect(input).toHaveValue(allowed);
    await expect(count).toHaveText('32/32');
    await input.press('Enter');
    await expect(readout).toHaveText(allowed);

    await input.press('End');
    await page.keyboard.insertText('巡');
    await expect(input).toHaveValue(allowed + '巡');
    await expect(count).toHaveText('33/32');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(form(page).getByRole('alert')).toContainText('最多可保存 32 个字符');
    await input.press('Enter');
    await expect(readout).toHaveText(allowed);
    await input.press('Backspace');
    await expect(count).toHaveText('32/32');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
});

test('LineEdit keeps the draft while switching the real site theme', { tag: ['@website'] }, async ({ page, previewOrigin }, info) => {
    await page.setViewportSize({ width: 1440, height: 1050 });
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    const input = field(page);
    await input.fill('待确认的巡检名称');
    await expect(form(page).getByRole('heading', { name: '工程工作区配置' })).toBeVisible();
    await expect(form(page).locator('[data-field-control]').first()).toHaveAttribute('data-appearance', 'outlined');
    await captureScene(page, info, 'crab');

    await chooseMode(page, 'dark');
    await expect(input).toHaveValue('待确认的巡检名称');
    await expect(form(page).locator('[data-field-control]').first()).toHaveAttribute('data-appearance', 'outlined');
    await captureScene(page, info, 'crab-dark');
});

for (const [designSystem, colorMode] of [['crab', 'light'], ['crab', 'dark']]) {
    test(`LineEdit labels stay above the control in ${designSystem}/${colorMode}`, { tag: ['@website'] }, async ({ page, previewOrigin }, info) => {
        await openSite(page, previewOrigin, definition, { designSystem, colorMode });
        const prototype = page.locator('[data-line-edit-prototype]');
        const input = prototype.getByRole('textbox', { name: '待编辑名称' });
        for (const width of [1440, 1180, 320]) {
            await page.setViewportSize({ width, height: 950 });
            await input.click();
            await expect(input).toBeFocused();
            const rows = await prototype.locator('[data-field-root] input').evaluateAll(inputs => inputs.map(node => {
                const root = node.closest('[data-field-root]');
                const labelElement = node.labels[0];
                const label = labelElement.getBoundingClientRect();
                const labelText = labelElement.querySelector('[data-field-label-text]');
                const control = root.querySelector('[data-field-control]').getBoundingClientRect();
                const rowGap = Number.parseFloat(getComputedStyle(root).rowGap);
                const support = root.querySelector('[data-field-support]')?.getBoundingClientRect();
                const counter = root.nextElementSibling?.matches('.crab-line-edit-field-support')
                    ? root.nextElementSibling.getBoundingClientRect() : undefined;
                const supportLeft = root.closest('.crab-line-edit-samples') ? root.getBoundingClientRect().left : control.left;
                return {
                    name: labelElement.textContent,
                    labelGapOffset: Math.abs(control.top - label.bottom - rowGap),
                    labelFits: labelText.scrollWidth <= labelText.clientWidth,
                    startOffset: Math.abs(control.left - label.left),
                    controlWidth: control.width,
                    supportAligned: !support || (Math.abs(support.left - supportLeft) < 1 &&
                        (counter ? support.right <= counter.left && Math.abs(counter.right - control.right) < 1 : Math.abs(support.right - control.right) < 1) && support.top >= control.bottom),
                };
            }));
            expect(rows).toHaveLength(8);
            for (const row of rows) {
                expect(row.labelGapOffset, row.name).toBeLessThan(1);
                expect(row.labelFits, row.name).toBe(true);
                expect(row.startOffset, row.name).toBeLessThan(1);
                expect(row.controlWidth, row.name).toBeGreaterThan(100);
                expect(row.supportAligned, row.name).toBe(true);
            }
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            if (width !== 1180) {
                await captureScene(page, info, `${designSystem}-stacked-${width}`, page.locator('#line-edit-states'));
            }
        }
    });
}

async function captureScene(page, info, designSystem, scene = page.locator('#line-edit-scenario')) {
    const path = info.outputPath(`line-edit-${designSystem}.png`);
    await scene.screenshot({ path, animations: 'disabled' });
    await info.attach(`LineEdit ${designSystem}`, { path, contentType: 'image/png' });
}

test('Chinese composition defers submission until committed text can be saved', { tag: ['@website', '@chromium-only'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    const cdp = await page.context().newCDPSession(page);
    const input = field(page);
    const readout = page.locator('.crab-line-edit-readout dd');
    await input.fill('');
    await input.focus();
    await cdp.send('Input.imeSetComposition', { text: 'beiqu', selectionStart: 5, selectionEnd: 5 });
    await expect(input).toHaveValue('beiqu');
    await form(page).evaluate(node => node.requestSubmit());
    await expect(readout).toHaveText('北区巡检工作区');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await cdp.send('Input.insertText', { text: '北区配电巡检' });
    await expect(input).toHaveValue('北区配电巡检');
    await expect(readout).toHaveText('北区巡检工作区');
    await input.press('Enter');
    await expect(readout).toHaveText('北区配电巡检');

    const nameAtLimit = '𠮷'.repeat(32);
    await input.fill(nameAtLimit);
    await input.press('End');
    await cdp.send('Input.imeSetComposition', { text: 'bei', selectionStart: 3, selectionEnd: 3 });
    await expect(input).toHaveValue(nameAtLimit + 'bei');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await cdp.send('Input.insertText', { text: '北' });
    await expect(input).toHaveValue(nameAtLimit + '北');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(readout).toHaveText('北区配电巡检');
});

test('LineEdit keyboard states work under forced colors and reduced motion', { tag: ['@website', '@chromium-only'] }, async ({ page, previewOrigin }) => {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await openSite(page, previewOrigin, definition, { designSystem: 'crab', colorMode: 'light' });
    const scene = page.locator('#line-edit-states');
    const empty = scene.getByRole('textbox', { name: '待编辑名称' });
    const readonly = scene.getByRole('textbox', { name: '已分配名称' });
    const disabled = scene.getByRole('textbox', { name: '归档名称' });
    const affix = scene.getByRole('textbox', { name: '工作区路径' });
    await expect(empty).toBeVisible();
    const before = await controlGeometry(empty);
    await empty.focus();
    await expect(empty).toBeFocused();
    expect(await placeholderOpacity(empty)).toBe('1');
    const control = scene.locator('[data-field-control]').first();
    await expect(control).toHaveCSS('transition-duration', '0s');
    await expect(control.locator('fieldset')).toHaveCount(0);
    await expect(control).toHaveCSS('border-top-width', '1px');
    await expect(control).toHaveCSS('outline-style', 'solid');
    expect(await controlGeometry(empty)).toEqual(before);
    await expect(readonly).toHaveAttribute('readonly', '');
    await expect(disabled).toBeDisabled();
    await readonly.press('Tab');
    await expect(affix).toBeFocused();
    const expectedPath = '/workspaces/north-inspection-and-equipment-monitoring';
    await expect(affix).toHaveValue(expectedPath);
    await affix.press('ControlOrMeta+a');
    expect(await affix.evaluate(node => node.value.slice(node.selectionStart, node.selectionEnd))).toBe(expectedPath);
});
