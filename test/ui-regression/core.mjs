import { expect } from '@playwright/test';
import { measureTextContrast } from '../visual/text-contrast.mjs';
import { scenario } from './scenario.mjs';

async function checkContrast(surface) {
    const { samples, failures } = await surface.evaluate(measureTextContrast);
    expect(samples.length).toBeGreaterThan(0);
    expect(failures).toEqual([]);
}

async function expectEditorFits(input, mode) {
    await expect(input).toBeVisible();
    expect(await input.evaluate((node, mode) => {
        const cell = node.closest('[role="gridcell"]').getBoundingClientRect();
        const box = node.parentElement.getBoundingClientRect();
        const x = mode === 'row' ? 4 : 0;
        const y = mode === 'row' ? 3 : 0;
        return Math.abs(box.left - cell.left - x) < 0.5 && Math.abs(cell.right - box.right - x) < 0.5
            && Math.abs(box.top - cell.top - y) < 0.5 && Math.abs(cell.bottom - box.bottom - y) < 0.5;
    }, mode)).toBe(true);
}

async function replaceWithIme(page, input, text) {
    // Use real keyboard events: fill() would move focus to a broken editor.
    await expect(input).toBeFocused();
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Backspace');
    await expect(input).toHaveValue('');
    const session = await page.context().newCDPSession(page);
    try {
        await session.send('Input.imeSetComposition', { text: 'nan', selectionStart: 3, selectionEnd: 3 });
        await session.send('Input.insertText', { text });
    } finally {
        await session.detach();
    }
    await expect(input).toHaveValue(text);
    await expect(input).toBeFocused();
}

export const core = [
    scenario('rc-tree-pro', 'virtual', '按需定位百万份凭证且只挂载可视行', async root => {
        await root.getByText('定位末份凭证').click();
        await expect(root.locator('[role=treeitem][aria-selected=true]')).toContainText('P-1000-1000');
        await expect(root.locator('output')).toHaveText('当前数据集 2000 条');
        expect(await root.locator('[role=treeitem]').count()).toBeLessThan(60);
        await root.getByRole('textbox').fill('P-0482-0396');
        await expect(root.getByText('记账凭证 P-0482-0396')).toBeVisible();
        await root.getByRole('textbox').fill('');
        await expect(root.locator('[role=treeitem][aria-selected=true]')).toContainText('P-1000-1000');
        await root.getByText('返回首箱').click();
        await expect(root.locator('[role=treeitem][aria-selected=true]')).toContainText('财务档案箱 0001');
    }),
    scenario('rc-tree-pro', 'sort', '指针拖入尚未读取的目录', async (root, page) => {
        const handle = root.locator('[data-grip]').last();
        await expect(handle).toBeVisible();
        const start = await handle.boundingBox();
        const end = await root.locator('[role=treeitem]').first().boundingBox();
        await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
        await page.mouse.down();
        await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
        await page.mouse.up();
        await expect(root.locator('output')).toContainText('已保存「临期折扣」');
        await expect(root.locator('[data-node-title]')).toHaveText(['当季鲜果', '阳山水蜜桃', '阳光玫瑰', '临期折扣', '烘焙早餐', '咖啡与茶饮']);
    }),
    scenario('rc-tree-pro', 'basic', '从远端搜索未展开的员工并沿路径定位', async root => {
        const search = root.getByRole('textbox');
        await expect(root.getByText('华东运营中心')).toBeVisible();
        await search.fill('6218');
        await expect(root.getByText('沈清 · 值班经理 · 6218')).toBeVisible();
        await expect(root.locator('output')).toContainText('目录请求 1 次 · 搜索 1 次');
        await search.fill('');
        await expect(root.getByText('杭州滨江店')).toHaveCount(0);
        await root.getByText('定位值班经理').click();
        await expect(root.locator('[role=treeitem][aria-selected=true]')).toContainText('沈清');
        await root.getByText('定位值班经理').click();
        await expect(root.locator('output')).toContainText('目录请求 3 次');
    }),
    scenario('rc-tree-pro', 'sort', '键盘排序、重新读取与拒绝保存', async root => {
        const moveDown = async () => {
            const grip = root.locator('[data-grip]').first();
            await grip.press('Space');
            await grip.press('ArrowDown');
            await grip.press('Enter');
        };
        await moveDown();
        await expect(root.locator('output')).toContainText('已保存');
        await root.getByText('重新读取').click();
        await expect(root.locator('[data-node-title]').first()).toHaveText('烘焙早餐');
        await root.getByText('模拟保存失败').click();
        await moveDown();
        await expect(root.getByRole('alert')).toContainText('排序未保存');
        await expect(root.locator('[data-node-title]').first()).toHaveText('烘焙早餐');
    }),
    scenario('rc-tree-pro', 'editor', '用共享编辑器修改草稿并删除新记录', async root => {
        await root.getByText('夜间施工安排 · 草稿').dblclick();
        await root.locator('input').fill('照明验收');
        await root.locator('input').press('Enter');
        await expect(root.getByText('照明验收 · 草稿')).toBeVisible();
        await root.getByText('新增交接记录').click();
        await expect(root.getByText('交接记录 3 · 草稿')).toBeVisible();
        await root.getByText('删除草稿').click();
        await expect(root.getByText('交接记录 3 · 草稿')).toHaveCount(0);
    }),
    scenario('rc-tree-pro', 'permissions', '回填并清空岗位权限', async root => {
        await root.getByText('套用收货员权限').click();
        await expect(root.locator('output')).toHaveText('核对送货单、登记实收数量');
        await expect(root.locator('input[type=checkbox]:checked')).toHaveCount(2);
        await root.getByText('清空').click();
        await expect(root.locator('output')).toHaveText('暂未分配权限');
    }),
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
    scenario('rc-form-pro', 'values', '获取单项和当前整单快照', async root => {
        await root.locator('input[name=contact]').fill('李晨');
        await root.getByText('读取联系人').click();
        await expect(root.locator('output')).toContainText('李晨');
        await root.getByText('读取整单').click();
        expect(JSON.parse(await root.locator('output').innerText())).toMatchObject({ contact: '李晨', dock: '卸货口 06' });
    }),
    scenario('rc-form-pro', 'async-fields', '异步切换配送模板保留客户资料', async root => {
        await root.locator('input[name=customer]').fill('周安');
        await root.getByText('切换配送模板').click();
        await expect(root.locator('input[name=store]')).toHaveValue('宁波东部新城店');
        await expect(root.locator('input[name=customer]')).toHaveValue('周安');
        await root.getByText('检查资料').click();
        await expect(root.locator('output')).toContainText('资料齐全');
    }),
    scenario('rc-form-pro', 'editor', '选中运单并聚焦包裹重量', async root => {
        await root.getByText('选中运单号').click();
        const code = root.locator('input[name=tracking]');
        await expect(code).toBeFocused();
        expect(await code.evaluate(input => input.selectionEnd - input.selectionStart)).toBe(15);
        await root.getByText('定位重量').click();
        await expect(root.locator('input[name=weight]')).toBeFocused();
    }),
    scenario('rc-form-pro', 'patch', '修改签收人、批量改送并清空备注', async root => {
        await root.getByText('更换签收人').click();
        await expect(root.locator('input[name=receiver]')).toHaveValue('赵晨');
        await root.getByText('改送滨江店').click();
        await expect(root.locator('input[name=receiver]')).toHaveValue('丁岚');
        await root.getByText('清空备注').click();
        await expect(root.locator('input[name=note]')).toHaveValue('');
        await root.getByText('重置', { exact: true }).click();
        await expect(root.locator('input[name=receiver]')).toHaveValue('吴桐');
    }),
    scenario('rc-form-pro', 'validation', '单项校验和整单校验分开反馈', async root => {
        const invalid = root.locator('input[aria-invalid=true]');
        await root.getByText('检查邮编').click();
        await expect(invalid).toHaveCount(1);
        await root.getByText('校验整单').click();
        await expect(invalid).toHaveCount(2);
        await root.getByText('填入正确资料').click();
        await expect(invalid).toHaveCount(0);
        await expect(root.locator('output')).toHaveText('整单校验通过');
    }),
    scenario('rc-form-pro', 'async-validation', '异步校验占用后更换库位', async root => {
        await root.getByText('查询占用').click();
        await expect(root.locator('output')).toContainText('已分配');
        await root.getByText('换到相邻库位').click();
        await root.getByText('查询占用').click();
        await expect(root.locator('output')).toHaveText('库位可用');
    }),
    scenario('rc-form-pro', 'errors', '合并审核错误后单项清除和整单清除', async root => {
        await root.getByText('模拟审核').click();
        await expect(root.locator('output')).toContainText('2 项');
        await root.getByText('清除账户错误').click();
        await expect(root.locator('output')).toContainText('1 项');
        await root.getByText('清除全部错误').click();
        await expect(root.locator('output')).toContainText('0 项');
    }),
    scenario('rc-form-pro', 'linkage', '配送方式联动输入状态与费用', async root => {
        const distance = root.locator('input[name=distance]');
        await distance.fill('20');
        await expect(root.locator('output')).toContainText('50.00');
        await root.getByText('切换配送方式').click();
        await expect(distance).toBeDisabled();
        await expect(root.locator('input[name=address]')).toHaveCount(0);
        await expect(root.locator('output')).toContainText('免运费');
    }),
    scenario('rc-form-pro', 'layout', '切换交接单布局保留跨行备注', async root => {
        const notes = root.locator('textarea');
        await notes.fill('复查冷柜');
        await root.getByText('切换单列').click();
        await expect(notes).toHaveValue('复查冷柜');
        await root.getByText('切换双列').click();
        await expect(notes).toHaveValue('复查冷柜');
    }),
    scenario('rc-form-pro', 'data-source', '提交补货策略后重新加载已保存的值', async root => {
        const stock = root.locator('input[name=stock]');
        await expect(stock).toHaveValue('60');
        await stock.fill('80');
        await root.getByText('提交策略').click();
        await expect(root.locator('output')).toContainText('已保存');
        await stock.fill('99');
        await root.getByText('重新加载').click();
        await expect(stock).toHaveValue('80');
    }),
    scenario('rc-form-pro', 'data-type', '自定义资产编码输入自动转换大写', async root => {
        await root.locator('input[name=laptop]').fill('nb29');
        await expect(root.locator('output')).toContainText('PC-NB29');
        await expect(root.locator('input[name=laptop]')).toHaveValue('NB29');
    }),
    scenario('rc-form-pro', 'offscreen', '离屏更新后滚动校验、修正与返回', async root => {
        const end = root.locator('input[name=F20]');
        await root.getByText('模拟超温').click();
        await expect(end).toHaveCount(0);
        await root.getByText('校验 F20').click();
        await expect(end).toBeFocused();
        await expect(end).toHaveValue('9.6');
        await root.getByText('录入复测值').click();
        await expect(end).toHaveValue('4.2');
        await root.getByText('返回首区').click();
        await expect(root.locator('input[name=A01]')).toBeVisible();
    }),
    scenario('rc-form-pro', 'basic', '维修工单按需借机，校验资产编号并恢复已保存的派工信息', async root => {
        await expect(root.locator('input[name="asset"]')).toBeDisabled();
        const loan = root.getByRole('checkbox');
        await loan.focus();
        await loan.press('Space');
        const code = root.locator('input[name="loanCode"]');
        await code.fill('PR-0286');
        const save = root.getByRole('button', { name: '保存派工单' });
        await save.click();
        await expect(code).toHaveAttribute('aria-invalid', 'true');
        await code.fill('PR-0312');
        await save.click();
        await expect(root.locator('output')).toContainText('已保存');
        await code.fill('PR-0301');
        await root.getByRole('button', { name: '撤销修改' }).click();
        await expect(code).toHaveValue('PR-0312');
    }),
    scenario('rc-form-pro', 'virtual', '输入保留焦点，离屏校验定位末项，返回首屏恢复草稿', async root => {
        const first = root.locator('input[name="A01-01-01"]');
        const last = root.locator('input[name="J25-04-10"]');
        await expect(first).toHaveValue('48');
        expect(await root.locator('input').count()).toBeLessThan(40);
        await first.fill('');
        await first.pressSequentially('46');
        await expect(first).toBeFocused();
        await expect(first).toHaveValue('46');
        await root.getByRole('button', { name: '提交盘点' }).click();
        await expect(last).toBeFocused();
        await expect(last).toHaveAttribute('aria-invalid', 'true');
        await expect(first).toHaveCount(0);
        await last.fill('12');
        await root.getByRole('button', { name: '提交盘点' }).click();
        await expect(root.locator('output')).toHaveText('已提交 · 盘盈 1 件，盘亏 4 件');
        await root.locator('[data-crab-native-vertical-scroll]').evaluate(node => { node.scrollTop = 0; });
        await expect(first).toHaveValue('46');
    }),
    scenario('rc-data-type', 'basic', '子组件按名称解析编辑器并识别未注册的类型', async root => {
        await expect(root.locator('output')).toHaveText(['已注册文本编辑器', '未注册日期编辑器']);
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
    scenario('rc-table', 'indexed-log', '百万行日志按视口补齐并往返定位', async root => {
        await expect(root.getByText('LOG-0000001', { exact: true })).toBeVisible();
        await root.getByText('最早记录', { exact: true }).click();
        await expect(root.getByText('LOG-1000000', { exact: true })).toBeVisible();
        await root.getByText('最新记录', { exact: true }).click();
        await expect(root.getByText('LOG-0000001', { exact: true })).toBeVisible();
    }),
    scenario('rc-table-pro', 'remote-blocks', '千万订单跨块定位并返回首单', async root => {
        await expect(root.getByText('ORD-1', { exact: true })).toBeVisible();
        await root.getByText('定位末单', { exact: true }).click();
        await expect(root.getByText('ORD-10000000', { exact: true })).toBeVisible();
        await root.getByText('回到首行', { exact: true }).click();
        await expect(root.getByText('ORD-1', { exact: true })).toBeVisible();
    }),
    scenario('rc-table-pro', 'audit', '亿行审计日志在中部和末尾按序号寻址', async root => {
        await expect(root.getByText('AU-000000001', { exact: true })).toBeVisible();
        await root.getByText('第 5,000 万行', { exact: true }).click();
        await expect(root.getByText('AU-050000000', { exact: true })).toBeVisible();
        await root.getByText('第 1 亿行', { exact: true }).click();
        await expect(root.getByText('AU-100000000', { exact: true })).toBeVisible();
    }),
    scenario('rc-table-pro', 'row-order', '配送插单、字段排序互斥、拖动回滚与跨屏保存', async (root, page) => {
        await page.setViewportSize({ width: 1100, height: 820 });
        const handle = root.locator('[data-row-handle]').first();
        const output = root.locator('output');
        const row = index => root.locator('[data-row-index="' + index + '"]');
        const sort = root.locator('[title="件数"]').first();
        await root.getByText('第 2 位加急插单').click();
        await expect(row(1)).toContainText('PS-78001');
        await sort.click();
        await expect(handle).toHaveCount(0);
        await sort.click();
        await expect(handle).toHaveCount(0);
        await sort.click();
        await expect(handle).toBeVisible();
        await root.getByText('模拟保存冲突').click();
        await handle.press('Alt+ArrowDown');
        await expect(output).toContainText('已恢复原顺序');
        await expect(row(0)).toContainText('PS-68001');
        const viewport = root.locator('[data-table-viewport]');
        await viewport.scrollIntoViewIfNeeded();
        const box = await viewport.boundingBox();
        const start = await handle.boundingBox();
        await page.mouse.move(start.x + 12, start.y + 15);
        await page.mouse.down();
        await page.mouse.move(start.x + 12, box.y + box.height - 10, { steps: 5 });
        await expect(root.locator('[data-row-drop]')).toBeVisible();
        await expect(row(0)).toHaveCount(0);
        await page.mouse.up();
        await expect(output).toContainText('PS-68001 已保存');
        await expect(root.locator('[data-row-index]').filter({ hasText: 'PS-68001' })).toHaveCount(1);
        await root.getByText('重新查询', { exact: true }).click();
        await expect(output).toContainText('已重新读取');
        await viewport.evaluate(element => element.scrollTo({ top: 0 }));
        await expect(row(0)).toContainText('PS-78001');
    }),
    scenario('rc-table', 'cell-edit', '配送指引取消和提交单元格修改', async (root, page) => {
        await page.setViewportSize({ width: 960, height: 768 });
        const cell = root.getByText('请走北侧货梯', { exact: true });
        const input = root.getByLabel('配送指引', { exact: true });
        await cell.dblclick();
        await expectEditorFits(input, 'cell');
        await expect(input).toBeFocused();
        await input.fill('临时修改');
        await input.press('Escape');
        await cell.dblclick();
        await expect(input).toHaveValue('请走北侧货梯');
        await replaceWithIme(page, input, '请走南侧货梯');
        await page.keyboard.press('Enter');
        const next = root.locator('[data-row-index="1"] input');
        await expect(next).toBeFocused();
        await page.keyboard.type('abc');
        await expect(next).toHaveValue('到店前联系值班经理abc');
        await page.keyboard.press('Escape');
        await expect(root.getByText('请走南侧货梯')).toBeVisible();
    }),
    scenario('rc-table', 'row-edit', '值班交接取消整行草稿后同时提交两列', async (root, page) => {
        await page.setViewportSize({ width: 960, height: 768 });
        const cell = root.getByText('晚班', { exact: true });
        const owner = root.getByLabel('值班人', { exact: true });
        const extension = root.getByLabel('分机', { exact: true });
        await cell.dblclick();
        await expectEditorFits(owner, 'row');
        await expectEditorFits(extension, 'row');
        await owner.fill('临时代班');
        await root.getByRole('button', { name: '取消', exact: true }).click();
        await cell.dblclick();
        await expect(owner).toHaveValue('赵平');
        await owner.fill('王林');
        await extension.fill('8037');
        await root.getByRole('button', { name: '确定', exact: true }).click();
        await expect(root.getByText('王林')).toBeVisible();
        await expect(root.getByText('8037')).toBeVisible();
    }),
    scenario('rc-table-pro', 'cell-edit', '单元格放弃输入后修改并保存配送备注', async (root, page) => {
        await page.setViewportSize({ width: 960, height: 768 });
        const cell = root.getByText('南门卸货', { exact: true });
        await cell.dblclick();
        const input = root.getByLabel('配送备注', { exact: true });
        await expectEditorFits(input, 'cell');
        await input.fill('临时改道');
        await input.press('Escape');
        await cell.dblclick();
        await replaceWithIme(page, input, '北门卸货');
        await input.press('Enter');
        await root.getByRole('button', { name: '保存备注' }).click();
        await expect(root.locator('output')).toHaveText('配送备注已保存');
        await expect(root.getByText('北门卸货', { exact: true })).toBeVisible();
    }),
    scenario('rc-table-pro', 'row-edit', '取消整行修改后同时保存联系人和电话', async (root, page) => {
        await page.setViewportSize({ width: 960, height: 768 });
        const cell = root.getByText('滨江店', { exact: true });
        await cell.dblclick();
        const contact = root.getByLabel('收货联系人', { exact: true });
        await expectEditorFits(contact, 'row');
        await expectEditorFits(root.getByLabel('收货电话', { exact: true }), 'row');
        await contact.fill('临时联系人');
        await root.getByRole('button', { name: '取消', exact: true }).click();
        await cell.dblclick();
        await expect(contact).toHaveValue('顾宁');
        await contact.fill('周敏');
        await root.getByLabel('收货电话', { exact: true }).fill('0571-88001234');
        await root.getByRole('button', { name: '确定', exact: true }).click();
        await expect(root.locator('output')).toHaveText('滨江店收货信息已保存');
        await root.getByRole('button', { name: '重新查询' }).click();
        await expect(root.locator('output')).toHaveText('已读取最新收货信息');
        await expect(root.getByText('周敏', { exact: true })).toBeVisible();
        await expect(root.getByText('0571-88001234', { exact: true })).toBeVisible();
    }),
    scenario('rc-table-pro', 'purchase', '收货仓下拉编辑器贴合单元格且选项可用', async (root, page) => {
        await page.setViewportSize({ width: 1800, height: 1000 });
        const row = root.locator('[data-row-index="0"]');
        const cell = text => row.getByRole('gridcell', { name: text, exact: true });
        const destination = cell('滨江店');
        await destination.scrollIntoViewIfNeeded();
        await expect(destination).toBeInViewport({ ratio: 0.98 });
        await destination.dblclick();
        const warehouse = root.locator('[data-table-cell-editing] [role="combobox"]');
        await expect(warehouse).toBeFocused();
        const fitsCell = () => warehouse.evaluate(control => {
            const cell = control.closest('[role="gridcell"]').getBoundingClientRect();
            const box = control.getBoundingClientRect();
            return globalThis.getComputedStyle(control).borderRadius === '0px'
                && ['left', 'right', 'top', 'bottom'].every(edge => Math.abs(box[edge] - cell[edge]) < 0.5);
        });
        expect(await fitsCell()).toBe(true);
        await warehouse.click();
        const option = page.getByRole('option', { name: '西湖店' });
        await expect(option).toBeVisible();
        expect(await fitsCell()).toBe(true);
        await option.click();
        await expect(cell('西湖店')).toBeVisible();
    }),
    scenario('rc-table-pro', 'purchase', '补货单校验库存、联动单价与汇总并整批保存', async (root, page) => {
        const quantity = root.getByLabel('补货数量');
        const cell = text => root.getByText(text, { exact: true }).first();
        await cell('云南小粒咖啡 1kg').waitFor();
        await cell('6').dblclick();
        await expect(quantity).toHaveCount(0);
        await cell('12').dblclick();
        await quantity.fill('81');
        await quantity.press('Tab');
        await expect(root.getByRole('alert')).toContainText('最多可订 80 件');
        await cell('81').dblclick();
        await quantity.fill('14');
        await quantity.press('Tab');
        await expect(root.getByRole('alert')).toHaveCount(0);
        await expect(cell('28')).toBeAttached();
        // Reveal the amount column outside the narrow virtual window.
        if (page.viewportSize().width < 960) await page.setViewportSize({ width: 1080, height: 768 });
        await expect(cell('1885')).toBeAttached();
        await cell('云南小粒咖啡 1kg').dblclick();
        await root.getByRole('combobox').first().click();
        await page.getByRole('option', { name: '燕麦奶 1L×6' }).click();
        await expect(cell('940.80')).toBeAttached();
        await expect(cell('1474.8')).toBeAttached();
        await root.getByText('保存补货单').click();
        await expect(root.locator('output')).toHaveText('补货单已保存');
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
