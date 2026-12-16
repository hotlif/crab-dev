import { useLayoutEffect, useRef, useState } from '@crab-dev/aot-dom';

type Frame = { opacity: string; scale: string; marginInlineStart: string };

function readFrame(element: HTMLElement): Frame {
    const { opacity, scale, marginInlineStart } = getComputedStyle(element);
    return { opacity, scale, marginInlineStart };
}

// Reserve only the outgoing tail, never the entire hidden collection.
export function useGroupMotion(visible: () => number, total: () => number) {
    const root = useRef<HTMLDivElement>(null);
    const previous = useRef({ count: visible(), length: total() });
    const [retained, setRetained] = useState({ count: visible(), counter: visible() });
    const count = () => Math.max(visible(), Math.min(total(), retained.count));
    const counter = () => visible() < total() ? visible() : Math.min(retained.counter, total());
    const running = new Map<HTMLElement, Animation[]>();

    function cancel() {
        for (const pair of running.values()) {
            for (const animation of pair) animation.cancel();
        }
        running.clear();
    }

    useLayoutEffect(() => () => cancel(), []);
    useLayoutEffect(() => {
        const group = root.current;
        const before = previous.current;
        const next = visible();
        const length = total();
        previous.current = { count: next, length };
        if (before.count === next && before.length === length) return;

        const finish = () => {
            cancel();
            setRetained({ count: next, counter: next });
        };
        if (!group?.animate || before.length !== length || !group.offsetWidth ||
            group.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finish();
            return;
        }

        const limit = count();
        const badgeAt = counter();
        if (limit !== retained.count || badgeAt !== retained.counter) {
            setRetained({ count: limit, counter: badgeAt });
        }

        // Read interrupted values before cancelling, then measure natural spacing
        // in one batch. Logical margins keep neighboring content in flow in RTL too.
        const interrupted = new Map<HTMLElement, Frame>();
        for (const element of running.keys()) interrupted.set(element, readFrame(element));
        cancel();
        const elements = Array.from(group.children) as HTMLElement[];
        const indicator = elements[badgeAt - 1]?.querySelector<HTMLElement>(':scope > [data-avatar-counter] > [role="status"]');
        if (indicator) elements.push(indicator);
        const first = Math.min(before.count, next);
        const stagger = Math.min(35, 100 / Math.max(1, limit - first - 1));
        const plans = elements.flatMap((element, index) => {
            const summary = index === limit;
            if (!summary && index < first && !interrupted.has(element)) return [];
            if (summary && next < length && before.count < length && !interrupted.has(element)) return [];
            const entering = summary ? next < length : index < next;
            const order = summary ? 0 : entering ? index - first : limit - index - 1;
            const open = readFrame(element);
            const closed = { opacity: '0', scale: '.75', marginInlineStart: `-${element.offsetWidth}px` };
            const start = interrupted.get(element) ?? (entering ? closed : open);
            return [{ element, start, end: entering ? open : closed, delay: Math.max(0, order) * stagger }];
        });
        // The counter and members exchange space on one timeline. Staggering
        // their widths would briefly pull the next group in the wrong direction.
        const timing = { duration: 240, easing: 'cubic-bezier(.22,.75,.25,1)', fill: 'both' } as const;
        const duration = timing.duration + Math.max(0, ...plans.map(plan => plan.delay));
        for (const { element, start, end, delay } of plans) {
            const { marginInlineStart: from, ...initial } = start;
            const { marginInlineStart: to, ...final } = end;
            running.set(element, [
                element.animate({ marginInlineStart: [from, to] }, { ...timing, duration }),
                element.animate([initial, final], { ...timing, delay }),
            ]);
        }
        if (!running.size) return finish();
        const animations = Array.from(running.values()).flat();
        const last = animations[0];
        // A cancelled or superseded run must never remove the new run's nodes.
        const settle = () => {
            if (running.values().next().value?.[0] === last) finish();
        };
        void Promise.all(animations.map(animation => animation.finished)).then(settle, settle);
    }, () => [visible(), total()]);

    return { root, count, counter };
}
