import { useCell, useEffect, useLayoutEffect, type Ref } from '@crab-dev/aot-dom';
import type { VirtualHandle } from '@crab-dev/rc-virtual';
import { canMoveNode } from './util.js';
import { NodeType, OverStateEnum, type Node, type OverState } from './type.js';
import type { TreeDragEvent, TreeDragRect } from './drag-types.js';
import type { TreeProps } from './tree.js';

type Options = Pick<TreeProps, 'treeData' | 'draggable' | 'allowDrop' | 'onDragAbort' | 'onDragPending'
    | 'onDragStart' | 'onDragMove' | 'onDragOver' | 'onDragEnd' | 'onDragCancel'> & {
    rows: () => Node[];
    grid: VirtualHandle | null;
    expand: (node: Node) => void;
};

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
    let nodes: Node[] | undefined;
    let byKey = new Map<string, Node>();
    function find(key: string) {
        const data = read().treeData;
        if (nodes !== data) {
            nodes = data;
            byKey = new Map(data.map(item => [dragKey(item.id), item]));
        }
        return byKey.get(key);
    }
    const viewport = () => root.current?.querySelector<HTMLElement>('[data-tree-viewport]');
    let hover: ReturnType<typeof setTimeout> | undefined;
    function clearHover() {
        clearTimeout(hover);
        hover = undefined;
    }

    function rowAt(target: EventTarget | null) {
        const element = target instanceof Element ? target.closest<HTMLElement>('[data-tree-drag-key]') : null;
        if (!element || element.closest('[data-tree-root]') !== root.current) return;
        const key = element.getAttribute('data-tree-drag-key');
        const node = find(key!);
        if (node && !node.disabled) return { element, node };
    }

    function stop(cancel: boolean) {
        const current = gesture;
        if (!current) return;
        gesture = undefined;
        clearHover();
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

    function move(hit: ReturnType<typeof rowAt>, x: number, y: number, position?: OverStateEnum) {
        const current = gesture;
        if (!current?.started) return;
        const { active: drag, activatorEvent } = current.event;
        const delta = { x: x - current.x, y: y - current.y };
        const translated = rectAt(drag.rect.current.initial!, delta.x, delta.y);
        drag.rect.current.translated = translated;
        setBounds(translated);

        const previousId = current.event.over?.id;
        const destination = hit ? {
            id: hit.node.id, rect: hit.element.getBoundingClientRect(),
            disabled: false, data: { current: undefined },
        } : null;
        let next: OverState | null = null;
        if (hit && destination && destination.id !== drag.id) {
            const rect = destination.rect;
            const fraction = (y - rect.top) / Math.max(1, rect.height);
            const placement = position ?? (hit.node.type === NodeType.FOLDER && fraction >= 0.25 && fraction < 0.75
                ? OverStateEnum.INSIDE : fraction < 0.5 ? OverStateEnum.UPWARD : OverStateEnum.DOWN);
            const dragNode = find(dragKey(drag.id));
            if (dragNode && canMoveNode(dragNode, hit.node, placement)
                && read().allowDrop?.({ dragNode, targetNode: hit.node, position: placement }) !== false) {
                next = { id: destination.id, state: placement };
            }
        }
        const before = over();
        const changed = before?.id !== next?.id || before?.state !== next?.state;
        if (changed) {
            setOver(next);
            clearHover();
            if (next?.state === OverStateEnum.INSIDE && current.pointer !== undefined) {
                const id = next.id;
                hover = setTimeout(() => {
                    const node = find(dragKey(id));
                    if (gesture === current && node && !node.disabled) read().expand(node);
                }, 550);
            }
        }
        current.source.style.cursor = destination && destination.id !== drag.id && !next ? 'not-allowed' : 'grabbing';
        current.event = { active: drag, activatorEvent, delta, over: destination,
            collisions: destination ? [{ id: destination.id }] : null };
        read().onDragMove?.(current.event, { overState: next });
        if (changed || previousId !== destination?.id) read().onDragOver?.(current.event, { overState: next });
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
        const scope = source.getRootNode() as Document | ShadowRoot;
        const grid = viewport();
        let frame: number | undefined;
        let last = 0;
        let x = 0;
        let y = 0;
        function hitTest() {
            const element = scope.elementFromPoint?.(x, y);
            move(rowAt(element), x, y);
        }
        function speed() {
            if (!grid || grid.scrollHeight <= grid.clientHeight) return 0;
            const box = grid.getBoundingClientRect();
            if (x < box.left || x > box.right || y < box.top || y > box.bottom) return 0;
            const edge = Math.min(48, box.height / 4);
            const direction = y < box.top + edge ? -1 : y > box.bottom - edge ? 1 : 0;
            if (!direction || (direction < 0 ? grid.scrollTop <= 0 : grid.scrollTop + grid.clientHeight >= grid.scrollHeight)) return 0;
            const depth = 1 - Math.min(y - box.top, box.bottom - y) / edge;
            return direction * (90 + 650 * depth * depth);
        }
        function schedule() {
            if (frame === undefined && current.started && gesture === current) frame = win?.requestAnimationFrame(tick);
        }
        function tick(time: number) {
            frame = undefined;
            if (gesture !== current || !grid) return;
            const velocity = speed();
            if (velocity) {
                const elapsed = last ? Math.min(32, time - last) : 16;
                last = time;
                read().grid?.scrollTo({ top: grid.scrollTop + velocity * elapsed / 1000 });
                schedule();
            } else last = 0;
            hitTest();
        }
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
                if (frame !== undefined) win?.cancelAnimationFrame(frame);
                grid?.removeEventListener('scroll', schedule);
                // Keep capture until implicit pointerup/cancel so Escape cannot click a row.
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
            if (e.pointerId !== current.pointer) return;
            if (current.started && e.type === 'pointerup' && (x !== e.clientX || y !== e.clientY || frame !== undefined)) {
                x = e.clientX;
                y = e.clientY;
                hitTest();
            }
            stop(e.type === 'pointercancel');
        }
        function pointerMove(e: PointerEvent) {
            if (e.pointerId !== current.pointer) return;
            if (!current.started) {
                if (Math.hypot(e.clientX - current.x, e.clientY - current.y) < 4) return;
                start(current, row!.node);
            }
            x = e.clientX;
            y = e.clientY;
            hitTest();
            if (speed()) schedule();
        }
        gesture = current;
        event.preventDefault();
        owner.addEventListener('keydown', escape, true);
        win?.addEventListener('blur', cancel);
        if (pointer) {
            // Capture on the stable tree, never on a recyclable virtual row.
            if (pointer.isTrusted) root.current?.setPointerCapture?.(pointer.pointerId);
            grid?.addEventListener('scroll', schedule);
            owner.addEventListener('pointermove', pointerMove, true);
            owner.addEventListener('pointerup', pointerEnd, true);
            owner.addEventListener('pointercancel', pointerEnd, true);
            read().onDragPending?.({ id: row.node.id, constraint: { distance: 4 },
                initialCoordinates: { x: current.x, y: current.y } }, { overState: null });
        } else start(current, row.node);
        return true;
    }

    function keyDown(event: KeyboardEvent) {
        const current = gesture;
        if (!current && (!(event.target instanceof Element) || !event.target.closest('[data-grip]'))) return false;
        if (current?.pointer !== undefined) return false;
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
        const rows = read().rows();
        const id = current.event.over?.id ?? current.event.active.id;
        const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
        let index = rows.findIndex(node => node.id === id);
        if (index < 0) return true;
        do { index += step; } while (step && rows[index]?.disabled);
        const target = rows[index];
        if (!target) return true;
        const mounted = () => Array.from(root.current!.querySelectorAll<HTMLElement>('[data-tree-drag-key]'))
            .find(el => el.getAttribute('data-tree-drag-key') === dragKey(target.id));
        const box = viewport()?.getBoundingClientRect();
        const previous = mounted()?.getBoundingClientRect();
        if (box && (!previous || previous.top < box.top || previous.bottom > box.bottom)) {
            root.current?.focus({ preventScroll: true });
            read().grid?.scrollToCell({ rowIndex: index });
        }
        const direction = event.key === 'ArrowRight' ? OverStateEnum.INSIDE
            : step < 0 ? OverStateEnum.UPWARD : OverStateEnum.DOWN;
        function pointToRow() {
            if (current !== gesture) return;
            const element = mounted();
            if (!element) return;
            const rect = element.getBoundingClientRect();
            move({ element, node: target }, rect.left, rect.top, direction);
        }
        if (mounted()) pointToRow();
        else root.current?.ownerDocument.defaultView?.requestAnimationFrame(pointToRow);
        return true;
    }

    useLayoutEffect(() => {
        if (!gesture) return;
        const source = find(dragKey(gesture.event.active.id));
        if (!read().draggable || !source || source.disabled || !read().rows().includes(source)) stop(true);
    });
    useEffect(() => () => { clearHover(); gesture?.release(); gesture = undefined; }, []);
    return { active, over, bounds, keyDown, pointerDown(event: PointerEvent) {
        if (event.button === 0 && (!event.isTrusted || event.isPrimary) && !event.defaultPrevented) begin(event);
    } };
}
