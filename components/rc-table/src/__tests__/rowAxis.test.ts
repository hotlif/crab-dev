import { expect, it } from '@crab-dev/wake/test';
import { rowAxis } from '../hooks/useColumnLayout.js';

it('keeps uniform heights compact and evaluates variable heights only once per row', () => {
    const rows = Array.from({ length: 10000 }, (_, id) => ({ id, dataRef: {} }));
    expect(rowAxis(rows, 40, 44)).toEqual({ count: 10000, itemSize: 40 });
    let reads = 0;
    const sizes = rowAxis(rows, 40, 44, (_, i) => { reads++; return i === 9999 ? 72 : 40; });
    expect(reads).toBe(10000);
    expect(Array.isArray(sizes) && sizes[9999]).toBe(72);
});
