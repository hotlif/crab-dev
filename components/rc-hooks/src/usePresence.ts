import { useCell, useEvent, useLayoutEffect } from "@crab-dev/aot-dom";
import { readSource, type Source } from "./source.js";

/** Keep content mounted until its own CSS transitions/animations have settled. */
export function usePresence<T extends HTMLElement>(open: Source<boolean>, onExitComplete?: () => void): {
    present: boolean;
    ref: (element: T | null) => void;
    state: "open" | "closed";
} {
    const [present, setPresent] = useCell(readSource(open));
    const [element, setElement] = useCell<T | null>(null);
    const complete = useEvent(() => {
        setPresent(false);
        onExitComplete?.();
    });

    useLayoutEffect(() => {
        if (readSource(open)) {
            setPresent(true);
            return;
        }
        if (!present()) return;

        let cancelled = false;
        const node = element();
        let observer: MutationObserver | undefined;
        // A theme/token change can replace an exiting CSS transition. Re-read
        // after settlement (including cancellation) instead of removing the
        // element while its replacement is still running. A restarted Animation
        // gets a new finished promise, even when the instance itself is reused.
        const settled = new Set<Promise<Animation>>();
        const watching = new Set<Promise<Animation>>();
        const observe = () => {
            if (cancelled) return;
            // getAnimations flushes pending styles. Observe only this element:
            // descendant spinners/countdowns must never delay removal.
            const pending = (node?.getAnimations?.() ?? [])
                .filter(animation => animation.playState !== "finished"
                    && animation.playState !== "idle"
                    && animation.effect?.getTiming().iterations !== Infinity)
                .map(animation => animation.finished)
                .filter(finished => !settled.has(finished));
            if (pending.length === 0) {
                cancelled = true;
                observer?.disconnect();
                complete();
                return;
            }
            const added = pending.filter(finished => !watching.has(finished));
            if (!added.length) return;
            for (const finished of added) watching.add(finished);
            void Promise.allSettled(added).then(() => {
                for (const finished of added) settled.add(finished);
                observe();
            });
        };
        observe();
        // Style changes can remove motion before Animation.finished settles,
        // without changing the open signal that drives this effect.
        if (!cancelled && node) {
            observer = new MutationObserver(observe);
            observer.observe(node, { attributes: true, attributeFilter: ["style", "class"] });
        }
        // Reopening or unmounting invalidates an in-flight exit, including a
        // rejected finished promise when reduced motion cancels a transition.
        return () => { cancelled = true; observer?.disconnect(); };
    });

    return {
        get present() { return readSource(open) || present(); },
        ref: setElement,
        get state() { return readSource(open) ? "open" as const : "closed" as const; },
    };
}
