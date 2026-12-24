import { useLayoutEffect, type Ref } from '@crab-dev/aot-dom';
import type { VirtualHandle } from '@crab-dev/rc-virtual';
import { dropLineBaseStyle } from '../headerCell.styles.js';
import type { Row } from '../types.js';
import type { RowPosition } from '../rowOrder.js';
import { edgeSpeed } from './useColumnDrag.js';

interface Options<T extends Row> {
    enabled: boolean;
    rows: T[];
    top: number;
    bottom: number;
    virtual: VirtualHandle | null;
    commit: (row: T, position: RowPosition) => void;
}

// Capture on the grid. Row elements (including the source) can disappear during scrolling.
export function useRowDrag<T extends Row>(ref: Ref<HTMLDivElement | null>, read: () => Options<T>) {
    useLayoutEffect(() => {
        const root = ref.current;
        if (!root || !read().enabled) return;
        const viewport = root.querySelector<HTMLElement>('[data-table-viewport]');
        if (!viewport) return;
        const line = root.ownerDocument.createElement('div');
        line.className = dropLineBaseStyle;
        line.dataset.rowDrop = '';
        Object.assign(line.style, { width: '100%', height: '2px', left: '0', bottom: 'auto' });
        let drag: { pointer: number; from: number; rows: T[]; start: number; y: number; x: number; active: boolean } | undefined;
        let frame = 0;
        let last = 0;
        function source(event: Event) {
            const target = event.composedPath?.()[0] ?? event.target;
            if (!(target instanceof Element)) return -1;
            const handle = target.closest('[data-row-handle]');
            if (!handle || handle.closest('[data-table-viewport]') !== viewport || handle.closest('[data-table-row-editing]')) return -1;
            return Number(handle.closest<HTMLElement>('[data-row-index]')?.dataset.rowIndex ?? -1);
        }
        function commit(rows: T[], from: number, gap: number) {
            if (!read().enabled || read().rows !== rows || gap === from || gap === from + 1 || gap < 0 || gap > rows.length) return;
            read().commit(rows[from], gap > from ? { afterId: rows[gap - 1].id } : { beforeId: rows[gap].id });
        }
        function locate(time: number, dropping = false) {
            const d = drag;
            if (!d || !d.active) return -1;
            const box = viewport!.getBoundingClientRect();
            const top = box.top + read().top;
            const bottom = box.top + viewport!.clientHeight - read().bottom;
            if (!read().enabled || read().rows !== d.rows) { cancel(); return -1; }
            if (d.x < box.left || d.x > box.right || d.y < top || d.y > bottom) {
                line.remove();
                return -1;
            }
            const speed = edgeSpeed(d.y - top, bottom - top);
            if (!dropping && speed && (speed < 0 ? viewport!.scrollTop > 0 :
                viewport!.scrollTop + viewport!.clientHeight < viewport!.scrollHeight)) {
                read().virtual?.scrollTo({ top: viewport!.scrollTop + speed * (last ? Math.min(time - last, 32) : 16) / 1000 });
                frame = requestAnimationFrame(paint);
            }
            last = time;
            let distance = Infinity;
            let gap = -1;
            let y = 0;
            for (const row of viewport!.querySelectorAll<HTMLElement>('[data-row-index]')) {
                if (row.closest('[data-table-viewport]') !== viewport) continue;
                const rect = row.getBoundingClientRect();
                const after = d.y > (rect.top + rect.bottom) / 2;
                const boundary = after ? rect.bottom : rect.top;
                const offset = Math.abs(d.y - boundary);
                if (offset >= distance) continue;
                distance = offset;
                y = boundary;
                gap = Number(row.dataset.rowIndex) + Number(after);
            }
            if (!dropping && gap >= 0) {
                line.style.top = Math.max(top, Math.min(bottom - 2, y - 1)) - root!.getBoundingClientRect().top + 'px';
                if (!line.isConnected) root!.append(line);
            }
            return gap;
        }
        function paint(time: number) {
            frame = 0;
            locate(time);
        }
        function cancel() {
            const d = drag;
            drag = undefined;
            if (d && root!.hasPointerCapture(d.pointer)) root!.releasePointerCapture(d.pointer);
            cancelAnimationFrame(frame);
            frame = last = 0;
            line.remove();
        }
        function down(event: PointerEvent) {
            const from = source(event);
            if (drag || from < 0 || event.button !== 0 || !event.isPrimary) return;
            event.preventDefault();
            root!.setPointerCapture(event.pointerId);
            drag = { pointer: event.pointerId, from, rows: read().rows, start: event.clientY, y: event.clientY, x: event.clientX, active: false };
        }
        function move(event: PointerEvent) {
            if (!drag || drag.pointer !== event.pointerId) return;
            drag.y = event.clientY;
            drag.x = event.clientX;
            if (Math.abs(drag.y - drag.start) >= 4) drag.active = true;
            if (!frame && drag.active) frame = requestAnimationFrame(paint);
        }
        function up(event: PointerEvent) {
            const d = drag;
            if (!d || d.pointer !== event.pointerId) return;
            move(event);
            const gap = locate(0, true);
            cancel();
            commit(d.rows, d.from, gap);
        }
        function key(event: KeyboardEvent) {
            if (event.key === 'Escape') { cancel(); return; }
            const from = source(event);
            if (from < 0 || !event.altKey || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            commit(read().rows, from, event.key === 'ArrowDown' ? from + 2 : from - 1);
        }
        root.addEventListener('pointerdown', down, true);
        root.addEventListener('pointermove', move);
        root.addEventListener('pointerup', up);
        root.addEventListener('pointercancel', cancel);
        root.addEventListener('lostpointercapture', cancel);
        root.ownerDocument.addEventListener('keydown', key, true);
        return () => {
            cancel();
            root.removeEventListener('pointerdown', down, true);
            root.removeEventListener('pointermove', move);
            root.removeEventListener('pointerup', up);
            root.removeEventListener('pointercancel', cancel);
            root.removeEventListener('lostpointercapture', cancel);
            root.ownerDocument.removeEventListener('keydown', key, true);
        };
    }, () => [read().enabled]);
}
