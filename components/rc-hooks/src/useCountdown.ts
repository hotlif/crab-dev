import { useCell, useEffect, useEvent, useRef } from "@crab-dev/aot-dom";
import { readSource, type Source } from "./source.js";

/** A pausable one-shot deadline; does not schedule animation frames. */
export function useCountdown(duration: Source<number>, paused: Source<boolean>, onFinish?: () => void, resetKey?: unknown): () => number {
    // Mutable instance state: elapsed time survives pauses without rendering.
    const remaining = useRef(readSource(duration));
    const previous = useRef({ duration: remaining.current, resetKey: readSource(resetKey) });
    const [snapshot, setSnapshot] = useCell(remaining.current);
    const enabled = Boolean(onFinish);
    const finish = useEvent(() => onFinish?.());

    useEffect(() => {
        const ms = readSource(duration);
        const key = readSource(resetKey);
        if (previous.current.duration !== ms || !Object.is(previous.current.resetKey, key)) {
            remaining.current = ms;
            previous.current = { duration: ms, resetKey: key };
        }
        setSnapshot(remaining.current);
        if (ms <= 0 || readSource(paused) || !enabled) return;
        const startedAt = Date.now();
        const timer = setTimeout(() => finish(), Math.max(0, remaining.current));
        return () => {
            clearTimeout(timer);
            remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
        };
        // Callback identity must not restart a deadline on unrelated renders.
    });
    return snapshot;
}
