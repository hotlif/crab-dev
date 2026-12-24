import { expect, it } from '@crab-dev/wake/test';
import { motionAxis } from '../motionAxis.js';

it('compresses settled rows and preserves fractional motion sizes', () => {
    expect(motionAxis([{ size: 32 }, { size: 32 }])).toEqual({ count: 2, itemSize: 32 });
    expect(motionAxis([{ size: 32 }, { size: 12.5 }])).toEqual([32, 12.5]);
});
