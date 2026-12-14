import { bind, useCell, useEffect, useRef, type Child } from "@crab-dev/aot-dom";
import { jsx } from "@crab-dev/aot-dom/jsx-runtime";
import { uniqueId, useCountdown, useEventCallback } from "@crab-dev/rc-hooks";
import { useLocale } from "@crab-dev/rc-config-provider";
import { css } from "@crab-dev/css";
import Button from "@crab-dev/rc-button";
import Notification, { type NotificationProps } from "../notification.js";
import Container from "../container.js";
import token from "../token.js";
import type { Direction, NotificationOpenParam, NotificationInstance, NotificationHandle, NotificationUpdate, UseNotificationOptions } from "../types.js";

interface Item extends NotificationOpenParam { id: string; open: boolean; direction: Direction; revision: number }
const directions: Direction[] = ["top", "topLeft", "topRight", "bottom", "bottomLeft", "bottomRight"];

const taskFrame = css`
    display: grid;
    min-inline-size: 0;
    inline-size: min(22rem, calc(100vw - ${token.stack.translate} * 2));
    gap: ${token.stack.gap};
`;
const taskList = css`
    display: grid;
    grid-auto-rows: 2.5rem;
    max-block-size: 7.5rem;
    overflow: auto;
    margin: 0;
    padding-inline: 0.25rem;
    list-style: none;
    border: 1px solid ${token.root["border-color"]};
    border-radius: ${token.root["border-radius"]};
    background: ${token.root["background-color"]};
    color: ${token.text.color};
    pointer-events: auto;
    li { display: grid; align-items: center; min-inline-size: 0; padding-inline: 0.25rem; }
`;
const taskTitle = css`min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`;
const cards = css`display: grid; min-inline-size: 0; > * { max-inline-size: 100%; }`;

interface NotificationControl {
    callback?: () => void;
    taskKey?: string;
    opener?: HTMLElement;
}

function frontTask(live: Item[], selected: string | undefined) {
    return live.find(item => item.id === selected) ?? live[0];
}

function NotificationItem(props: {
    item: Item; stack: number; active: boolean; tasks: boolean;
    close: (id: string, restoreFocus?: boolean) => void; remove: (id: string) => void;
}) {
    const [hovered, setHovered] = useCell(false);
    const [focused, setFocused] = useCell(false);
    const paused = () => !props.active || !props.item.open || hovered() || focused();
    const duration = () => props.item.duration ?? (props.tasks ? 0 : 3000);
    const remaining = useCountdown(duration, paused, () => props.close(props.item.id), () => props.item.revision);
    useEffect(() => {
        if (!props.active) { setHovered(false); setFocused(false); }
    });
    const view: NotificationProps = {
        get title() { return props.item.title; },
        get open() { return props.item.open; },
        get direction() { return props.item.direction; },
        get duration() { return duration(); },
        get showProgress() { return props.item.showProgress; },
        get paused() { return paused(); },
        get remaining() { return remaining(); },
        get stack() { return Math.max(1, props.stack); },
        get progressKey() { return props.item.revision; },
        get children() { return props.item.description; },
        onExitComplete: () => props.remove(props.item.id),
        onOpenChange: value => { if (!value) props.close(props.item.id, props.tasks); },
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onFocusCapture: () => setFocused(true),
        onBlurCapture: event => {
            if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) setFocused(false);
        },
    };
    return bind(() => props.stack > 3 ? null : jsx(Notification, view), () => [props.stack > 3]);
}

function TaskLink(props: { label: string; selected: boolean; select: () => void }) {
    return <li>
        <Button size="s" appearance="tonal" isSelected={props.selected} onClick={() => props.select()}>
            <span className={taskTitle}>{() => props.label}</span>
        </Button>
    </li>;
}

const useNotification = (options?: UseNotificationOptions): [NotificationInstance, Child] => {
    const [items, setItems] = useCell<Item[]>([]);
    const [selected, setSelected] = useCell<Partial<Record<Direction, string>>>({});
    const language = useLocale();
    const tasks = options?.mode === 'tasks';
    // 可变实例状态：关闭回调只调用一次，过期句柄不能重新激活通知。
    const active = useRef(new Map<string, NotificationControl>());
    const byTask = useRef(new Map<string, string>());
    useEffect(() => {
        const registered = active.current;
        const keys = byTask.current;
        return () => { registered.clear(); keys.clear(); };
    }, []);
    const close = useEventCallback((id: string, restoreFocus = false) => {
        const control = active.current.get(id);
        if (!control) return;
        active.current.delete(id);
        if (control.taskKey !== undefined) byTask.current.delete(control.taskKey);
        setItems(previous => {
            const closing = previous.find(item => item.id === id);
            if (!closing) return previous;
            if (tasks) {
                const live = previous.filter(item => item.direction === closing.direction && item.open);
                if (frontTask(live, selected()[closing.direction])?.id !== id) return previous.filter(item => item.id !== id);
            }
            return previous.map(item => item.id === id ? { ...item, open: false } : item);
        });
        if (restoreFocus && control.opener?.isConnected) control.opener.focus({ preventScroll: true });
        control.callback?.();
    });
    const update = useEventCallback((id: string, patch: NotificationUpdate) => {
        const control = active.current.get(id);
        if (!control) return;
        if ('onClose' in patch) control.callback = patch.onClose;
        setItems(previous => previous.map(item => item.id === id && item.open
            ? { ...item, ...patch, direction: patch.direction ?? item.direction, revision: item.revision + 1 } : item));
    });
    const remove = (id: string) => setItems(previous => previous.filter(item => item.id !== id));
    const open = useEventCallback((param: NotificationOpenParam): NotificationHandle => {
        const { taskKey, direction, ...content } = param;
        const existing = taskKey === undefined ? undefined : byTask.current.get(taskKey);
        const id = existing ?? uniqueId('notification-');
        if (existing) {
            update(id, content);
        } else {
            const opener = typeof document === 'undefined' ? undefined : document.activeElement;
            active.current.set(id, { callback: param.onClose, taskKey, opener: opener instanceof HTMLElement ? opener : undefined });
            if (taskKey !== undefined) byTask.current.set(taskKey, id);
            setItems(previous => [...previous, { ...param, id, direction: direction ?? 'topRight', open: true, revision: 0 }]);
        }
        return { id, close: () => close(id), update: patch => update(id, patch) };
    });
    const instance = { open, close, update };
    const holders = directions.map(direction => {
        const group = bind(() => {
            const all = items().filter(item => item.direction === direction);
            const live = all.filter(item => item.open);
            const front = tasks ? frontTask(live, selected()[direction]) : live.at(-1);
            return { all, live, front };
        }, () => [items(), selected()[direction]]);
        const notifications = () => {
            const { all, live, front } = group();
            return all.map(item => {
                const active = front?.id === item.id;
                const stack = !item.open ? 1 : tasks ? (active ? 1 : 4) : live.length - live.indexOf(item);
                return <NotificationItem key={item.id} item={item} stack={stack} active={active}
                    tasks={tasks} close={close} remove={remove} />;
            });
        };
        const links = () => group().live.map(item => {
            const label = item.taskLabel ?? (typeof item.title === 'string' ? item.title
                : item.taskKey ?? (language.locale === 'en-US' ? 'Task' : '任务'));
            return <TaskLink key={item.id} label={label} selected={group().front?.id === item.id}
                select={() => setSelected(previous => ({ ...previous, [direction]: item.id }))} />;
        });
        const list = bind(() => group().live.length > 0 && <ul className={taskList}
            aria-label={bind(() => language.locale === 'en-US' ? 'Background tasks' : '后台任务')}>
            {links}
        </ul>, () => [group().live.length > 0]);
        const content = tasks ? <div className={taskFrame}>
            {list}
            <div className={cards}>{notifications}</div>
        </div> : notifications;
        return bind(() => group().all.length > 0 && <Container direction={direction}>{content}</Container>,
            () => [group().all.length > 0]);
    });
    return [instance, holders];
};

export default useNotification;
