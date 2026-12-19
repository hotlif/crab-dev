import { useCell, useEffect, useRef } from "@crab-dev/aot-dom";
import { readSource, type Source } from "./source.js";

/** A pausable one-shot deadline; does not schedule animation frames. */
export function useCountdown(duration: Source<number>, paused: Source<boolean>, onFinish?: () => void, resetKey?: unknown): () => number {
    // Mutable instance state: elapsed time survives pauses without rendering.
    const remaining = useRef(readSource(duration));
    const deadline = useRef({ duration: remaining.current, resetKey: readSource(resetKey), finished: false });
    const [snapshot, setSnapshot] = useCell(remaining.current);
    const enabled = Boolean(onFinish);
    const finish = () => onFinish?.();

    useEffect(() => {
        const ms = readSource(duration);
        const key = readSource(resetKey);
        if (deadline.current.duration !== ms || !Object.is(deadline.current.resetKey, key)) {
            remaining.current = ms;
            deadline.current = { duration: ms, resetKey: key, finished: false };
        }
        setSnapshot(remaining.current);
        if (ms <= 0 || deadline.current.finished || readSource(paused) || !enabled) return;
        const startedAt = Date.now();
        const timer = setTimeout(() => {
            // The callback can synchronously pause or start a new deadline.
            deadline.current.finished = true;
            remaining.current = 0;
            setSnapshot(0);
            finish();
        }, Math.max(0, remaining.current));
        return () => {
            clearTimeout(timer);
            remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
        };
        // Callback identity must not restart a deadline on unrelated renders.
    });
    return snapshot;
}
