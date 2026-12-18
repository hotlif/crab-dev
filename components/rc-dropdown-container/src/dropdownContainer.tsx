import { registerOverlayLayer, resolveOverlayRoot } from '@crab-dev/rc-hooks/internal';
import { ConfigBoundary, useConfig, type ConfigSize } from '@crab-dev/rc-config-provider';
import {
    bind, createPortal, mergeProps, mergeRefs, useCell, useLayoutEffect,
    type Child, type HTMLAttributes, type DOMEvent,
} from '@crab-dev/aot-dom';
import { css, cx } from '@crab-dev/css';
import {
    computePosition, autoUpdate, offset, flip, shift, size, detectOverflow,
    type Middleware,
} from '@floating-ui/dom';
import { useControllableOpen, type ControlledOpenProps, usePresence } from '@crab-dev/rc-hooks';
import type { DropdownAction } from './reducer.js';
import { DropdownContext } from './context.js';
import { BranchContext, useBranch } from './branch.js';
import { DropdownPositionReference } from './position-reference.js';
import token from './token.js';

export interface DropdownOpenChangeDetails {
    reason: 'trigger' | 'escape' | 'outside-press' | 'focus-out';
    event?: Event;
}

interface DropdownContainerBaseProps extends HTMLAttributes<HTMLElement> {
    /** 浮层尺寸档；省略时继承最近的 ConfigProvider。 */
    size?: ConfigSize;
    /** 非模态交互移出整个触发器／浮层分支时关闭；默认由消费组件管理。 */
    closeOnFocusOut?: boolean;
    /**
     * 下拉组件内容
     */
    overlay: Child;

    /**
     * 浮层弹出面板的自定义类名
     */
    overlayClassName?: string;

    /**
     * 浮动面板的属性信息
     */
    floatingContainerProps?: HTMLAttributes<HTMLDivElement>;
}

export type DropdownContainerProps = DropdownContainerBaseProps & ControlledOpenProps<DropdownOpenChangeDetails>;

const containerStyle = css`
    position: relative;
    /* Keep the description in layout and in the accessibility tree while covered.
       Select wraps its control in a row. LineEdit places it beside the message. */
    & [data-dropdown-below] + [data-field-support],
    & :has(> [data-dropdown-below]) + [data-field-support] {
        opacity: 0;
        pointer-events: none;
    }
`;

const floatingContainerStyle = css`
    position: fixed;
    left: 0;
    top: 0;
    backdrop-filter: ${token.material['backdrop-filter']};
    -webkit-backdrop-filter: ${token.material['backdrop-filter']};
    @media (forced-colors: active) { border-color: CanvasText; box-shadow: none; }
    z-index: ${token.root['z-index']};
    margin: 0;
    border: 1px solid ${token.root['border-color']};
    box-sizing: border-box;
    max-width: ${token.root['max-width']};
    box-shadow: ${token.root['box-shadow']};
    border-radius: ${token.root['border-radius']};
    overflow-y: auto;
    overscroll-behavior: contain;
    opacity: 1;
    translate: 0 0;
    --crab-dropdown-enter-x: 0px;
    --crab-dropdown-enter-y: ${token.motion.offset.translate};
    &[data-placement^="top"] { --crab-dropdown-enter-y: calc(-1 * ${token.motion.offset.translate}); }
    &[data-placement^="left"] {
        --crab-dropdown-enter-x: calc(-1 * ${token.motion.offset.translate});
        --crab-dropdown-enter-y: 0px;
    }
    &[data-placement^="right"] {
        --crab-dropdown-enter-x: ${token.motion.offset.translate};
        --crab-dropdown-enter-y: 0px;
    }
    transition: opacity ${token.motion.interaction.transition}, translate ${token.motion.spatial.transition};
    @starting-style { opacity: 0; translate: var(--crab-dropdown-enter-x) var(--crab-dropdown-enter-y); }
    &[data-state="closed"], &[data-positioned="false"] {
        opacity: 0;
        translate: var(--crab-dropdown-enter-x) var(--crab-dropdown-enter-y);
        pointer-events: none;
    }
    &[data-positioned="false"] { visibility: hidden; transition: none; }
    &[data-state="closed"] {
        transition: opacity ${token.motion.interaction.transition}, translate ${token.motion.exit.transition};
    }

    @media (prefers-reduced-motion: reduce) { &, &[data-state="closed"] { transition: none; } }
`;

const overlayStyle = css`
    background-image: ${token.material['background-image']};
    background-color: ${token.root['background-color']};
    border-radius: inherit;
    transform-origin: top;
`;

const VIEWPORT_PADDING = 8;

function positioning(): Middleware[] {
    return [
        offset(6),
        {
            name: 'crabSideRoom',
            async fn(state) {
                const { reference, floating } = state.rects;
                const [left, right] = await Promise.all([
                    detectOverflow({ ...state, placement: 'left-start', x: reference.x - floating.width - 6, y: reference.y }, { padding: VIEWPORT_PADDING }),
                    detectOverflow({ ...state, placement: 'right-start', x: reference.x + reference.width + 6, y: reference.y }, { padding: VIEWPORT_PADDING }),
                ]);
                return { data: { left: left.left <= 0 && left.right <= 0, right: right.left <= 0 && right.right <= 0 } };
            },
        },
        flip(({ middlewareData }) => ({
            padding: VIEWPORT_PADDING,
            // Keep feasible lateral placements. Otherwise compare the two
            // vertical directions, so size() can use the larger scroll area
            // without sending a fixed frame outside the horizontal viewport.
            fallbackPlacements: [
                'top-start',
                ...(middlewareData.crabSideRoom?.right ? ['right-start' as const] : []),
                ...(middlewareData.crabSideRoom?.left ? ['left-start' as const] : []),
            ],
        })),
        shift({ padding: VIEWPORT_PADDING }),
        size({
            padding: VIEWPORT_PADDING,
            apply({ availableHeight, elements }) {
                // Floating UI computes this value from the current viewport and placement.
                // It is runtime geometry, so it must remain an inline measurement result.
                elements.floating.style.maxHeight = `${Math.max(0, Math.floor(availableHeight))}px`;
            },
        }),
    ];
}

function DropdownContainer(props: DropdownContainerProps) {
    const config = useConfig();
    const control = useControllableOpen<DropdownOpenChangeDetails>(props);
    const state = { get open() { return control[0]; } };
    const presence = usePresence<HTMLDivElement>(() => state.open);
    const [root, setRoot] = useCell<HTMLDivElement | null>(null);
    const [reference, setReference] = useCell<HTMLElement | null>(null);
    const [positionReference, setPositionReference] = useCell<HTMLElement | null>(null);
    const [floating, setFloating] = useCell<HTMLDivElement | null>(null);
    const attach = mergeRefs<HTMLDivElement>(setFloating, presence.ref);
    const branch = useBranch(root, floating);
    const portal = () => {
        const element = root();
        return element && resolveOverlayRoot(element);
    };

    let restoring = false;
    let requestedExit = false;
    let focusSequence = 0;
    let reason: DropdownOpenChangeDetails['reason'] | undefined;
    function request(next: boolean, details: DropdownOpenChangeDetails) {
        if (next && restoring) return;
        if (props.closeOnFocusOut && (next === state.open || (!next && details.reason === 'focus-out' && requestedExit))) return;
        requestedExit = !next;
        reason = next ? undefined : details.reason;
        control[1](next, details);
    }
    const dispatch = (action: DropdownAction) => request(action.payload, action.details ?? { reason: 'trigger' });
    const context = { state, dispatch, refs: { setReference } };

    useLayoutEffect(() => {
        const panel = floating();
        const anchor = positionReference() ?? reference() ?? root();
        if (!panel || !anchor) return;
        let revision = 0;
        const middleware = positioning();
        panel.dataset.positioned = 'false';
        const update = () => {
            const current = ++revision;
            void computePosition(anchor, panel, { placement: 'bottom-start', strategy: 'fixed', middleware })
                .then(({ x, y, placement }) => {
                    if (current !== revision || !panel.isConnected) return;
                    panel.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
                    panel.dataset.placement = placement;
                    anchor.toggleAttribute('data-dropdown-below', placement.startsWith('bottom'));
                    panel.dataset.positioned = 'true';
                });
        };
        const stop = autoUpdate(anchor, panel, update);
        return () => {
            ++revision;
            stop();
            anchor.removeAttribute('data-dropdown-below');
        };
    }, () => [floating(), positionReference(), reference(), root()]);

    useLayoutEffect(() => {
        const panel = floating();
        const trigger = reference();
        if (!state.open || !panel) return;
        const document = panel.ownerDocument;
        const focusable = 'button,input,textarea,select,a[href],[tabindex]:not([tabindex="-1"])';
        const returnFocus = trigger?.matches(focusable) ? trigger : trigger?.querySelector(focusable) ?? trigger;
        const layer = registerOverlayLayer(panel, event => request(false, { reason: 'escape', event }), returnFocus);
        const inside = (event: Event) => event.composedPath().some(node => branch.contains(node));
        const outside = (event: PointerEvent) => {
            if (!inside(event)) request(false, { reason: 'outside-press', event });
        };
        const entered = (event: FocusEvent) => {
            if (!inside(event)) return;
            ++focusSequence;
            requestedExit = false;
        };
        const exited = (event: FocusEvent) => {
            if (!props.closeOnFocusOut || !inside(event) || branch.contains(event.relatedTarget)) return;
            // A browser can checkpoint between blur and focus. Known destinations are
            // checked above, while an unknown destination can still be resolved synchronously.
            const sequence = focusSequence;
            queueMicrotask(() => {
                if (event.defaultPrevented || !panel.isConnected || panel !== floating() || !state.open) return;
                if (sequence === focusSequence) request(false, { reason: 'focus-out', event });
            });
        };
        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('focusin', entered, true);
        document.addEventListener('focusout', exited, true);
        return () => {
            document.removeEventListener('pointerdown', outside, true);
            document.removeEventListener('focusin', entered, true);
            document.removeEventListener('focusout', exited, true);
            restoring = reason === 'escape';
            try { layer.release({ restoreFocus: restoring }); }
            finally { restoring = false; }
        };
    }, () => [state.open, floating(), reference()]);

    const native = mergeProps(() => {
        const {
            size: _size, closeOnFocusOut: _focus, open: _open, defaultOpen: _default, onOpenChange: _change,
            children: _children, overlay: _overlay, overlayClassName: _overlayClass,
            floatingContainerProps: _floating, className: _class, ...attributes
        } = props;
        return attributes;
    });
    const mouseDown = (event: DOMEvent<HTMLDivElement, MouseEvent>) => {
        props.floatingContainerProps?.onMouseDown?.(event);
        const target = event.target;
        const ElementClass = event.currentTarget.ownerDocument.defaultView?.Element;
        if (ElementClass && target instanceof ElementClass &&
            target.closest('input, textarea, select, [contenteditable="true"]')) return;
        event.preventDefault();
    };
    return (
        <BranchContext.Provider value={branch}>
            <DropdownContext.Provider value={context}>
                <div {...native} ref={setRoot} className={bind(() => cx(containerStyle, props.className))}>
                    <DropdownPositionReference.Provider value={setPositionReference}>
                        {props.children}
                    </DropdownPositionReference.Provider>
                </div>
                {bind(() => {
                    const target = portal();
                    if (!target || !presence.present) return null;
                    return createPortal(
                        <ConfigBoundary {...props.floatingContainerProps} ref={attach}
                            className={bind(() => cx(floatingContainerStyle, props.floatingContainerProps?.className))}
                            size={bind(() => props.size ?? config.size)}
                            data-state={bind(() => presence.state)}
                            inert={bind(() => !state.open)}
                            onMouseDown={mouseDown}
                        >
                            <div className={bind(() => cx(overlayStyle, props.overlayClassName))}>
                                {props.overlay}
                            </div>
                        </ConfigBoundary>, target,
                    );
                }, () => [portal(), presence.present])}
            </DropdownContext.Provider>
        </BranchContext.Provider>
    );
}

export default DropdownContainer;
