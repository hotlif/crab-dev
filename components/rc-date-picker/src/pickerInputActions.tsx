import { usePickerLocale } from './locale.js';
import { css } from '@crab-dev/css';
import Button from '@crab-dev/rc-button';
import { TokenVars as lineEditVars } from '@crab-dev/rc-line-edit';
import { useDropdownPositionReference } from '@crab-dev/rc-dropdown-container/internal';
import { bind, useCell, useEffect, useLayoutEffect, useState, type DOMEvent, type RefTarget } from '@crab-dev/aot-dom';

import { Calendar, Clock, XCircleFill } from './icons.js';
import token from './token.js';

const actionStyle = css`
    flex-shrink: 0;
    && {
        padding: 0;
        width: var(${lineEditVars['action.min-width']}, ${token.field.action.width});
        min-width: var(${lineEditVars['action.min-width']}, ${token.field.action.width});
        height: var(${lineEditVars['action.height']}, ${token.field.action.width});
        color: ${token.field.action.color};
    }
    && svg {
        width: ${token.field.icon.width};
        height: ${token.field.icon.width};
    }
    /* LineEdit 已在字段容器上应用禁用透明度。 */
    &&:disabled > span { opacity: 1; }
    @media (pointer: coarse) {
        && {
            width: ${token.field.action.touch.width};
            min-width: ${token.field.action.touch.width};
            height: ${token.field.action.touch.width};
        }
    }
`;

interface PickerInputActionsProps {
    locale?: string;
    kind?: 'date' | 'time';
    hasValue: boolean;
    hovered: boolean;
    disabled?: boolean;
    open: boolean;
    onClear: (event: DOMEvent<HTMLButtonElement, MouseEvent>) => void;
    onOpen: () => void;
}

/** 悬停边界是整个 LineEdit 容器，输入框与尾部按钮之间的移动不算离开。 */
export function usePickerFieldHover(reference: RefTarget<HTMLDivElement>) {
    const [hovered, setHovered] = useState(false);
    const setPositionReference = useDropdownPositionReference();
    const [readControl, setControl] = useCell<HTMLDivElement | null>(null);
    // Parent attributes and supporting text are ready after the complete field mounts.
    useLayoutEffect(() => {
        const node = readControl();
        if (!node) return;
        // LineEdit's immediate field root contains only this control's label and
        // support/error text. Never climb to a Form row or a neighboring field.
        // Keep the inner DOM reference for hover, focus, dismissal and width.
        // A bare LineEdit gains or drops its field box without remounting the input.
        const field = node.parentElement;
        let stopFieldObservation: (() => void) | undefined;
        if (field) {
            const ownText = () => field.querySelectorAll<HTMLElement>(':scope > label, :scope > [data-field-support]');
            const bounds = () => {
                const rect = field.getBoundingClientRect();
                let { left, top, right, bottom } = rect;
                for (const text of ownText()) {
                    const textRect = text.getBoundingClientRect();
                    const visibility = field.ownerDocument.defaultView?.getComputedStyle(text).visibility;
                    if (!textRect.width || !textRect.height || visibility === 'hidden' || visibility === 'collapse') continue;
                    left = Math.min(left, textRect.left);
                    top = Math.min(top, textRect.top);
                    right = Math.max(right, textRect.right);
                    bottom = Math.max(bottom, textRect.bottom);
                }
                return new globalThis.DOMRect(left, top, right - left, bottom - top);
            };
            // A floating label may paint outside its layout box. Read its actual
            // current rect rather than adding a design-specific pixel margin.
            // contextElement retains Floating UI's document/scroll observers.
            let lastBounds: DOMRect | undefined;
            let lastControlLeft: number | undefined;
            let lastControlRight: number | undefined;
            const updatePosition = () => {
                const next = bounds();
                const control = node.getBoundingClientRect();
                // A ref update also commits the field. Ignore redundant observer
                // deliveries so that an unchanged label cannot trigger a loop.
                if (lastBounds && next.x === lastBounds.x && next.y === lastBounds.y &&
                    next.width === lastBounds.width && next.height === lastBounds.height &&
                    lastControlLeft === control.left && lastControlRight === control.right) return;
                lastBounds = next;
                lastControlLeft = control.left;
                lastControlRight = control.right;
                setPositionReference({ contextElement: field, controlElement: node, getBoundingClientRect: bounds });
            };
            // Root ResizeObserver alone cannot see a transformed label. Observe
            // only our direct text boxes and their transitions; no Form siblings.
            const resize = new ResizeObserver(updatePosition);
            const observeText = () => {
                resize.disconnect();
                if (!field.hasAttribute('data-field-root')) {
                    lastBounds = undefined;
                    setPositionReference(node);
                    return;
                }
                resize.observe(node);
                for (const text of ownText()) resize.observe(text);
                updatePosition();
            };
            observeText();
            const children = new MutationObserver(observeText);
            children.observe(field, { childList: true, attributes: true, attributeFilter: ['data-field-root', 'data-appearance', 'data-labeled'] });
            const onTextTransition = (event: TransitionEvent) => {
                if (Array.from(ownText()).some(text => text === event.target)) updatePosition();
            };
            field.addEventListener('transitionend', onTextTransition);
            field.addEventListener('transitioncancel', onTextTransition);
            stopFieldObservation = () => {
                resize.disconnect();
                children.disconnect();
                field.removeEventListener('transitionend', onTextTransition);
                field.removeEventListener('transitioncancel', onTextTransition);
            };
        } else {
            setPositionReference(node);
        }
        return () => {
            stopFieldObservation?.();
            setPositionReference(null);
        };
    }, () => [readControl()]);

    // Floating UI 每次设置都会建立新的虚拟参照，实例内复用同一个 ref 回调。
    const containerRef = (node: HTMLDivElement | null) => {
        const cleanup = typeof reference === 'function' ? reference(node) : undefined;
        if (reference && typeof reference !== 'function') reference.current = node;
        setControl(node);
        if (!node) return;
        const onPointerOver = (event: PointerEvent) => {
            // Preserve the visible action when the pointer enters through the icon.
            if (event.target instanceof Element && event.target.closest('[data-field-suffix]')) return;
            if (event.pointerType !== 'touch') setHovered(true);
        };
        const onPointerOut = (event: PointerEvent) => {
            if (!(event.relatedTarget instanceof Node) || !node.contains(event.relatedTarget)) {
                setHovered(false);
            }
        };
        node.addEventListener('pointerover', onPointerOver);
        node.addEventListener('pointerout', onPointerOut);
        return () => {
            node.removeEventListener('pointerover', onPointerOver);
            node.removeEventListener('pointerout', onPointerOut);
            setControl(null);
            if (cleanup) cleanup();
            else if (typeof reference === 'function') reference(null);
            else if (reference) reference.current = null;
        };
    };
    return { hovered, containerRef };
}

export default function PickerInputActions({ locale, kind = 'date', hasValue, hovered, disabled, open, onClear, onOpen }: PickerInputActionsProps) {
    const { messages } = usePickerLocale(() => locale);
    const [focused, setFocused] = useState(false);
    const [withoutHover, setWithoutHover] = useState(false);
    useEffect(() => {
        const media = window.matchMedia?.('(hover: none)');
        if (!media) return;
        const update = () => setWithoutHover(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    const showClear = hasValue && !disabled && (hovered || focused || withoutHover);

    const icon = <>{bind(() => showClear ? <XCircleFill aria-hidden="true" /> : kind === 'time' ? <Clock aria-hidden="true" /> : <Calendar aria-hidden="true" />, () => [showClear, kind])}</>;
    // 保留同一个按钮节点与命中区域，只切换图标、名称和动作，避免切换时丢失焦点。
    return <Button
        type="button"
        appearance="text"
        shape="circle"
        size="xs"
        className={actionStyle}
        data-role={showClear ? 'picker-clear' : kind === 'time' ? 'picker-clock' : 'picker-calendar'}
        aria-label={showClear ? (kind === 'time' ? messages.clearTime : messages.clearDate) : (kind === 'time' ? messages.chooseTime : messages.openCalendar)}
        aria-expanded={showClear ? undefined : open}
        disabled={disabled}
        icon={icon}
        onMouseDown={event => event.preventDefault()}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={(event) => {
            event.stopPropagation();
            if (showClear) onClear(event);
            else onOpen();
        }}
    />;
}
