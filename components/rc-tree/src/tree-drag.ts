import { useCell, useEffect, useLayoutEffect, type Ref } from '@crab-dev/aot-dom';
import { OverStateEnum, type Node, type OverState } from './type.js';
import type { TreeDragEvent, TreeDragRect } from './drag-types.js';
import type { TreeProps } from './tree.js';

type Options = Pick<TreeProps, 'treeData' | 'draggable' | 'allowDrop' | 'onDragAbort' | 'onDragPending'
    | 'onDragStart' | 'onDragMove' | 'onDragOver' | 'onDragEnd' | 'onDragCancel'>;

interface Drag {
    source: HTMLElement;
    pointer?: number;
    x: number;
    y: number;
    started: boolean;
    event: TreeDragEvent;
    release: () => void;
}

export const dragKey = (id: Node['id']) => typeof id + ':' + id;

function rectAt(rect: TreeDragRect, x: number, y: number) {
    return { width: rect.width, height: rect.height, left: rect.left + x, top: rect.top + y,
        right: rect.right + x, bottom: rect.bottom + y };
}

/** Scope pointer listeners to the current gesture and leave data ownership with the caller. */
export function useTreeDrag(root: Ref<HTMLDivElement | null>, read: () => Options) {
    const [active, setActive] = useCell<Node | null>(null);
    const [over, setOver] = useCell<OverState | null>(null);
    const [bounds, setBounds] = useCell<TreeDragRect | null>(null);
    let gesture: Drag | undefined;

    function rowAt(target: EventTarget | null) {
        const element = target instanceof Element ? target.closest<HTMLElement>('[data-tree-drag-key]') : null;
        if (!element || !root.current?.contains(element)) return;
        const key = element.getAttribute('data-tree-drag-key');
        const node = read().treeData.find(item => dragKey(item.id) === key);
        if (node && !node.disabled) return { element, node };
    }

    function stop(cancel: boolean) {
        const current = gesture;
        if (!current) return;
        gesture = undefined;
        current.release();
        const context = { overState: over() };
        setActive(null);
        setOver(null);
        setBounds(null);
        if (!current.started) read().onDragAbort?.({ id: current.event.active.id }, context);
        else if (cancel) read().onDragCancel?.(current.event, context);
        else read().onDragEnd?.(current.event, context);
    }

    function start(current: Drag, node: Node) {
        current.started = true;
        setActive(node);
        setBounds(current.event.active.rect.current.initial);
        read().onDragStart?.(current.event, { overState: null });
    }

    function move(target: EventTarget | null, x: number, y: number, position?: OverStateEnum) {
        const current = gesture;
        if (!current?.started) return;
        const { active: drag, activatorEvent } = current.event;
        const delta = { x: x - current.x, y: y - current.y };
        const translated = rectAt(drag.rect.current.initial!, delta.x, delta.y);
        drag.rect.current.translated = translated;
        setBounds(translated);
        const hit = rowAt(target);
        const previousId = current.event.over?.id;
        const destination = hit ? {
            id: hit.node.id, rect: hit.element.getBoundingClientRect(),
            disabled: false, data: { current: undefined },
        } : null;
        let next: OverState | null = null;
        if (hit && destination && destination.id !== drag.id) {
            const rect = destination.rect;
            const placement = position ?? (x - rect.left >= rect.width / 3
                ? OverStateEnum.INSIDE : y - rect.top <= rect.height / 3 ? OverStateEnum.UPWARD : OverStateEnum.DOWN);
            const dragNode = active()!;
            if (read().allowDrop?.({ dragNode, targetNode: hit.node, position: placement }) !== false) {
                next = { id: destination.id, state: placement };
            }
        }
        const before = over();
        if (before?.id !== next?.id || before?.state !== next?.state) setOver(next);
        current.source.style.cursor = destination && destination.id !== drag.id && !next ? 'not-allowed' : 'grabbing';
        current.event = { active: drag, activatorEvent, delta, over: destination,
            collisions: destination ? [{ id: destination.id }] : null };
        read().onDragMove?.(current.event, { overState: next });
        if (previousId !== destination?.id) read().onDragOver?.(current.event, { overState: next });
    }

    function begin(event: PointerEvent | KeyboardEvent) {
        const source = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-grip]') : null;
        const row = rowAt(source);
        if (!source || !row || !read().draggable || gesture) return false;
        const pointer = 'pointerId' in event ? event : undefined;
        const rect = row.element.getBoundingClientRect();
        const owner = source.ownerDocument;
        const win = owner.defaultView;
        const oldCursor = source.style.cursor;
        const current: Drag = {
            source, pointer: pointer?.pointerId, x: pointer?.clientX ?? rect.left, y: pointer?.clientY ?? rect.top,
            started: false,
            event: {
                activatorEvent: event,
                active: { id: row.node.id, data: { current: undefined }, rect: { current: { initial: rect, translated: null } } },
                delta: { x: 0, y: 0 }, over: null, collisions: null,
            },
            release() {
                source.style.cursor = oldCursor;
                owner.removeEventListener('pointermove', pointerMove, true);
                owner.removeEventListener('pointerup', pointerEnd, true);
                owner.removeEventListener('pointercancel', pointerEnd, true);
                owner.removeEventListener('keydown', escape, true);
                win?.removeEventListener('blur', cancel);
            },
        };
        function cancel() { stop(true); }
        function escape(e: KeyboardEvent) {
            if (e.key !== 'Escape') return;
            e.preventDefault();
            e.stopPropagation();
            cancel();
        }
        function pointerEnd(e: PointerEvent) {
            if (e.pointerId === current.pointer) stop(e.type === 'pointercancel');
        }
        function pointerMove(e: PointerEvent) {
            if (e.pointerId !== current.pointer) return;
            if (!current.started) {
                if (Math.hypot(e.clientX - current.x, e.clientY - current.y) < 4) return;
                start(current, row!.node);
            }
            move(owner.elementFromPoint?.(e.clientX, e.clientY) ?? e.target, e.clientX, e.clientY);
        }
        gesture = current;
        event.preventDefault();
        owner.addEventListener('keydown', escape, true);
        win?.addEventListener('blur', cancel);
        if (pointer) {
            owner.addEventListener('pointermove', pointerMove, true);
            owner.addEventListener('pointerup', pointerEnd, true);
            owner.addEventListener('pointercancel', pointerEnd, true);
            read().onDragPending?.({ id: row.node.id, constraint: { distance: 4 },
                initialCoordinates: { x: current.x, y: current.y } }, { overState: null });
        } else start(current, row.node);
        return true;
    }

    function keyDown(event: KeyboardEvent) {
        if (!(event.target instanceof Element) || !event.target.closest('[data-grip]')) return false;
        const current = gesture;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (current) stop(false);
            else begin(event);
            return true;
        }
        if (!current || current.pointer !== undefined) return false;
        if (event.key === 'Tab') { stop(true); return false; }
        if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return true;
        event.preventDefault();
        const rows = Array.from(root.current!.querySelectorAll<HTMLElement>('[data-tree-drag-key]')).filter(el => rowAt(el));
        const id = current.event.over?.id ?? current.event.active.id;
        const index = rows.findIndex(el => el.getAttribute('data-tree-drag-key') === dragKey(id));
        const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
        const target = rows[index + step];
        if (!target) return true;
        const rect = target.getBoundingClientRect();
        const position = event.key === 'ArrowRight' ? OverStateEnum.INSIDE
            : step < 0 ? OverStateEnum.UPWARD : OverStateEnum.DOWN;
        move(target, rect.left, rect.top, position);
        target.scrollIntoView?.({ block: 'nearest' });
        return true;
    }

    useLayoutEffect(() => {
        if (gesture && (!read().draggable || !gesture.source.isConnected || !rowAt(gesture.source))) stop(true);
    });
    useEffect(() => () => { gesture?.release(); gesture = undefined; }, []);
    return { active, over, bounds, keyDown, pointerDown(event: PointerEvent) {
        if (event.button === 0 && !event.defaultPrevented) begin(event);
    } };
}
