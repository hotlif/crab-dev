import assert from 'node:assert/strict';

const button = (page, name) => page.getByRole('button', { name, exact: true });
async function dialog(page, open) {
    if (open) await button(page, '发布项目周报').click();
    else await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: open ? 'visible' : 'hidden' });
}

async function tree(page, expand) {
    await button(page, expand ? '展开全部' : '折叠全部').click();
    await page.getByText('useState.ts', { exact: true }).first().waitFor({ state: expand ? 'visible' : 'hidden' });
}

const elapsed = async (page, action) => {
    const start = await page.evaluate(() => performance.now());
    await action();
    return page.evaluate(t => new Promise(resolve => globalThis.requestAnimationFrame(() =>
        resolve(Math.round(performance.now() - t)))), start);
};

async function scroll(page, axis, sign) {
    const grid = page.getByRole('grid').first();
    const viewport = grid.locator('[data-table-viewport]');
    const position = () => viewport.evaluate((el, x) => x ? el.scrollLeft : el.scrollTop, axis === 'x');
    await grid.hover();
    const before = await position();
    await page.evaluate(() => {
        let frame;
        const times = [];
        let longTasks = 0;
        const observer = new globalThis.PerformanceObserver(list => { longTasks += list.getEntries().length; });
        observer.observe({ type: 'longtask' });
        const tick = () => {
            times.push(performance.now());
            frame = globalThis.requestAnimationFrame(tick);
        };
        tick();
        globalThis.finishScroll = () => {
            globalThis.cancelAnimationFrame(frame);
            longTasks += observer.takeRecords().length;
            observer.disconnect();
            const gaps = times.slice(1).map((time, i) => time - times[i]).sort((a, b) => a - b);
            return {
                frames: Math.round(1000 * gaps.length / (times.at(-1) - times[0])),
                p95: Math.round(gaps[Math.ceil(gaps.length * 0.95) - 1]), longTasks,
            };
        };
    });
    for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(axis === 'x' ? sign * 150 : 0, axis === 'y' ? sign * 240 : 0);
        await page.waitForTimeout(5);
    }
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => globalThis.finishScroll());
    assert.ok(Math.abs(await position() - before - sign * (axis === 'x' ? 1800 : 2880)) < 2, 'Unexpected scroll position');
    return { ...result, nodes: await grid.locator('[data-row-index]').count() };
}

async function toggle(page, action, positive) {
    if (!positive) {
        await action(page, true);
        await page.waitForTimeout(400);
    }
    const value = await elapsed(page, () => action(page, positive));
    if (positive) {
        await page.waitForTimeout(400);
        await action(page, false);
    }
    return { [positive ? 'latency' : 'close']: value };
}

const actions = {
    'rc-dialog/open': page => toggle(page, dialog, true),
    'rc-dialog/dismiss': page => toggle(page, dialog, false),
    'rc-tree/expand': page => toggle(page, tree, true),
    'rc-tree/collapse': page => toggle(page, tree, false),
    'rc-table/x': (page, forward) => scroll(page, 'x', forward ? 1 : -1),
    'rc-table/y': (page, forward) => scroll(page, 'y', forward ? 1 : -1),
    'rc-virtual/jump': async (page, forward) => {
        const latency = await elapsed(page, async () => {
            await button(page, forward ? '最后一条' : '第一条').click();
            await page.locator('[aria-posinset="' + (forward ? 1000000 : 1) + '"]').waitFor();
        });
        return { latency, nodes: await page.getByRole('listitem').count() };
    },
};

export async function measure(page, { slug, id, run, metrics }, iteration, root) {
    if (run) return { [metrics[0]]: await elapsed(page, () => run(page, root)) };
    const key = slug + '/' + id;
    if (!actions[key]) throw Error('Unknown scenario: ' + key);
    return actions[key](page, iteration % 2 === 0);
}
