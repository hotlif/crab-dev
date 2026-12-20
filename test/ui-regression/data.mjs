import { expect } from '@playwright/test';
import { scenario } from './scenario.mjs';

export const data = [
    scenario('rc-bar-chart', 'live-update', '切换数据集后柱体和数据表同步更新', async root => {
        const bars = root.getByRole('group', { name: '各区域季度销售额' });
        const east = bars.getByRole('button', { name: '华东 820' });
        await east.press('ArrowRight');
        await expect(bars.getByRole('button', { name: '华南 932' })).toBeFocused();
        await root.getByRole('button', { name: '切换数据集' }).click();
        await expect(east).toHaveCount(0);
        await expect(bars.getByRole('button', { name: '华东 620' })).toHaveCount(1);
        await expect(root.getByRole('row').filter({ hasText: '华东' })).toContainText('620');
    }),
    scenario('rc-line-chart', 'missing-data', '方向键保留零值，跳过缺测点', async root => {
        const points = root.getByRole('group', { name: '山顶气象站两小时采样气温' });
        await expect(points.getByRole('button')).toHaveCount(5);
        const zero = points.getByRole('button', { name: '04:00 0 °C' });
        await zero.focus();
        await zero.press('ArrowRight');
        const next = points.getByRole('button', { name: '08:00 3 °C' });
        await expect(next).toBeFocused();
        await next.press('ArrowLeft');
        await expect(zero).toBeFocused();
        await expect(root.getByRole('row').filter({ hasText: '06:00' })).toContainText('—');
    }),
    scenario('rc-pie-chart', 'requests', '筛选图例后扇区占比更新并保留原始工单下标', async root => {
        const sectors = root.getByRole('group', { name: '今日客服工单按问题类型分布' });
        const toggle = root.getByRole('button', { name: '商品咨询', exact: true });
        await expect(sectors.getByRole('button', { name: '物流进度 18 件 30%' })).toHaveCount(1);
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-pressed', 'false');
        await sectors.getByRole('button', { name: '物流进度 18 件 60%' }).press('Enter');
        await expect(root.getByRole('status')).toHaveText('配送组负责 18 件“物流进度”工单。');
    }),
    scenario('rc-scatter-chart', 'selection', '键盘激活散点后显示对应包裹的两项测量', async root => {
        const points = root.getByRole('group', { name: '包裹重量与分拣耗时' });
        await points.getByRole('button', { name: /A01/ }).press('End');
        const last = points.getByRole('button', { name: /A04/ });
        await expect(last).toBeFocused();
        await last.press('Space');
        await expect(root.getByRole('status')).toHaveText('A04 重 3.5 kg，分拣耗时 26 秒。');
        await last.press('ArrowLeft');
        const previous = points.getByRole('button', { name: /A03/ });
        await expect(previous).toBeFocused();
        await previous.press('Enter');
        await expect(root.getByRole('status')).toHaveText('A03 重 2.2 kg，分拣耗时 42 秒。');
    }),
    scenario('rc-virtual', 'million', '百万行的中间、末尾与首行定位只挂载当前窗口', async root => {
        const list = root.getByRole('list', { name: '百万条示例记录' });
        const row = position => list.locator('[aria-posinset="' + position + '"]');
        await expect(row(1)).toHaveAttribute('aria-setsize', '1000000');
        await root.getByRole('button', { name: '第 500,000 条' }).click();
        await expect(row(500000)).toBeInViewport();
        await expect(row(1)).toHaveCount(0);
        await list.press('End');
        await expect(row(1000000)).toBeInViewport();
        await expect(row(500000)).toHaveCount(0);
        await list.press('Home');
        await expect(row(1)).toBeInViewport();
        await expect(row(1000000)).toHaveCount(0);
        await expect(list).toBeFocused();
    }),
];
