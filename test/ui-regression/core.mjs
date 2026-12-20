import { expect } from '@playwright/test';
import { measureTextContrast } from '../visual/text-contrast.mjs';
import { scenario } from './scenario.mjs';

async function checkContrast(surface) {
    const { samples, failures } = await surface.evaluate(measureTextContrast);
    expect(samples.length).toBeGreaterThan(0);
    expect(failures).toEqual([]);
}

export const core = [
    scenario('rc-button', 'selected', '键盘和指针切换视图时选中项互斥', async root => {
        const list = root.getByRole('button', { name: '列表视图' });
        const card = root.getByRole('button', { name: '卡片视图' });
        await expect(list).toHaveAttribute('aria-pressed', 'true');
        await card.press('Space');
        await expect(card).toBeFocused();
        await expect(card).toHaveAttribute('aria-pressed', 'true');
        await expect(list).toHaveAttribute('aria-pressed', 'false');
        await list.click();
        await expect(card).toHaveAttribute('aria-pressed', 'false');
        await expect(list).toHaveAttribute('aria-pressed', 'true');
    }),
    scenario('rc-spin', 'wrapper', '遮罩有可访问的提示名并隔离草稿控件', async (root, page) => {
        const toggle = root.getByRole('switch', { name: '加载状态' });
        const draft = root.getByRole('switch', { name: '自动保存草稿' });
        const saving = root.getByRole('status', { name: '正在保存' });
        await expect(saving).toBeVisible();
        await expect(root.locator('[inert] [role="switch"]')).toHaveCount(1);
        await toggle.focus();
        await page.keyboard.press('Tab');
        await expect(draft).not.toBeFocused();
        await toggle.press('Space');
        await expect(saving).toHaveCount(0);
        await page.keyboard.press('Tab');
        await expect(draft).toBeFocused();
        await draft.press('Space');
        await toggle.click();
        await expect(saving).toBeVisible();
        await expect(root.locator('[inert] [role="switch"]')).toHaveCount(1);
        await toggle.click();
        await expect(draft).toHaveAttribute('aria-checked', 'false');
    }),
    scenario('rc-hooks', 'use-countdown', '倒计时暂停、继续与中途重置', async root => {
        const press = name => root.getByRole('button', { name, exact: true }).click();
        const output = root.locator('output');
        await press('开始');
        await press('暂停');
        await expect(output).toHaveText(/^已暂停 · 剩余 \d+ ms$/);
        await press('继续');
        await expect(output).toHaveText('计时中');
        await press('重置');
        await expect(output).toHaveText('待开始');
        await expect(root.getByRole('button', { name: '开始' })).toBeEnabled();
    }),
    scenario('rc-config-provider', 'nested', '局部明暗与尺寸覆盖不污染相邻配置', async root => {
        const panels = root.locator('[data-resolved-config]');
        await expect(panels).toHaveCount(4);
        const [outer, light, small, sibling] = await panels.evaluateAll(nodes =>
            nodes.map(node => JSON.parse(node.dataset.resolvedConfig)));
        expect(outer).toMatchObject({ colorMode: 'dark', locale: 'en-US', size: 'large', density: 'compact' });
        expect(light).toEqual({ ...outer, colorMode: 'light' });
        expect(small).toEqual({ ...outer, size: 'small' });
        expect(sibling).toEqual(outer);
    }),
    scenario('rc-auto-sizer', 'basic', '容器收窄和恢复时子内容跟随实际可用尺寸', async (root, page) => {
        const content = root.getByText(/^容器尺寸：/);
        // ResizeObserver can replace the content node mid-resize. Read the
        // parent and its rendered result together, from the same DOM snapshot.
        const measuredWidth = () => content.evaluateAll(nodes => {
            const el = nodes[0];
            const width = el?.parentElement?.clientWidth;
            if (nodes.length !== 1 || !width || el.textContent !== '容器尺寸：' + width + ' × 178 px') return 0;
            return width;
        });
        const viewport = page.viewportSize();
        let original = 0;
        await expect.poll(async () => {
            original = await measuredWidth();
            return original;
        }).toBeGreaterThan(0);
        const grow = viewport.width === 320;
        await page.setViewportSize({ ...viewport, width: grow ? 520 : 720 });
        await expect.poll(async () => {
            const width = await measuredWidth();
            return grow ? width > original : width > 0 && width < original;
        }).toBe(true);
        await page.setViewportSize(viewport);
        await expect.poll(measuredWidth).toBe(original);
    }),
    scenario('rc-theme', 'light-dark', '浅深主题边界独立且文字对比度达标', async root => {
        const light = root.locator('section[data-theme="light"]');
        const dark = root.locator('section[data-theme="dark"]');
        const background = el => globalThis.getComputedStyle(el).backgroundColor;
        expect(await light.evaluate(background)).not.toBe(await dark.evaluate(background));
        await checkContrast(light);
        await checkContrast(dark);
    }),
    scenario('rc-token-global', 'base', '全局色板与尺度输出正确的色值、边长和圆角', async root => {
        const swatch = root.locator('div[aria-hidden="true"]').first();
        await expect(swatch).toHaveCSS('background-color', 'oklch(0.546 0.245 262)');
        await expect(swatch).toHaveCSS('width', '64px');
        await expect(swatch).toHaveCSS('height', '64px');
        await expect(swatch).toHaveCSS('border-radius', '6px');
    }),
    scenario('rc-token-semantic', 'base', '语义表面具有可读文字、实际边框与控件圆角', async root => {
        const surface = root.getByText('语义表面', { exact: true });
        await expect(surface).toHaveCSS('border-top-width', '1px');
        await expect(surface).toHaveCSS('border-radius', '8px');
        await expect(surface).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await checkContrast(surface);
    }),
    scenario('rc-icon', 'gallery', '按名称筛选图标，清空后恢复图标列表', async root => {
        const input = root.getByLabel('筛选图标');
        const upload = root.getByText('UploadIcon', { exact: true });
        await expect(upload).toBeVisible();
        await input.fill('search');
        await expect(upload).toBeHidden();
        await expect(root.getByText('SearchIcon', { exact: true })).toBeVisible();
        const path = root.getByRole('listitem').filter({ hasText: 'SearchIcon' }).locator('svg path');
        await expect(path).toBeVisible();
        await expect(path).toHaveCSS('fill', 'none');
        await expect(path).toHaveCSS('stroke', await path.evaluate(el => globalThis.getComputedStyle(el).color));
        await input.clear();
        await expect(upload).toBeVisible();
    }),
    scenario('rc-progress', 'basic', '用键盘和鼠标更新发布进度并重置', async root => {
        const progress = root.getByRole('progressbar', { name: '发布进度' });
        const increase = root.getByRole('button', { name: '增加 10%' });
        await expect(progress).toHaveAttribute('aria-valuenow', '60');
        await increase.press('Enter');
        await expect(progress).toHaveAttribute('aria-valuenow', '70');
        await increase.click();
        await expect(progress).toHaveAttribute('aria-valuenow', '80');
        await root.getByRole('button', { name: '重置' }).click();
        await expect(progress).toHaveAttribute('aria-valuenow', '60');
    }),
    scenario('rc-progress', 'circle', '环形进度的轨道和前景均可见，圆心保持透明', async root => {
        const rings = root.getByRole('progressbar');
        await expect(rings).toHaveCount(3);
        for (const ring of await rings.all()) {
            const circles = ring.locator('svg circle');
            await expect(circles).toHaveCount(2);
            const paints = await circles.evaluateAll(items => items.map(el => {
                const style = globalThis.getComputedStyle(el);
                return { fill: style.fill, stroke: style.stroke };
            }));
            for (const paint of paints) {
                expect(paint.fill).toBe('none');
                expect(paint.stroke).not.toBe('none');
            }
            expect(paints[0].stroke).not.toBe(paints[1].stroke);
        }
    }),
    scenario('rc-date-picker', 'rangePickerTime', '跨年区间分段编辑时分，确认前保留原值', async (root, page) => {
        const field = root.getByRole('textbox', { name: '维护时间' });
        const dialog = page.getByRole('dialog', { name: '选择日期区间' });
        await field.click();
        const hour = dialog.getByRole('textbox', { name: '开始时间 小时' });
        const minute = dialog.getByRole('textbox', { name: '开始时间 分钟' });
        await expect(hour).toHaveValue('22');
        await expect(dialog.getByRole('textbox', { name: '结束时间 小时' })).toHaveValue('02');
        await hour.press('ArrowDown');
        await hour.press('Tab');
        await expect(minute).toBeFocused();
        await page.keyboard.type('45');
        const next = '2026-12-31 21:45 – 2027-01-01 02:30';
        await expect(dialog.getByText(next, { exact: true })).toBeVisible();
        await expect(field).toHaveValue('2026-12-31 22:30 – 2027-01-01 02:30');
        await dialog.getByRole('button', { name: '确定', exact: true }).click();
        await expect(field).toHaveValue(next);
        await expect(field).toBeFocused();
    }),
    scenario('rc-date-picker', 'rangePicker', '近七天的草稿可取消，确认后焦点返回统计区间', async (root, page) => {
        const field = root.getByRole('textbox', { name: '统计区间' });
        const panel = page.getByRole('dialog', { name: '选择日期区间' });
        const week = panel.getByRole('button', { name: '近 7 天', exact: true });
        await field.click();
        await week.click();
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(field).toHaveValue('');
        await field.click();
        await week.click();
        const confirm = panel.getByRole('button', { name: '确定', exact: true });
        await expect(confirm).toBeInViewport({ ratio: 1 });
        await confirm.click();
        await expect(panel).toBeHidden();
        await expect(field).toBeFocused();
        const [start, end] = (await field.inputValue()).split(' – ');
        expect(Date.parse(end) - Date.parse(start)).toBe(6 * 86400000);
    }),
    scenario('rc-upload', 'retry', '首次上传失败后重试，成功时仅保留一条记录并可移除', async root => {
        const name = '导入说明.txt';
        await root.locator('input[type=file]').setInputFiles({
            name, mimeType: 'text/plain', buffer: Buffer.from('sample'),
        });
        const item = root.getByRole('listitem').filter({ hasText: name });
        await expect(item).toHaveAttribute('data-status', 'error');
        await item.getByRole('button', { name: '重试 ' + name }).press('Enter');
        await expect(item.getByRole('progressbar')).toBeVisible();
        await expect(item).toHaveAttribute('data-status', 'success');
        await expect(item).toContainText('已上传');
        await item.getByRole('button', { name: '移除 ' + name }).click();
        await expect(item).toHaveCount(0);
    }),
    scenario('rc-form', 'attachments', '附件字段必填校验、文件提交与重置', async root => {
        const submit = root.getByRole('button', { name: '检查附件' });
        const feedback = root.locator('output');
        await submit.click();
        await expect(root.getByRole('alert').filter({ hasText: '报销附件' })).toBeVisible();
        await expect(feedback).toBeEmpty();
        await root.locator('input[type=file]').setInputFiles({
            name: '费用明细.csv', mimeType: 'text/csv', buffer: Buffer.from('amount\n80'),
        });
        await submit.click();
        await expect(feedback).toHaveText('已选 1 个附件，合计 9 字节。');
        await root.getByRole('button', { name: '重置' }).click();
        await expect(root.getByText('费用明细.csv', { exact: true })).toHaveCount(0);
        await submit.click();
        await expect(root.getByRole('alert').filter({ hasText: '报销附件' })).toBeVisible();
        await expect(feedback).toBeEmpty();
    }),
    scenario('rc-table-pro', 'date-range', '日期筛选仅在确认后请求，清除后恢复完整数据', async (root, page) => {
        const field = root.getByRole('textbox', { name: '筛选结算日' });
        const panel = page.getByRole('dialog', { name: '选择日期区间' });
        const count = root.locator('output');
        await expect(count).toHaveText('共 30 个结算日');
        await field.click();
        await panel.getByRole('button', { name: '近 7 天' }).click();
        await expect(count).toHaveText('共 30 个结算日');
        await panel.getByRole('button', { name: '确定' }).click();
        await expect(count).toHaveText('共 7 个结算日');
        await expect(field).not.toHaveValue('');
        await field.hover();
        await root.getByRole('button', { name: /清除日期/ }).click();
        await expect(count).toHaveText('共 30 个结算日');
        await expect(field).toHaveValue('');
    }),
];
