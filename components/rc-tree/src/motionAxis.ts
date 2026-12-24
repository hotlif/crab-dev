import type { VirtualAxis } from '@crab-dev/rc-virtual';

// Keep the steady state compact. During animation each row can have a distinct size.
export function motionAxis(rows: readonly { size: number }[]): VirtualAxis {
    const first = rows[0]?.size ?? 0;
    for (let i = 1; i < rows.length; i++) {
        if (rows[i].size !== first) return rows.map(row => row.size);
    }
    return { count: rows.length, itemSize: first };
}
