import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render } from "@crab-dev/wake/test/dom";
import Table from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';

const columns = [
    { name: '$.amount', title: '金额', width: 130, fixed: 'left' as const, sortable: true },
    { name: '$.name', title: '姓名', width: 400 },
];
const rows = [3, 1, 2].map(amount => ({ id: amount, dataRef: { amount, name: '记录' + amount }, height: 36 }));

it('keeps sorting and fixed cells immediate under the browser’s reduced motion preference', async () => {
    expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
    const view = await render(<><style>{compiledCss}</style>
        <Table width={320} height={200} rows={rows} columns={columns} />
    </>);
    const row = view.container.querySelector<HTMLElement>('[data-row-index="0"]')!;
    const cell = row.querySelector<HTMLElement>('[role="gridcell"]')!;
    const header = view.container.querySelector<HTMLElement>('[aria-sort]')!;
    const button = header.querySelector<HTMLElement>('[role="button"]')!;
    const initial = cell.getBoundingClientRect();
    expect(row.getAnimations()).toHaveLength(0);
    await fireEvent.click(button);
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(row.getAttribute('data-row-index')).toBe('2');
    expect(cell.getBoundingClientRect().top).toBe(initial.top + 72);
    expect(cell.getBoundingClientRect().left).toBe(initial.left);
    expect(row.getAnimations()).toHaveLength(0);
    expect(header.getAnimations({ subtree: true })).toHaveLength(0);
    await fireEvent.click(button);
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(cell.getBoundingClientRect().top).toBe(initial.top);
    expect(row.getAnimations()).toHaveLength(0);
    await fireEvent.click(button);
    expect(header.getAttribute('aria-sort')).toBe('none');
    expect(header.getAnimations({ subtree: true })).toHaveLength(0);
    await view.unmount();
});
