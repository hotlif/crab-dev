import { bind, useCell, useLayoutEffect, useRef, type Key, type Ref } from '@crab-dev/aot-dom';
import { readSource, type Source } from './source.js';
import { useMediaQuery } from './useMediaQuery.js';

export interface AnimatedRow<T> {
    key: Key;
    item: T;
    size: number;
    exiting: boolean;
}

export interface AnimatedRowsOptions<T> {
    keyFor: (item: T) => Key;
    sizeFor: (item: T, index: number) => number;
    /** Only changes to this value start an expansion. Sorting/data refreshes stay immediate. */
    trigger: string;
    rootRef: Ref<HTMLElement | null>;
    /** A CSS custom property resolving to a duration and bounded easing curve. */
    motionProperty: `--${string}`;
    enabled?: boolean;
    canAnimate?: (item: T) => boolean;
}

function timing(value: string): { duration: number; progress: (time: number) => number } {
    const match = value.trim().match(/^([\d.]+)(ms|s)\s+(.+)$/);
    const duration = match ? Number(match[1]) * (match[2] === 's' ? 1000 : 1) : 0;
    const named: Record<string, number[]> = {
        linear: [0, 0, 1, 1], ease: [.25, .1, .25, 1],
        'ease-in': [.42, 0, 1, 1], 'ease-out': [0, 0, .58, 1], 'ease-in-out': [.42, 0, .58, 1],
    };
    const easing = match?.[3] ?? '';
    const points = named[easing] ?? easing.match(/^cubic-bezier\(([^)]+)\)$/)?.[1].split(',').map(Number);
    if (!points || points.length !== 4 || points.some(n => !Number.isFinite(n)) || !(duration > 0)) {
        return { duration: 0, progress: t => t };
    }
    const [x1, y1, x2, y2] = points;
    const cubic = (t: number, p1: number, p2: number) => 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3;
    return { duration, progress: time => {
        let low = 0;
        let high = 1;
        for (let i = 0; i < 20; i++) {
            const mid = (low + high) / 2;
            if (cubic(mid, x1, x2) < time) low = mid;
            else high = mid;
        }
        // Virtual row sizes must never become negative or overshoot their target.
        return Math.max(0, Math.min(1, cubic((low + high) / 2, y1, y2)));
    } };
}

/**
 * Retain closing rows while interpolating the very same sizes supplied to a virtual grid.
 * Bounded to small lists (100 rows / 40 changed rows); no animation on initial mount,
 * ordinary virtual scrolling, sorting, data refresh, or reduced motion.
 * A settled projection does not schedule a follow-up render. Read the CSS timing
 * only when a trigger can actually change one or more eligible row sizes.
 */
export function useAnimatedRows<T>(
    items: Source<readonly T[]>, options: AnimatedRowsOptions<T>,
): () => AnimatedRow<T>[] {
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const readTargets = () => readSource(items).map((item, index) => ({
        key: options.keyFor(item), item, size: options.sizeFor(item, index), exiting: false,
    }));
    const signature = () => JSON.stringify(readTargets().map(row => [typeof row.key, String(row.key), row.size]));
    const current = useRef<AnimatedRow<T>[]>(options.enabled === false ? [] : readTargets());
    const [rows, setRows] = useCell(current.current);
    const previousTrigger = useRef<string | undefined>(options.trigger);
    const frame = useRef<number | null>(null);
    const eligible = (item: T) => options.canAnimate?.(item) ?? true;

    useLayoutEffect(() => {
        const { trigger, rootRef, motionProperty, enabled = true } = options;
        let cancelled = false;
        if (frame.current !== null) cancelAnimationFrame(frame.current);
        frame.current = null;
        if (!enabled) {
            previousTrigger.current = undefined;
            if (current.current.length) {
                current.current = [];
                setRows(current.current);
            }
            return;
        }
        const next = readTargets();
        const before = current.current;
        const changedTrigger = previousTrigger.current !== undefined && previousTrigger.current !== trigger;
        previousTrigger.current = trigger;
        const commit = (value: AnimatedRow<T>[]) => {
            current.current = value;
            setRows(value);
        };
        // The initial projection is already visible. Reading a transition and
        // publishing an identical array here would force another subtree commit.
        if (!changedTrigger || reducedMotion() || next.length > 100 || before.length > 100) {
            const settled = before.length === next.length && before.every((row, index) =>
                !row.exiting && row.key === next[index].key && Object.is(row.size, next[index].size));
            if (!settled) commit(next);
            return;
        }
        const nextByKey = new Map(next.map(row => [row.key, row]));
        const beforeByKey = new Map(before.map(row => [row.key, row]));
        const changedCount = next.filter(row => !beforeByKey.has(row.key)).length
            + before.filter(row => !nextByKey.has(row.key)).length;
        if (changedCount > 40) {
            commit(next);
            return;
        }

        // Closing entries keep their original position before the next surviving row.
        const closingBefore = new Map<Key, AnimatedRow<T>[]>();
        let pending: AnimatedRow<T>[] = [];
        for (const row of before) {
            if (!nextByKey.has(row.key) && eligible(row.item)) pending.push({ ...row, exiting: true });
            else if (nextByKey.has(row.key) && pending.length) {
                closingBefore.set(row.key, pending);
                pending = [];
            }
        }
        const merged = next.flatMap(row => [...(closingBefore.get(row.key) ?? []), row]).concat(pending);
        const paths = merged.map(row => ({
            row,
            from: eligible(row.item) ? beforeByKey.get(row.key)?.size ?? 0 : row.size,
            to: row.exiting ? 0 : row.size,
        }));
        if (!paths.some(path => path.from !== path.to)) {
            commit(next);
            return;
        }
        const root = rootRef.current;
        const motion = timing(root ? getComputedStyle(root).getPropertyValue(motionProperty) : '');
        if (motion.duration === 0) {
            commit(next);
            return;
        }
        commit(paths.map(path => ({ ...path.row, size: path.from })));
        const start = performance.now();
        const tick = (now: number) => {
            if (cancelled) return;
            const time = Math.max(0, Math.min(1, (now - start) / motion.duration));
            if (time >= 1) {
                frame.current = null;
                commit(next);
                return;
            }
            const progress = motion.progress(time);
            commit(paths.map(path => ({ ...path.row, size: path.from + (path.to - path.from) * progress })));
            frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
        return () => {
            cancelled = true;
            if (frame.current !== null) cancelAnimationFrame(frame.current);
            frame.current = null;
        };
    }, () => options.enabled === false ? [false] : [signature(), options.trigger, options.enabled, reducedMotion(), options.rootRef, options.motionProperty]);

    // The layout effect already checks size and key changes. Repeated reads
    // of the same active projection must not rescan every row.
    return bind(() => {
        const targets = readTargets();
        // Re-enabling after a disabled commit must not publish an intermediate empty row list.
        if (reducedMotion() || options.enabled === false || !rows().length) return targets;
        const latest = new Map(targets.map(row => [row.key, row.item]));
        return rows().map(row => ({ ...row, item: latest.get(row.key) ?? row.item, exiting: !latest.has(row.key) }));
    }, () => [rows(), readSource(items), reducedMotion(), options.enabled, options.trigger, options.sizeFor, options.keyFor]);
}
