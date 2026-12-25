import { BLOCK, REGION, type Prefetch } from './axisIndex.js';

// No DOM, closures or application data cross the thread boundary.
const source = `
onmessage = ({data}) => {
    const { values, base } = data;
    let sum = base;
    for (let i = 0; i < values.length; i++) {
        const value = values[i];
        if (Number.isFinite(value) && value > 0) sum += value;
        values[i] = sum;
    }
    postMessage(values, [values.buffer]);
};`;

export function createPrefetch(now = () => performance.now()): Prefetch {
    let worker: Worker | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let disabled = false;
    let frame: number | undefined;
    let lastSample = -Infinity;
    let interval = 0;
    function cancel() {
        if (frame !== undefined) cancelAnimationFrame(frame);
        frame = undefined;
        interval = 0;
        lastSample = -Infinity;
        clearTimeout(timer);
        worker?.terminate();
        worker = undefined;
    }
    function disable() {
        disabled = true;
        cancel();
    }
    return {
        cancel,
        frameInterval() {
            // No continuous animation loop. Sample at most once per burst.
            const now = performance.now();
            if (frame === undefined && now - lastSample > 500 && typeof requestAnimationFrame === 'function') {
                lastSample = now;
                interval = 0;
                frame = requestAnimationFrame(first => {
                    frame = requestAnimationFrame(second => {
                        interval = second - first;
                        frame = undefined;
                    });
                });
            }
            return now - lastSample < 1000 ? interval : 0;
        },
        request(sizes, start, base, done, count = REGION) {
            if (disabled || typeof globalThis.Worker !== 'function') return;
            clearTimeout(timer);
            // Reading size getters can itself be expensive. Yield between blocks
            // and keep a single cancellable timer until the transfer is ready.
            const values = new Float64Array(Math.min(count, REGION, sizes.length - start));
            let offset = 0;
            function stage() {
                let url: string | undefined;
                try {
                    const deadline = now() + 2;
                    while (offset < values.length) {
                        const end = Math.min(values.length, offset + BLOCK);
                        for (; offset < end; offset++) values[offset] = sizes[start + offset];
                        if (offset < values.length && now() >= deadline) {
                            timer = setTimeout(stage, 0);
                            return;
                        }
                    }
                    if (!worker) {
                        url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
                        worker = new globalThis.Worker(url);
                    }
                    const active = worker;
                    active.onerror = event => {
                        if (worker !== active) return;
                        event.preventDefault();
                        disable();
                    };
                    active.onmessage = event => {
                        if (worker !== active) return;
                        active.onmessage = null;
                        timer = setTimeout(cancel, 2000);
                        done(event.data);
                    };
                    active.postMessage({ values, base }, [values.buffer]);
                } catch {
                    // CSP or a missing transferable implementation: block reads remain synchronous.
                    disable();
                } finally {
                    if (url) URL.revokeObjectURL(url);
                }
            }
            timer = setTimeout(stage, 0);
        },
    };
}
