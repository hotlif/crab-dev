import { expect } from '@playwright/test';
import { scenario } from './scenario.mjs';

export const structure = [
    scenario('rc-app-main-layout', 'base', '从侧栏打开页面并在标签切换后保留备注', async root => {
        const toggle = root.getByRole('button', { name: '切换侧边栏' });
        if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
        await root.getByRole('button', { name: '系统管理' }).click();
        await root.getByRole('button', { name: '菜单维护' }).click();
        const edit = root.getByRole('tab', { name: '菜单维护' });
        const draft = root.getByRole('textbox', { name: '页面备注' });
        await expect(edit).toHaveAttribute('aria-selected', 'true');
        await expect(root.getByRole('dialog')).toHaveCount(0);
        await draft.fill('待复核');
        await expect(draft).toHaveValue('待复核');
        await root.getByRole('tab', { name: '控制台' }).click();
        await expect(root.getByRole('tabpanel', { name: '控制台' })).toBeVisible();
        await edit.click();
        await expect(draft).toHaveValue('待复核');
    }),
    scenario('rc-flex', 'virtual-list', '万条档案按可见高度翻页并可到达首尾', async root => {
        const list = root.getByRole('list', { name: '测绘档案' });
        const record = index => list.locator('[aria-posinset="' + index + '"]');
        await expect(record(1)).toHaveAttribute('aria-setsize', '10000');
        await list.press('PageDown');
        await expect.poll(async () => (await record(7).boundingBox()).y - (await list.boundingBox()).y).toBe(0);
        await list.press('End');
        await expect(record(10000)).toContainText('20000');
        await expect(record(1)).toHaveCount(0);
        await list.press('Home');
        await expect(record(1)).toContainText('10001');
        await expect(record(10000)).toHaveCount(0);
    }),
    scenario('rc-masonry', 'columns', '键盘切换瀑布流列数后所有卡片重新排布且不重叠', async root => {
        const selector = root.getByRole('combobox', { name: '列数' });
        const cards = root.getByText(/^Item [1-8]$/);
        const layout = () => cards.evaluateAll(nodes => {
            const boxes = nodes.map(node => node.getBoundingClientRect());
            const overlap = boxes.some((a, i) => boxes.slice(i + 1).some(b =>
                a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top));
            return { columns: new Set(boxes.map(box => box.left)).size, count: boxes.length, overlap };
        });
        await expect.poll(layout).toEqual({ columns: 3, count: 8, overlap: false });
        await selector.press('Enter');
        await selector.press('ArrowUp');
        await selector.press('Enter');
        await expect(selector).toContainText('2 列');
        await expect.poll(layout).toEqual({ columns: 2, count: 8, overlap: false });
    }),
    scenario('rc-router', 'workflow', '离开前保存失败保留草稿，重试成功后才导航', async root => {
        await root.getByRole('link', { name: '编辑草稿' }).click();
        const input = root.getByRole('textbox', { name: '工作区草稿' });
        await input.fill('复核草稿');
        await root.getByRole('link', { name: '概览' }).click();
        await root.getByRole('button', { name: '模拟保存失败' }).click();
        await expect(root.getByRole('alert')).toContainText('保存失败');
        await expect(input).toHaveValue('复核草稿');
        await root.getByRole('button', { name: '保存并离开' }).click();
        await expect(root.getByRole('heading', { name: '工作区概览' })).toBeVisible();
        await expect(input).toHaveCount(0);
    }),
    scenario('rc-split-pane', 'basic', '分隔条键盘调整和复位时读屏值与面板宽度一致', async root => {
        const handle = root.getByRole('separator', { name: '调整面板大小' });
        const pane = root.getByText('项目目录', { exact: true });
        const checkWidth = async width => {
            await expect(handle).toHaveAttribute('aria-valuenow', String(width));
            await expect.poll(async () => Math.round((await pane.boundingBox()).width)).toBe(width);
        };
        await handle.press('Home');
        const min = Number(await handle.getAttribute('aria-valuemin'));
        await checkWidth(min);
        await handle.press('ArrowRight');
        await checkWidth(min + 16);
        await handle.press('Enter');
        await checkWidth(Math.min(200, Number(await handle.getAttribute('aria-valuemax'))));
    }),
];
