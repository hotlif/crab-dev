import { useLayoutEffect, type Ref } from '@crab-dev/aot-dom';
import type { VirtualHandle } from '@crab-dev/rc-virtual';
import { columnPreviewStyle, dropLineBaseStyle } from '../headerCell.styles.js';
import type { ColumnType, Row } from '../types.js';

interface Options<T extends Row> {
    columns: ColumnType<T>[];
    enabled: boolean;
    widths: number[];
    virtual: VirtualHandle | null;
    left: number;
    right: number;
    onColumnOrderChange?: (names: string[]) => void;
    onGroupColumnOrderChange?: (group: string, names: string[]) => void;
}

export function edgeSpeed(offset: number, size: number) {
    const edge = Math.min(48, size / 4);
    if (offset < 0 || offset > size || edge <= 0) return 0;
    const depth = 1 - Math.min(offset, size - offset) / edge;
    return depth > 0 ? (offset < edge ? -1 : 1) * (100 + 720 * depth ** 2) : 0;
}

interface Gesture {
    source: HTMLElement;
    name: string;
    group?: string;
    pointer?: number;
    x: number;
    y: number;
    index: number;
    active: boolean;
}

// Own the gesture on the grid: horizontal virtualization can unmount the source.
export function useColumnDrag<T extends Row>(ref: Ref<HTMLDivElement | null>, read: () => Options<T>) {
    useLayoutEffect(() => {
        const root = ref.current;
        if (!root || !read().enabled) return;
        const doc = root.ownerDocument;
        const win = doc.defaultView!;
        const scope = root.getRootNode() as Document | ShadowRoot;
        const preview = doc.createElement('div');
        preview.className = columnPreviewStyle;
        preview.setAttribute('aria-hidden', 'true');
        const line = doc.createElement('div');
        line.className = dropLineBaseStyle;
        let drag: Gesture | undefined;
        let frame = 0;
        let last = 0;
        let blockClick = false;
        const headers = () => Array.from(root.querySelectorAll<HTMLElement>('[data-table-column]'))
            .filter(el => el.closest('[data-table-viewport]') === root.querySelector('[data-table-viewport]'));
        const rect = (el: HTMLElement) => (el.querySelector('[data-table-span]') ?? el).getBoundingClientRect();
        function names(group?: string) {
            const columns = read().columns;
            return group == null ? columns.filter(c => !c.fixed).map(c => c.name)
                : columns.find(c => !c.fixed && c.name === group)?.children?.map(c => c.name) ?? [];
        }
        function show(target: HTMLElement, right: boolean) {
            const box = rect(target);
            const origin = root!.getBoundingClientRect();
            line.style.left = (right ? box.right : box.left) - origin.left - 1 + 'px';
            line.style.top = box.top - origin.top + 'px';
            line.style.height = box.height + 'px';
            root!.append(line);
        }
        function finish(commit: boolean) {
            const d = drag;
            if (!d) return;
            drag = undefined;
            win.cancelAnimationFrame(frame);
            frame = last = 0;
            preview.remove();
            line.remove();
            d.source.removeAttribute('data-picked');
            const order = names(d.group);
            const start = order.indexOf(d.name);
            if (d.pointer == null && d.source.isConnected) d.source.focus({ preventScroll: true });
            if (!commit || !d.active || start < 0 || d.index < 0 || d.index >= order.length || d.index === start) return;
            order.splice(start, 1);
            order.splice(d.index, 0, d.name);
            const before = new Map(headers().map(el => [el.dataset.tableColumn, rect(el).left]));
            if (d.group == null) read().onColumnOrderChange?.(order);
            else read().onGroupColumnOrderChange?.(d.group, order);
            queueMicrotask(() => {
                if (!root!.isConnected) return;
                for (const el of headers()) {
                    if (d.pointer == null && el.dataset.tableColumn === d.name && el.dataset.tableGroup === d.group) el.focus({ preventScroll: true });
                    const x = before.get(el.dataset.tableColumn);
                    if (x == null || win.matchMedia('(prefers-reduced-motion: reduce)').matches) continue;
                    const delta = x - rect(el).left;
                    if (delta && el.animate) el.animate([{ translate: delta + 'px' }, { translate: '0px' }], { duration: 180, easing: 'ease-out' });
                }
            });
        }
        function begin(el: HTMLElement, e?: PointerEvent) {
            const name = el.dataset.tableColumn!;
            const group = el.dataset.tableGroup;
            drag = { source: el, name, group, pointer: e?.pointerId, x: e?.clientX ?? 0, y: e?.clientY ?? 0,
                active: !e, index: names(group).indexOf(name) };
            if (!e) el.setAttribute('data-picked', '');
        }
        function down(e: PointerEvent) {
            blockClick = false;
            if (e.button || !e.isPrimary || drag || !(e.target instanceof Element) || e.target.closest('[role=separator],input,button,a')) return;
            const el = e.target.closest<HTMLElement>('[data-table-column]');
            if (el && headers().includes(el)) begin(el, e);
        }
        function update(d: Gesture) {
            const box = root!.getBoundingClientRect();
            const { left, right } = read();
            const offset = d.x - box.left - left;
            const width = box.width - left - right;
            const inside = d.y >= box.top && d.y <= box.bottom && offset >= 0 && offset <= width;
            preview.style.left = Math.max(0, Math.min(d.x - box.left + 10, box.width - preview.offsetWidth)) + 'px';
            preview.style.top = Math.max(0, Math.min(d.y - box.top + 12, box.height - preview.offsetHeight)) + 'px';
            let target = inside ? scope.elementFromPoint(d.x, d.y)?.closest<HTMLElement>('[data-table-column]') : null;
            if (target && d.group == null && target.dataset.tableGroup != null) {
                const parent = target.dataset.tableGroup;
                target = headers().find(el => el.dataset.tableColumn === parent && el.dataset.tableGroup == null);
            }
            d.index = -1;
            line.remove();
            if (target && target.dataset.tableGroup === d.group && headers().includes(target)) {
                const order = names(d.group);
                const index = order.indexOf(target.dataset.tableColumn!);
                const start = order.indexOf(d.name);
                const r = rect(target);
                const after = d.x >= r.left + r.width / 2;
                if (index >= 0 && start >= 0) {
                    const insert = index + Number(after);
                    d.index = insert - Number(insert > start);
                    if (index !== start) show(target, after);
                }
            }
            preview.toggleAttribute('data-invalid', d.index < 0);
            const speed = inside ? edgeSpeed(offset, width) : 0;
            const view = root!.querySelector<HTMLElement>('[data-table-viewport]');
            if (speed && view && !frame && (speed < 0 ? view.scrollLeft > 0 : view.scrollLeft + view.clientWidth < view.scrollWidth)) {
                frame = win.requestAnimationFrame(time => {
                    frame = 0;
                    if (drag !== d) return;
                    read().virtual?.scrollTo({ left: view.scrollLeft + speed * (last ? Math.min(time - last, 32) : 16) / 1000 });
                    last = time;
                    update(d);
                });
            }
        }
        function move(e: PointerEvent) {
            const d = drag;
            if (!d || e.pointerId !== d.pointer) return;
            if (!d.active) {
                if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
                d.active = true;
                blockClick = true;
                if (e.isTrusted) root!.setPointerCapture?.(e.pointerId);
                d.source.setAttribute('data-picked', '');
                preview.textContent = d.source.textContent;
                root!.append(preview);
            }
            d.x = e.clientX;
            d.y = e.clientY;
            update(d);
        }
        function end(e: PointerEvent) {
            if (!drag || drag.pointer !== e.pointerId) return;
            if (drag.active && e.type === 'pointerup') move(e);
            finish(e.type === 'pointerup');
        }
        function key(e: KeyboardEvent) {
            if (drag && (e.key === 'Escape' || e.key === 'Tab')) {
                if (e.key === 'Escape') e.preventDefault();
                finish(false);
                return;
            }
            if (!(e.target instanceof HTMLElement)) return;
            if (!(drag && e.target === root) && !headers().includes(e.target)) return;
            if (drag?.pointer != null) return;
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                if (!e.repeat) {
                    if (drag) finish(true);
                    else begin(e.target);
                }
            } else if (drag && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
                e.preventDefault();
                e.stopPropagation();
                const d = drag;
                const order = names(d.group);
                const step = e.key === 'ArrowRight' ? 1 : -1;
                const next = d.index + step;
                if (next < 0 || next >= order.length) return;
                d.index = next;
                const { columns, widths, left, right, virtual } = read();
                const view = root!.querySelector<HTMLElement>('[data-table-viewport]');
                if (!view) return;
                let index = 0, offset = 0, boundary = 0;
                const visit = (column: ColumnType<T>, parent?: string) => {
                    const start = offset;
                    if (column.children?.length) column.children.forEach(child => visit(child, column.name));
                    else offset += widths[index++];
                    if (column.name === order[next] && parent === d.group) {
                        boundary = next > order.indexOf(d.name) ? offset : start;
                    }
                };
                columns.forEach(col => visit(col));
                const min = boundary - view.clientWidth + right + 6;
                const max = boundary - left - 6;
                const scroll = Math.max(min, Math.min(max, view.scrollLeft));
                if (scroll !== view.scrollLeft) {
                    root!.focus({ preventScroll: true });
                    virtual?.scrollTo({ left: scroll });
                }
                line.remove();
                if (order[next] !== d.name) win.requestAnimationFrame(() => {
                    if (drag !== d || next !== d.index) return;
                    const el = headers().find(h => h.dataset.tableColumn === order[next] && h.dataset.tableGroup === d.group);
                    if (el) show(el, next > order.indexOf(d.name));
                });
            }
        }
        function click(e: MouseEvent) {
            if (blockClick && e.detail) {
                blockClick = false;
                e.preventDefault();
                e.stopPropagation();
            }
        }
        function cancel() { finish(false); }
        function lost(event: PointerEvent) {
            if (event.target === root && drag?.pointer === event.pointerId) cancel();
        }
        function focusOut(event: FocusEvent) {
            if (drag && drag.pointer == null && event.relatedTarget instanceof Node && !root!.contains(event.relatedTarget)) cancel();
        }
        root.addEventListener('lostpointercapture', lost);
        root.addEventListener('focusout', focusOut);
        root.addEventListener('pointerdown', down);
        root.addEventListener('click', click, true);
        doc.addEventListener('pointermove', move, true);
        doc.addEventListener('pointerup', end, true);
        doc.addEventListener('pointercancel', end, true);
        scope.addEventListener('keydown', key as EventListener, true);
        win.addEventListener('blur', cancel);
        return () => {
            cancel();
            root.removeEventListener('lostpointercapture', lost);
            root.removeEventListener('focusout', focusOut);
            root.removeEventListener('pointerdown', down);
            root.removeEventListener('click', click, true);
            doc.removeEventListener('pointermove', move, true);
            doc.removeEventListener('pointerup', end, true);
            doc.removeEventListener('pointercancel', end, true);
            scope.removeEventListener('keydown', key as EventListener, true);
            win.removeEventListener('blur', cancel);
        };
    }, () => [read().enabled]);
}
