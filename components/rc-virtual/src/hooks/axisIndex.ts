import { AdaptiveScheduler } from './adaptive.js';

// Small axes use one dense array. Large axes store one absolute end per block.
// Absolute coordinates retain the original addition order for fractional sizes.
export const BLOCK = 512;
const LARGE = BLOCK * 32;
export const REGION = 65536;
const empty = new Float64Array(0);

export interface AxisIndex {
    count: number;
    cumulativeEnds: Float64Array;
    totalSize: number;
    uniformSize: number | null;
    stride: number;
    blocks?: Blocks;
}

export interface Prefetch {
    now?(): number;
    frameInterval?(): number;
    request(sizes: number[], start: number, base: number, done: (ends: Float64Array) => void, count?: number): void;
    cancel(): void;
}

function normalize(value: number) {
    return Number.isFinite(value) && value > 0 ? value : 0;
}

function uniform(count: number, size: number): AxisIndex {
    return { count, cumulativeEnds: empty, totalSize: count * size, uniformSize: size, stride: size };
}

class Blocks {
    readonly cache = new Map<number, Float64Array>();
    private capacity = 16;
    private jumps = 0;
    private previousBlock = -1;
    private readonly scheduler?: AdaptiveScheduler;
    private ready?: { start: number; blocks: Float64Array[] };
    private pending = false;

    constructor(readonly sizes: number[], readonly directory: Float64Array,
        readonly integer: boolean, private readonly prefetch?: Prefetch) {
        if (prefetch) this.scheduler = new AdaptiveScheduler(prefetch);
    }

    read(block: number) {
        const start = block * BLOCK;
        const ready = this.ready;
        const warmed = ready?.blocks[block - ready.start];
        const cached = warmed ?? this.cache.get(block);
        const scheduler = this.scheduler;
        if (cached) {
            if (scheduler) scheduler.hits++;
            return cached;
        }
        const started = this.pending ? 0 : scheduler?.now() ?? 0;
        const ends = new Float64Array(Math.min(BLOCK, this.sizes.length - start));
        let sum = this.directory[block - 1] ?? 0;
        for (let i = 0; i < ends.length; i++) {
            sum += normalize(this.sizes[start + i]);
            ends[i] = sum;
        }
        // Frequent random access can thrash the small scrolling cache.
        // Grow lazily, capped at 8 MiB of local coordinates per axis.
        if (this.capacity === 16) {
            this.jumps = Math.abs(block - this.previousBlock) > 1 ? this.jumps + 1 : 0;
            this.previousBlock = block;
            if (this.jumps >= 32) this.capacity = 2048;
        }
        if (this.cache.size >= this.capacity) this.cache.delete(this.cache.keys().next().value!);
        this.cache.set(block, ends);
        if (scheduler && !this.pending) {
            const region = Math.floor(start / REGION) * REGION;
            const length = Math.ceil(Math.min(REGION, this.sizes.length - region) / BLOCK);
            if (scheduler.shouldPrefetch(block, region, length, started)) this.warm(block, region, scheduler);
        }
        return ends;
    }

    private warm(block: number, region: number, scheduler: AdaptiveScheduler) {
        // Predict a bounded run of future blocks. Mixed seeks keep the regional fallback.
        const step = scheduler.predictedStep;
        let start = region;
        let end = Math.min(region + REGION, this.sizes.length);
        if (step) {
            const span = Math.min(32, Math.abs(step) * 8) * BLOCK;
            if (step > 0) {
                start = (block + step) * BLOCK;
                end = Math.min(this.sizes.length, start + span);
            } else {
                end = (block + step + 1) * BLOCK;
                start = Math.max(0, end - span);
            }
            if (start >= end) return;
        }
        this.pending = true;
        const started = scheduler.now();
        this.prefetch!.request(this.sizes, start, this.directory[start / BLOCK - 1] ?? 0, ends => {
            const blocks = Array.from({ length: Math.ceil(ends.length / BLOCK) }, (_, i) =>
                ends.subarray(i * BLOCK, (i + 1) * BLOCK));
            this.ready = { start: start / BLOCK, blocks };
            scheduler.completed(started);
            this.pending = false;
        }, end - start);
    }
}

export function indexSizes(sizes: number[], previous?: AxisIndex, prefetch?: Prefetch): AxisIndex {
    const count = sizes.length;
    const first = normalize(sizes[0]);
    if (count < LARGE) {
        const cumulativeEnds = new Float64Array(count);
        let totalSize = 0;
        let equal = count > 0;
        for (let i = 0; i < count; i++) {
            const size = normalize(sizes[i]);
            if (size !== first) equal = false;
            totalSize += size;
            cumulativeEnds[i] = totalSize;
        }
        return equal ? uniform(count, first) : { count, cumulativeEnds, totalSize, uniformSize: null, stride: 0 };
    }
    const old = previous?.blocks;
    const reuse = old?.integer && old.sizes.length === count ? old : undefined;
    const ends = new Float64Array(Math.ceil(count / BLOCK));
    let sum = 0;
    let integer = true;
    let same = count > 0;
    const retained = new Map<number, Float64Array>();
    for (let b = 0, start = 0; start < count; b++, start += BLOCK) {
        const end = Math.min(start + BLOCK, count);
        if (reuse && integer) {
            let i = start;
            while (i < end && sizes[i] === reuse.sizes[i]) i++;
            if (i === end) {
                const base = reuse.directory[b - 1] ?? 0;
                const cached = reuse.cache.get(b);
                if (cached && sum === base && retained.size < 16) retained.set(b, cached);
                sum += reuse.directory[b] - base;
                ends[b] = sum;
                integer = Number.isSafeInteger(sum);
                // The previous layout was nonuniform. A reused block may
                // still contain mixed heights, so keep the block index.
                same = false;
                continue;
            }
        }
        for (let i = start; i < end; i++) {
            const size = normalize(sizes[i]);
            if (size !== first) same = false;
            sum += size;
            if (integer && !Number.isSafeInteger(sum)) integer = false;
        }
        ends[b] = sum;
    }
    if (same) return uniform(count, first);
    const blocks = new Blocks(sizes, ends, integer, prefetch);
    for (const [key, value] of retained) blocks.cache.set(key, value);
    return { count, cumulativeEnds: ends, totalSize: sum, uniformSize: null, stride: 0, blocks };
}

function bound(ends: Float64Array, target: number, upper: boolean) {
    let lo = 0;
    let hi = ends.length;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (upper ? ends[mid] > target : ends[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

export function findEnd(axis: AxisIndex, offset: number, upper: boolean) {
    const at = bound(axis.cumulativeEnds, offset, upper);
    if (!axis.blocks) return at;
    if (at === axis.cumulativeEnds.length) return axis.count;
    return at * BLOCK + bound(axis.blocks.read(at), offset, upper);
}

export function endAt(axis: AxisIndex, index: number) {
    if (index >= axis.count) return axis.totalSize;
    return axis.blocks ? axis.blocks.read(Math.floor(index / BLOCK))[index % BLOCK] : axis.cumulativeEnds[index];
}
