import { configurations, expect, openDemo, settleFiniteAnimations, test } from '../../../test/visual/component-fixture.mjs';

test('animates the sort icon and reordered rows by default in the inventory table',
    { tag: ['@motion', '@rc-table'] }, async ({ page, previewOrigin }) => {
        await openDemo(page, previewOrigin, 'rc-table', 'rowNumber.demo.tsx', configurations[0]);
        const grid = page.getByRole('grid', { name: '带连续行序号的库存盘点清单' });
        const button = grid.getByRole('button', { name: '库存记录号' });
        await button.click();
        await settleFiniteAnimations(page);
        const result = await button.evaluate(async control => {
            const header = control.closest('[aria-sort]');
            const grid = header.closest('[role="grid"]');
            const first = () => grid.querySelector('[data-row-index="0"]');
            const before = first().textContent;
            control.click();
            await new Promise(resolve => globalThis.requestAnimationFrame(resolve));
            return {
                changed: first().textContent !== before,
                direction: header.getAttribute('aria-sort'),
                icon: header.querySelector('svg').getAnimations({ subtree: true }).length > 0,
                row: first().getAnimations().length > 0,
            };
        });
        expect(result).toEqual({ changed: true, direction: 'descending', icon: true, row: true });
    });

for (const config of configurations) {
    test(`${config.designSystem} ${config.colorMode} sort motion follows the record and reverses in place`,
        { tag: ['@motion', '@rc-table'] }, async ({ page, previewOrigin }) => {
            await openDemo(page, previewOrigin, 'rc-table', 'sort.demo.tsx', config);
            const grid = page.getByRole('grid', { name: '年度人员薪酬核对' });
            await page.getByText('仅看 10 人', { exact: true }).click();
            await expect(grid.locator('[data-row-index]')).toHaveCount(10);
            const result = await grid.evaluate(async root => {
                const header = root.querySelector('[aria-sort]');
                const button = header.querySelector('[role="button"]');
                const frame = () => new Promise(resolve => globalThis.requestAnimationFrame(resolve));
                const row = [...root.querySelectorAll('[data-row-index]')].find(item => item.textContent.includes('EMP-00001'));
                const cell = row.querySelector('[role="gridcell"]');
                const start = cell.getBoundingClientRect();
                const target = root.querySelector('[data-row-index="0"]').getBoundingClientRect().top;
                button.click();
                await frame();
                const move = row.getAnimations()[0];
                const headerMoves = header.getAnimations({ subtree: true }).length;
                move.pause();
                move.currentTime = move.effect.getTiming().duration / 2;
                const middle = cell.getBoundingClientRect();
                const asc = header.getAttribute('aria-sort');
                button.click();
                await frame();
                const reverse = row.getAnimations()[0];
                reverse.pause();
                reverse.currentTime = 0;
                const resumed = cell.getBoundingClientRect();
                reverse.finish();
                return { asc, desc: header.getAttribute('aria-sort'), headerMoves, oldState: move.playState,
                    start: start.top, middle: middle.top, resumed: resumed.top, target,
                    finalIndex: row.getAttribute('data-row-index'), fixed: start.left === middle.left && middle.left === resumed.left };
            });
            expect(result.asc).toBe('ascending');
            expect(result.desc).toBe('descending');
            expect(result.finalIndex).toBe('9');
            expect(result.headerMoves).toBeGreaterThan(0);
            expect(result.oldState).toBe('idle');
            expect(result.middle).toBeLessThan(result.start);
            expect(result.middle).toBeGreaterThan(result.target);
            expect(result.resumed).toBeCloseTo(result.middle, 1);
            expect(result.fixed).toBe(true);
            await settleFiniteAnimations(page);
            await page.getByText('排序动效', { exact: true }).click();
            await grid.getByRole('button', { name: '工号' }).press('Enter');
            await expect(grid.locator('[aria-sort]').first()).toHaveAttribute('aria-sort', 'none');
            expect(await grid.evaluate(root => root.getAnimations({ subtree: true }).length)).toBe(0);
        });
}

test('fades virtual rows in and out without duplicating interactive records', { tag: ['@motion', '@rc-table'] },
    async ({ page, previewOrigin }) => {
        await openDemo(page, previewOrigin, 'rc-table', 'sort.demo.tsx', configurations[0]);
        const grid = page.getByRole('grid', { name: '年度人员薪酬核对' });
        const result = await grid.evaluate(async root => {
            const first = () => root.querySelector('[data-row-index="0"]');
            const before = first().textContent;
            const count = root.querySelectorAll('[data-row-index]').length;
            root.querySelector('[aria-sort] [role="button"]').click();
            await new Promise(resolve => globalThis.requestAnimationFrame(resolve));
            const layer = root.querySelector('[inert][aria-hidden="true"]');
            return { changed: before !== first().textContent, visible: count === root.querySelectorAll('[data-row-index]').length,
                incoming: first().getAnimations().some(animation => animation.effect.getKeyframes()[0].opacity === '0'),
                outgoing: layer?.textContent.includes(before) && layer.getAnimations({ subtree: true }).length > 0 };
        });
        expect(result).toEqual({ changed: true, visible: true, incoming: true, outgoing: true });
        await settleFiniteAnimations(page);
        expect(await grid.locator('[inert][aria-hidden="true"] > *').count()).toBe(0);
    });

test('slides replacement records up by one to two row heights in the full employee list',
    { tag: ['@motion', '@rc-table'] }, async ({ page, previewOrigin }) => {
        await openDemo(page, previewOrigin, 'rc-table', 'sort.demo.tsx', configurations[0]);
        const grid = page.getByRole('grid', { name: '年度人员薪酬核对' });
        const result = await grid.evaluate(async root => {
            root.querySelector('[aria-sort] [role="button"]').click();
            await new Promise(resolve => globalThis.requestAnimationFrame(resolve));
            const travel = row => {
                const animation = row.getAnimations()[0];
                animation.pause();
                const { delay, duration } = animation.effect.getTiming();
                animation.currentTime = delay;
                const start = row.getBoundingClientRect();
                animation.currentTime = delay + duration;
                const distance = start.top - row.getBoundingClientRect().top;
                animation.finish();
                return distance / start.height;
            };
            return {
                incoming: travel(root.querySelector('[data-row-index="0"]')),
                outgoing: travel(root.querySelector('[inert][aria-hidden="true"] > :first-child')),
            };
        });
        for (const distance of [result.incoming, result.outgoing]) {
            expect(distance).toBeGreaterThanOrEqual(1);
            expect(distance).toBeLessThanOrEqual(2);
        }
    });

test('staggers visible rows from top to bottom when sorting 10,000 people',
    { tag: ['@motion', '@rc-table'] }, async ({ page, previewOrigin }) => {
        await openDemo(page, previewOrigin, 'rc-table', 'sort.demo.tsx', configurations[0]);
        const grid = page.getByRole('grid', { name: '年度人员薪酬核对' });
        const schedules = await grid.evaluate(async root => {
            root.querySelector('[aria-sort] [role="button"]').click();
            await new Promise(resolve => globalThis.requestAnimationFrame(resolve));
            const delays = selector => [...root.querySelectorAll(selector)].flatMap(row =>
                row.getAnimations().map(animation => animation.effect.getTiming().delay));
            return [delays('[data-row-index]'), delays('[inert][aria-hidden="true"] > *')];
        });
        for (const delays of schedules) {
            expect(delays.length).toBeGreaterThan(2);
            for (let i = 1; i < delays.length; i++) {
                expect(delays[i] - delays[i - 1]).toBeGreaterThanOrEqual(10);
                expect(delays[i] - delays[i - 1]).toBeLessThanOrEqual(15);
            }
            expect(delays.at(-1)).toBeLessThanOrEqual(200);
        }
    });

test('keeps rows that are still on screen when a second sort interrupts the stagger',
    { tag: ['@motion', '@rc-table'] }, async ({ page, previewOrigin }) => {
        await openDemo(page, previewOrigin, 'rc-table', 'sort.demo.tsx', configurations[0]);
        const grid = page.getByRole('grid', { name: '年度人员薪酬核对' });
        const result = await grid.evaluate(async root => {
            const button = root.querySelector('[aria-sort] [role="button"]');
            const frame = () => new Promise(resolve => globalThis.requestAnimationFrame(resolve));
            const employee = root.querySelector('[data-row-index="8"] [role="gridcell"]').textContent;
            button.click();
            await frame();
            for (const row of root.querySelectorAll('[data-row-index], [inert] > *')) {
                for (const animation of row.getAnimations()) {
                    animation.pause();
                    animation.currentTime = 48;
                }
            }
            const stillVisible = () => [...root.querySelectorAll('[inert] > *')].some(row =>
                row.textContent.includes(employee) && Number(globalThis.getComputedStyle(row).opacity) > 0.9);
            const before = stillVisible();
            button.click();
            await frame();
            return { before, after: stillVisible() };
        });
        expect(result).toEqual({ before: true, after: true });
        await settleFiniteAnimations(page);
        await expect(grid.locator('[data-row-index="0"]')).toContainText('EMP-10000');
        await expect(grid.locator('[inert] > *')).toHaveCount(0);
    });
