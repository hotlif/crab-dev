// Sample only cache misses in a single region. On a hit we only count the read.
export class AdaptiveScheduler {
    hits = 0;
    private region = -1;
    private since = 0;
    private previous = -1;
    private step = 0;
    private repeats = 0;
    private misses = 0;
    private jumps = 0;
    private work = 0;
    private costly = 0;
    private cooldown = 0;
    private roundTrip = 0;

    constructor(private readonly monitor: {
        now?(): number;
        frameInterval?(): number;
    }) {}

    now() {
        return this.monitor.now?.() ?? performance.now();
    }

    get predictedStep() {
        return this.repeats >= 3 ? this.step : 0;
    }

    shouldPrefetch(block: number, region: number, length: number, started: number) {
        const now = this.now();
        if (now < this.cooldown) return false;
        if (region !== this.region || now - this.since > 500) {
            this.region = region;
            this.since = started;
            this.previous = block;
            this.hits = this.misses = this.jumps = this.work = this.costly = 0;
        }
        this.misses++;
        const elapsed = Math.min(4, now - started);
        this.work += elapsed;
        if (elapsed >= 0.1) this.costly++;
        const delta = block - this.previous;
        if (Math.abs(delta) > 1) this.jumps++;
        this.repeats = delta && delta === this.step ? this.repeats + 1 : 1;
        this.step = delta;
        this.previous = block;

        // A single GC pause or a busy frame is insufficient evidence.
        if (this.jumps < 8 || this.costly < 4 || this.hits > this.misses * 8) return false;
        const duration = Math.max(1, now - this.since);
        const predicted = Math.min(length - this.misses, this.jumps * 2, 120 * this.jumps / duration);
        const saved = predicted * this.work / this.misses;
        const frame = this.monitor.frameInterval?.() ?? 0;
        // Cold start prior, then measured turnaround including transfer and queueing.
        const budget = this.roundTrip || 16;
        const margin = frame > 22 ? 1.1 : 1.4;
        return saved > budget * margin;
    }

    completed(started: number) {
        const now = this.now();
        const elapsed = Math.max(1, now - started);
        this.roundTrip = this.roundTrip ? 0.7 * this.roundTrip + 0.3 * elapsed : elapsed;
        this.cooldown = now + Math.max(500, 4 * elapsed);
        this.region = -1;
    }
}
