import { registerOverlayLayer, resolveOverlayRoot } from '@crab-dev/rc-hooks/internal';
import { bind, createPortal, isMountable, mergeRefs, useCell, useEffect, useId, useLayoutEffect } from '@crab-dev/aot-dom';
import { useControllableOpen, usePresence } from '@crab-dev/rc-hooks';
import { ConfigBoundary } from '@crab-dev/rc-config-provider';
import { css, cx } from '@crab-dev/css';
import { computePosition, autoUpdate, offset, flip, shift, arrow as arrowMiddleware } from '@floating-ui/dom';
import token from './token.js';
import type { TooltipProps, TooltipOpenChangeDetails } from './types.js';

// ─── 常量 ────────────────────────────────────────────────────────────────────

const ARROW_SIZE = 8;
const GAP = 4;

const OPPOSITE_SIDE: Record<string, string> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
};

// ─── 样式 ────────────────────────────────────────────────────────────────────

const containerStyle = css`
    position: fixed;
    top: 0;
    left: 0;
    z-index: ${token.root['z-index']};
    pointer-events: auto;
    opacity: 1;
    transition: opacity ${token.motion.interaction.transition};
    &[data-state="closed"] { opacity: 0; pointer-events: none; }
    @starting-style { opacity: 0; }

    @media (prefers-reduced-motion: reduce) { transition: none; }
`;

const tooltipStyle = css`
    position: relative;
    box-sizing: border-box;
    max-width: ${token.root['max-width']};
    padding: ${token.root['padding-block']} ${token.root['padding-inline']};
    background-color: ${token.root['background-color']};
    backdrop-filter: ${token.material['backdrop-filter']};
    -webkit-backdrop-filter: ${token.material['backdrop-filter']};
    background-image: ${token.material['background-image']};
    color: ${token.root.color};
    font-size: ${token.root['font-size']};
    line-height: ${token.root['line-height']};
    border-radius: ${token.root['border-radius']};
    outline: ${token.root['outline-width']} solid ${token.root['border-color']};
    box-shadow: ${token.root['box-shadow']};
    word-wrap: break-word;
    @media (forced-colors: active) {
        background-color: Canvas;
        color: CanvasText;
        outline: ${token.root['outline-width']} solid CanvasText;
        box-shadow: none;
    }
`;

// ─── 箭头样式 ────────────────────────────────────────────────────────────────

const arrowBaseStyle = css`
    position: absolute;
    width: ${ARROW_SIZE}px;
    height: ${ARROW_SIZE}px;
    background: ${token.root['background-color']};
    transform: rotate(45deg);
`;

// ─── 组件 ────────────────────────────────────────────────────────────────────

/**
 * 文字提示气泡，鼠标悬浮或聚焦时展示说明性文字。
 */
function Tooltip(props: TooltipProps) {
    const id = useId();
    const control = useControllableOpen<TooltipOpenChangeDetails>(props);
    const hasTitle = () => props.title != null && props.title !== '';
    const open = () => control[0] && hasTitle();
    const presence = usePresence<HTMLDivElement>(open);
    const [reference, setReference] = useCell<HTMLElement | null>(null);
    const [panel, setPanel] = useCell<HTMLDivElement | null>(null);
    const [arrow, setArrow] = useCell<HTMLDivElement | null>(null);
    const attach = mergeRefs<HTMLDivElement>(setPanel, presence.ref);
    const portal = () => {
        const element = reference();
        return element && resolveOverlayRoot(element);
    };

    // Render functions attach to the trigger directly. A plain JSX child keeps
    // its own ref and events, with a boxless host to observe root replacement.
    const child = props.children;
    const [host, setHost] = useCell<HTMLSpanElement | null>(null);
    const trigger = isMountable(child)
        ? <span style={{ display: 'contents' }} ref={setHost}>{child}</span>
        : child({ ref: setReference });
    useLayoutEffect(() => {
        const wrapper = host();
        if (!wrapper) return;
        const update = () => setReference(wrapper.firstElementChild as HTMLElement | null);
        update();
        const Observer = wrapper.ownerDocument.defaultView?.MutationObserver;
        if (!Observer) return;
        const observer = new Observer(update);
        observer.observe(wrapper, { childList: true });
        return () => observer.disconnect();
    }, () => [host()]);

    // Hover spans both the trigger and its portal. Either input can keep the hint open.
    let hovered = false;
    let focused = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cancel = () => { clearTimeout(timer); timer = undefined; };
    useEffect(() => cancel, []);
    function request(next: boolean, reason: TooltipOpenChangeDetails['reason'], event: Event) {
        cancel();
        if (next === control[0] || (next && !hasTitle())) return;
        control[1](next, { reason, event });
    }
    function contains(target: EventTarget | null) {
        const NodeClass = reference()?.ownerDocument.defaultView?.Node;
        return NodeClass && target instanceof NodeClass && (reference()?.contains(target) || panel()?.contains(target));
    }
    function hover(next: boolean, event: MouseEvent) {
        cancel();
        if (contains(event.relatedTarget)) return;
        hovered = next;
        if ((!next && focused) || next === control[0]) return;
        const delay = next ? props.mouseEnterDelay ?? 100 : props.mouseLeaveDelay ?? 1500;
        if (delay <= 0) request(next, 'hover', event);
        else timer = setTimeout(() => request(next, 'hover', event), delay);
    }
    const enter = (event: MouseEvent) => hover(true, event);
    const leave = (event: MouseEvent) => hover(false, event);
    useLayoutEffect(() => {
        const element = reference();
        if (!element) return;
        const focus = (event: FocusEvent) => {
            focused = true;
            request(true, 'focus', event);
        };
        const blur = (event: FocusEvent) => {
            if (contains(event.relatedTarget)) return;
            focused = false;
            if (!hovered) request(false, 'focus', event);
        };
        element.addEventListener('mouseover', enter);
        element.addEventListener('mouseout', leave);
        element.addEventListener('focusin', focus);
        element.addEventListener('focusout', blur);
        return () => {
            cancel();
            hovered = false;
            focused = false;
            element.removeEventListener('mouseover', enter);
            element.removeEventListener('mouseout', leave);
            element.removeEventListener('focusin', focus);
            element.removeEventListener('focusout', blur);
        };
    }, () => [reference()]);

    useLayoutEffect(() => {
        const element = reference();
        if (!element || !open()) return;
        const descriptions = () => (element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
        const ids = descriptions();
        if (!ids.includes(id)) element.setAttribute('aria-describedby', [...ids, id].join(' '));
        const outside = (event: PointerEvent) => {
            if (!event.composedPath().some(contains)) request(false, 'outside-press', event);
        };
        element.ownerDocument.addEventListener('pointerdown', outside, true);
        return () => {
            element.ownerDocument.removeEventListener('pointerdown', outside, true);
            const remaining = descriptions().filter(value => value !== id);
            if (remaining.length) element.setAttribute('aria-describedby', remaining.join(' '));
            else element.removeAttribute('aria-describedby');
        };
    }, () => [open(), reference()]);

    useLayoutEffect(() => {
        const floating = panel();
        if (!floating || !open()) return;
        const layer = registerOverlayLayer(floating, event => request(false, 'escape', event), reference());
        return () => layer.release({ restoreFocus: false });
    }, () => [open(), panel(), reference()]);

    useLayoutEffect(() => {
        const element = reference();
        const floating = panel();
        if (!element || !floating) return;
        const pointer = arrow();
        let revision = 0;
        const stop = autoUpdate(element, floating, () => {
            const current = ++revision;
            void computePosition(element, floating, {
                placement: props.placement ?? 'top',
                strategy: 'fixed',
                middleware: [
                    offset((pointer ? ARROW_SIZE / 2 : 0) + GAP), flip(), shift({ padding: 8 }),
                    pointer && arrowMiddleware({ element: pointer, padding: 10 }),
                ],
            }).then(({ x, y, placement, middlewareData }) => {
                if (current !== revision || !floating.isConnected) return;
                floating.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
                const coords = middlewareData.arrow;
                if (!pointer || !coords) return;
                const side = placement.split('-')[0]!;
                Object.assign(pointer.style, {
                    left: coords.x != null ? coords.x + 'px' : '',
                    top: coords.y != null ? coords.y + 'px' : '',
                    right: '', bottom: '',
                    [OPPOSITE_SIDE[side]!]: (1 - ARROW_SIZE / 2) + 'px',
                });
            });
        });
        return () => { ++revision; stop(); };
    }, () => [reference(), panel(), props.placement, arrow()]);

    return <>
        {trigger}
        {bind(() => {
            const target = portal();
            if (!target || !presence.present) return null;
            return createPortal(
                <ConfigBoundary ref={attach} id={id} role="tooltip" className={containerStyle}
                    data-state={bind(() => presence.state)} aria-hidden={bind(() => !open() || undefined)}
                    onMouseOver={enter} onMouseOut={leave}
                >
                    <div className={bind(() => cx(tooltipStyle, props.className))}>
                        {props.title}
                        {bind(() => props.arrow && <div ref={setArrow} className={arrowBaseStyle} />, () => [props.arrow])}
                    </div>
                </ConfigBoundary>, target,
            );
        }, () => [portal(), presence.present])}
    </>;
}

export default Tooltip;
