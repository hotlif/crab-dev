// A fresh workbench is loaded outside each timed interaction. Always assert the observable result.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const visible = (p, selector) => p.locator(selector).first().waitFor();
const text = (p, label) => p.getByText(label).first().waitFor();
const click = (p, selector) => p.locator(selector).first().click();
const press = (p, name) => p.getByRole('button', { name, exact: true }).first().click();
const feedback = (trigger, result) => async p => {
    await press(p, trigger);
    await text(p, result);
};
const toggle = (selector, result) => async p => {
    await click(p, selector);
    await visible(p, result);
};
const legend = toggle('[aria-pressed=true]', '[aria-pressed=false]');
const expand = toggle('[aria-expanded=false]', '[aria-expanded=true]');
const input = (selector, value) => async p => {
    const field = p.locator(selector).first();
    await field.pressSequentially(value);
    assert.equal(await field.inputValue(), value);
};
// Drive the native change event without retaining Playwright file handles
// across the same-document lifecycle runs.
async function chooseAttachment(page) {
    await page.locator('input[type=file]').evaluate(field => {
        const transfer = new globalThis.DataTransfer();
        transfer.items.add(new globalThis.File(['sample'], 'sample.txt', { type: 'text/plain' }));
        field.files = transfer.files;
        field.dispatchEvent(new globalThis.Event('change', { bubbles: true }));
    });
}

async function drag(p, selector, dx, dy, steps) {
    const box = await p.locator(selector).first().boundingBox();
    const x = box.x + (selector === 'canvas' ? 70 : box.width / 2);
    const y = box.y + (selector === 'canvas' ? 85 : box.height / 2);
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + dx, y + dy, { steps });
    await p.mouse.up();
}
const remount = label => async p => {
    for (let i = 0; i < 5; i++) {
        const item = p.getByText(label).first();
        await item.waitFor();
        const old = await item.elementHandle();
        await p.evaluate(() => globalThis.postMessage({ type: 'wake:args', args: {} }, globalThis.location.origin));
        await old.waitForElementState('hidden');
        await old.dispose();
    }
    await text(p, label);
};
const entry = (slug, demo, name, run, metric = 'interaction', stress = false) => ({
    slug: 'rc-' + slug, id: demo, demo, name, run, stress, metrics: [metric, 'heap'],
});
export const catalog = [
    entry('form-pro', 'values', '读取当前收货人', feedback('读取联系人', '收货人　沈清')),
    entry('tree-pro', 'permissions', '展开入库作业并回填权限', feedback('套用收货员权限', '核对送货单、登记实收数量')),
    entry('alert', 'closable', '关闭提示并更新计数', feedback('关闭', '已关闭 1 / 4')),
    entry('app-main-layout', 'base', '折叠工作台侧栏', toggle('[aria-label="切换侧边栏"]', '[aria-label="切换侧边栏"][aria-expanded=false]')),
    entry('auto-sizer', 'with-virtual', '缩小视口并重新测量', async p => {
        await p.setViewportSize({ width: 960, height: 720 });
        await text(p, 'viewportWidth: 940px');
    }),
    entry('avatar', 'group', '展开折叠头像组', feedback('展开全部', '收起')),
    entry('badge', 'visual-matrix', '切换长文本徽标', async p => {
        await p.getByLabel('长文本').check();
        await text(p, '收件箱 · abcdef');
    }),
    entry('bar-chart', 'live-update', '更新五组柱状图数据', async p => {
        await press(p, '切换数据集');
        await visible(p, '[aria-label*="华东 620"]');
    }, 'draw'),
    entry('breadcrumbs', 'collapsed-path', '打开折叠路径', expand),
    entry('button', 'selected', '连续切换对齐方式 20 次', async p => {
        for (let i = 0; i < 20; i++) {
            const button = p.getByRole('button', { name: i % 2 ? '左对齐' : '居中对齐' });
            await button.evaluate(el => el.click());
            assert.equal(await button.getAttribute('aria-pressed'), 'true');
        }
    }, 'batch', true),
    entry('canvas', 'draggable', '连续拖动卡片 20 步', async p => {
        const pixel = () => p.locator('canvas').first().evaluate(el => {
            const gl = el.getContext('webgl2');
            const rgba = new Uint8Array(4);
            gl.readPixels(70, el.height - 85, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
            return rgba.join();
        });
        const before = await pixel();
        await drag(p, 'canvas', 260, 50, 20);
        await p.evaluate(() => new Promise(resolve => globalThis.requestAnimationFrame(resolve)));
        assert.notEqual(await pixel(), before);
    }, 'drag', true),
    entry('card', 'composition', '确认卡片操作并更新反馈', feedback('确认', '已确认当前内容')),
    entry('checkbox', 'group', '多选组追加香蕉', async p => {
        await p.getByText('香蕉', { exact: true }).click();
        await text(p, /当前选中.*banana/);
    }),
    entry('code-highlight', 'counter', '计数器代码高亮重挂载 5 次', remount('useState'), 'batch', true),
    entry('color-picker', 'colorPicker', '打开主题色面板', expand, 'draw'),
    entry('component-preview', 'base', '折叠示例源码区域', async p => {
        const button = p.locator('[aria-label="收起源码"]').first();
        await button.press('Enter');
        await visible(p, '[aria-expanded=false]');
    }),
    entry('data-type', 'basic', '编辑器注册与查找重挂载 5 次', remount('已注册文本编辑器'), 'batch', true),
    entry('config-provider', 'nested', '嵌套配置重挂载 5 次', remount('crab / dark'), 'batch', true),
    entry('cron-picker', 'basic', '展开定时计划设置', expand, 'draw'),
    entry('date-picker', 'datePicker', '展开日历面板', toggle('[aria-label="打开日历"]', '[aria-expanded=true]'), 'draw'),
    entry('date-picker', 'rangePicker', '打开双日历并确认近 7 天', async p => {
        const field = p.getByRole('textbox', { name: '统计区间' });
        await field.click();
        await press(p, '近 7 天');
        await press(p, '确定');
        const [start, end] = (await field.inputValue()).split(' – ');
        assert.equal(Date.parse(end) - Date.parse(start), 6 * 86400000);
    }, 'draw'),
    entry('divider', 'visual-matrix', '分隔线组合重挂载 5 次', remount('验收密度'), 'batch', true),
    entry('drawer', 'basic', '打开抽屉面板', feedback('打开抽屉', '移动端体验优化'), 'draw'),
    entry('dropdown-container', 'base', '聚焦触发器并显示浮层', async p => {
        await click(p, 'input');
        await text(p, '这是一个测试页面');
    }),
    entry('empty', 'preset', '空状态预设重挂载 5 次', remount('未找到匹配内容'), 'batch', true),
    entry('flex', 'virtual-list', '切换虚拟列表行高', async p => {
        await p.locator('label').filter({ hasText: '舒展 64 px' }).first().click();
        await text(p, '外业记录');
    }, 'draw'),
    entry('flow-diagram', 'editing', '改接连线并提交路由', feedback('改接到 C', '已提交 1 次操作'), 'draw'),
    {
        ...entry('form', 'validation', '整表提交与校验（含 500 ms 模拟请求）', async p => {
            await press(p, '注册');
            await visible(p, '[aria-invalid=true]');
        }, 'draw'),
        fixedDelay: 500,
    },
    entry('hooks', 'use-event-callback', '交替更新闭包并调用回调 20 次', async p => {
        for (let i = 0; i < 20; i++) {
            await p.locator('button').first().evaluate(el => el.click());
            await p.locator('button').last().evaluate(el => el.click());
            assert.equal(await p.locator('output').innerText(), '模拟发送给' + (i % 2 ? '小林' : '小陆'));
        }
    }, 'batch', true),
    entry('icon', 'gallery', '按名称筛选图标', async p => {
        const upload = p.getByText('UploadIcon', { exact: true });
        await upload.waitFor();
        await p.getByLabel('筛选图标').fill('search');
        await upload.waitFor({ state: 'hidden' });
        await text(p, 'SearchIcon');
    }),
    entry('line-chart', 'daily-range', '切换最高气温曲线', legend, 'draw'),
    entry('line-edit', 'show-count', '连续输入 20 个字符', input('input', 'CrabUI1234CrabUI1234'), 'batch', true),
    entry('masonry', 'columns', '瀑布流切换列数', async p => {
        await click(p, '[role=combobox]');
        await p.getByRole('option').filter({ hasText: '2 列' }).click();
        await text(p, '2 列');
    }, 'draw'),
    entry('menu', 'collapsed', '收起嵌套菜单', feedback('收起菜单', '展开菜单')),
    entry('message', 'queue', '提交巡检记录并显示队列消息', feedback('保存巡检记录', '巡检记录已保存')),
    entry('notification', 'stack', '连续发送三条通知', feedback('连续发送 3 条', '任务完成 · 3'), 'draw', true),
    entry('number-edit', 'range', '按步长增加数值', toggle('[aria-label="增加"]', '[aria-valuenow="55"]')),
    entry('pagination', 'many-pages', '大页数切换到下一页', toggle('[aria-label="下一页"]', '[aria-label="页码 24"][aria-current]')),
    entry('pdf-editor', 'basic', '加载本地 PDF 并绘制首屏', async (p, root) => {
        const [chooser] = await Promise.all([
            p.waitForEvent('filechooser'),
            press(p, '选择 PDF 文件'),
        ]);
        await chooser.setFiles(resolve(root, 'components/rc-pdf-editor/public/fixtures/visual-document.pdf'));
        await visible(p, 'canvas:visible');
        await visible(p, '[aria-label="旋转页面"]:enabled');
    }, 'document'),
    entry('pie-chart', 'storage', '隐藏应用扇区', legend, 'draw'),
    entry('progress', 'basic', '更新发布进度', async p => {
        await press(p, '增加 10%');
        await visible(p, '[role=progressbar][aria-valuenow="70"]');
    }),
    entry('prose', 'table', '富文本表格重挂载 5 次', remount('产品说明'), 'batch', true),
    entry('radio', 'group', '切换到每日摘要', async p => {
        await p.getByText('每天', { exact: true }).click();
        assert.ok(await p.locator('input').nth(1).isChecked());
    }),
    entry('realm', 'basic', '更新远程组件宿主属性', feedback('切换宿主消息（当前 hello）', '宿主消息 = world'), 'draw'),
    entry('router', 'workflow', '导航至编辑页并解析参数', toggle('a[href*="edit"]', '[aria-label="工作区草稿"]'), 'draw'),
    entry('scatter-chart', 'selection', '选择数据点并更新详情', async p => {
        await p.locator('[aria-label*="A01"]').first().press('Enter');
        await text(p, 'A01 重');
    }, 'draw'),
    entry('segmented', 'controlled', '切换看板视图', async p => {
        await p.locator('label').filter({ hasText: '看板' }).first().click();
        await text(p, '当前视图: 看板');
    }),
    entry('select', 'searchable', '打开并筛选城市选项', async p => {
        await click(p, '[role=combobox]');
        await p.keyboard.type('杭州');
        await p.getByRole('option', { name: '杭州' }).waitFor();
    }, 'draw'),
    entry('skeleton', 'loaded', '切换至骨架占位', feedback('重新加载', '正在加载示例内容')),
    entry('slider', 'base', '键盘调整滑块数值', async p => {
        await p.locator('[role=slider]').press('ArrowRight');
        await visible(p, '[role=slider]:not([aria-valuenow="20"])');
    }),
    entry('spin', 'wrapper', '解除加载遮罩', toggle('[role=switch]', '[role=switch][aria-checked=false]')),
    entry('split-pane', 'basic', '连续拖动分隔条 20 步', async p => {
        await drag(p, '[role=separator]', 120, 0, 20);
        await visible(p, '[role=separator][aria-valuenow="320"]');
    }, 'drag', true),
    entry('switch', 'basic', '开启评论提醒', toggle('[role=switch]', '[aria-checked=true]')),
    entry('table-pro', 'pagination', '打开员工表列设置', toggle('[aria-label="列设置"]', '[aria-label="列设置"][aria-pressed=true]'), 'draw'),
    entry('tabs', 'basic', '切换日志面板', async p => {
        await p.getByRole('tab', { name: '日志' }).click();
        await text(p, '日志内容');
    }),
    entry('tag', 'checkable', '追加内容类型标签', async p => {
        await p.getByRole('checkbox', { name: 'Books' }).click();
        await text(p, /已选择.*Books/);
    }),
    entry('text-edit', 'auto-size', '多行输入并自动增高', async p => {
        const field = p.locator('textarea');
        const before = (await field.boundingBox()).height;
        await field.fill('Crab UI\n'.repeat(12));
        assert.ok((await field.boundingBox()).height > before);
    }, 'batch', true),
    entry('theme', 'light-dark', '亮暗主题重挂载 5 次', remount('Crab UI · Dark'), 'batch', true),
    entry('tooltip', 'basic', '悬停至提示可见（含延时）', async p => {
        await p.locator('button').hover();
        await text(p, '提示文字');
    }, 'tooltip'),
    entry('upload', 'basic', '添加并移除附件', async p => {
        await chooseAttachment(p);
        await press(p, '移除 sample.txt');
        await p.getByText('sample.txt', { exact: true }).waitFor({ state: 'hidden' });
    }),
    entry('upload', 'retry', '开始上传并显示传输进度', async p => {
        await chooseAttachment(p);
        await visible(p, 'li[data-status=uploading] [role=progressbar]');
    }),
];
