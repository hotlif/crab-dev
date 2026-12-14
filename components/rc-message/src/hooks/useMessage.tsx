import { css } from '@crab-dev/css';
import { bind, useCell, useEffect, useRef, type Child } from '@crab-dev/aot-dom';
import { jsx } from '@crab-dev/aot-dom/jsx-runtime';
import { uniqueId, useCountdown, useEventCallback } from '@crab-dev/rc-hooks';
import { ConfigBoundary, useLocale } from '@crab-dev/rc-config-provider';
import Message from '../message.js';
import type { MessageProps, MessageInstance, MessageOpenParam, MessageHandle, MessageUpdate, UseMessageOptions } from '../types.js';

const containerStyle = css`
    display: grid;
    grid-template-columns: 1fr;
    align-items: start;
    justify-items: center;
    inset: 0 auto auto 50%;
    transform: translate(-50%, 0);
    border: unset;
    padding: unset;
    margin: unset;
    overflow: visible;
    background: transparent;
    pointer-events: none;
`;

const dismissStyle = css`
    margin-inline-start: 0.5em;
    padding: 0 0.35em;
    border: 0;
    border-radius: 0.25em;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    &:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
    @media (forced-colors: active) { &:focus-visible { outline-color: Highlight; } }
`;

interface Item extends MessageOpenParam { id: string; open: boolean; revision: number; occurrences: number }
interface MessageControl {
    onClose?: () => void;
    mergeKey?: string;
    opener?: HTMLElement;
}

function MessageItem(props: {
    item: Item; stack: number; active: boolean; closable: boolean;
    close: (id: string, restoreFocus?: boolean) => void; remove: (id: string) => void;
}) {
    const language = useLocale();
    const [hovered, setHovered] = useCell(false);
    const [focused, setFocused] = useCell(false);
    const paused = () => !props.active || !props.item.open || hovered() || focused();
    const remaining = useCountdown(() => props.item.duration ?? 3000, paused,
        () => props.close(props.item.id), () => props.item.revision);
    useEffect(() => {
        if (!props.active) { setHovered(false); setFocused(false); }
    });

    const view: MessageProps = {
        get type() { return props.item.type; },
        get icon() { return props.item.icon; },
        get duration() { return props.item.duration; },
        get open() { return props.item.open; },
        get stack() { return Math.max(1, props.stack); },
        get paused() { return paused(); },
        get remaining() { return remaining(); },
        get progressKey() { return props.item.revision; },
        content: <>
            {() => props.item.content}
            {bind(() => props.item.occurrences > 1 && <span aria-hidden="true"> ×{() => props.item.occurrences}</span>,
                () => [props.item.occurrences > 1])}
            {bind(() => props.closable && props.active && <button type="button" className={dismissStyle}
                aria-label={bind(() => language.locale === 'en-US' ? 'Dismiss message' : '关闭消息')}
                onClick={() => props.close(props.item.id, true)}>×</button>, () => [props.closable, props.active])}
        </>,
        onExitComplete: () => props.remove(props.item.id),
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onFocusCapture: () => setFocused(true),
        onBlurCapture: event => {
            if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setFocused(false);
        },
    };
    // Off-screen items retain their paused deadline without exposing a status.
    return bind(() => props.stack > 3 ? null : jsx(Message, view), () => [props.stack > 3]);
}

const useMessage = (options?: UseMessageOptions): [MessageInstance, Child] => {
    const mode = options?.mode ?? 'stack';
    const [items, setItems] = useCell<Item[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    // Mutable instance state: callbacks are consumed once even if close is repeated.
    const controls = useRef(new Map<string, MessageControl>());
    const merged = useRef(new Map<string, string>());
    useEffect(() => {
        containerRef.current?.showPopover();
        const registered = controls.current;
        const keys = merged.current;
        return () => { registered.clear(); keys.clear(); };
    }, []);
    const close = useEventCallback((id: string, restoreFocus = false) => {
        const control = controls.current.get(id);
        if (!control) return;
        controls.current.delete(id);
        if (control.mergeKey !== undefined) merged.current.delete(control.mergeKey);
        setItems(previous => {
            if (mode === 'queue' && previous.find(item => item.open)?.id !== id) {
                return previous.filter(item => item.id !== id);
            }
            return previous.map(item => item.id === id ? { ...item, open: false } : item);
        });
        if (restoreFocus && control.opener?.isConnected) control.opener.focus({ preventScroll: true });
        control.onClose?.();
    });
    const update = useEventCallback((id: string, patch: MessageUpdate) => {
        const control = controls.current.get(id);
        if (!control) return;
        if ('onClose' in patch) control.onClose = patch.onClose;
        setItems(previous => previous.map(item => item.id === id && item.open
            ? { ...item, ...patch, revision: item.revision + 1 } : item));
    });
    const remove = (id: string) => setItems(previous => previous.filter(item => item.id !== id));
    const open = useEventCallback((param: MessageOpenParam): MessageHandle => {
        const existing = param.mergeKey === undefined ? undefined : merged.current.get(param.mergeKey);
        const id = existing ?? uniqueId('message-');
        if (existing) {
            setItems(previous => previous.map(item => item.id === id ? { ...item, occurrences: item.occurrences + 1 } : item));
        } else {
            const active = containerRef.current?.ownerDocument.activeElement;
            controls.current.set(id, {
                onClose: param.onClose, mergeKey: param.mergeKey,
                opener: active instanceof HTMLElement ? active : undefined,
            });
            if (param.mergeKey !== undefined) merged.current.set(param.mergeKey, id);
            setItems(previous => [...previous, { ...param, id, open: true, revision: 0, occurrences: 1 }]);
        }
        return { id, close: () => close(id), update: patch => update(id, patch) };
    });
    const instance: MessageInstance = {
        open,
        close,
        update,
        success: (content, duration) => open({ type: 'success', content, duration }),
        error: (content, duration) => open({ type: 'error', content, duration }),
        warning: (content, duration) => open({ type: 'warning', content, duration }),
        info: (content, duration) => open({ type: 'info', content, duration }),
        loading: (content, duration) => open({ type: 'loading', content, duration }),
    };
    const messages = () => {
        const live = items().filter(item => item.open);
        const active = mode === 'queue' ? live[0] : live.at(-1);
        const visible = mode === 'queue' ? items().filter(item => !item.open || item === active) : items();
        return visible.map(item => <MessageItem key={item.id} item={item}
            stack={mode === 'stack' && item.open ? live.length - live.indexOf(item) : 1}
            active={active?.id === item.id} closable={item.closable ?? mode === 'queue'}
            close={close} remove={remove}
        />);
    };
    const holder = <ConfigBoundary ref={containerRef} className={containerStyle} popover="manual">
        {messages}
    </ConfigBoundary>;
    return [instance, holder];
};

export default useMessage;
