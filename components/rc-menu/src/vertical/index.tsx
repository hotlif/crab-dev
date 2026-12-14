import { bind, useLayoutEffect, useCell } from '@crab-dev/aot-dom';
import { useMediaQuery } from '@crab-dev/rc-hooks';

import { type MenuProps } from "../menu.js";
import VerticalNormalMenu from "./normal.js";
import VerticalCollapsedMenu from "./collapsed.js";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface VerticalMenuProps extends Omit<MenuProps, "mode"> {}

function VerticalMenu(props: VerticalMenuProps) {
    const [showCollapsed, setShowCollapsed] = useCell(Boolean(props.inlineCollapsed));
    const [element, setElement] = useCell<HTMLUListElement | null>(null);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

    useLayoutEffect(() => {
        if (!props.inlineCollapsed) {
            setShowCollapsed(false);
            return;
        }
        // The menu's host owns width/padding timing. Follow its actual finite
        // transitions, including custom tokens and reversals, rather than
        // guessing a delay that outlives reduced motion or shorter themes.
        let cancelled = false;
        const settled = new Set<Promise<Animation>>();
        const observe = () => {
            if (cancelled) return;
            const pending: Promise<Animation>[] = [];
            for (let node: HTMLElement | null = element(); node && !reducedMotion(); node = node.parentElement) {
                for (const animation of node.getAnimations?.() ?? []) {
                    if ('transitionProperty' in animation
                        && /^(width|inline-size|padding(?:-.+)?|grid-template-columns)$/.test(String(animation.transitionProperty))
                        && animation.playState !== 'finished' && animation.playState !== 'idle'
                        && animation.effect?.getTiming().iterations !== Infinity
                        && !settled.has(animation.finished)) pending.push(animation.finished);
                }
            }
            if (!pending.length) { setShowCollapsed(true); return; }
            void Promise.allSettled(pending).then(() => {
                for (const finished of pending) settled.add(finished);
                observe();
            });
        };
        observe();
        return () => { cancelled = true; };
    }, () => [props.inlineCollapsed, element(), reducedMotion()]);

    return <>{bind(() => showCollapsed()
        ? <VerticalCollapsedMenu {...props} />
        : <VerticalNormalMenu {...props} motionRef={setElement} />, () => [showCollapsed()])}</>;
}

export default VerticalMenu;
