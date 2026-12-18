import { css } from '@crab-dev/css';
import { useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import { ROW_BG_VAR } from './rowBg.js';
import token from './token.js';

const layerStyle = css`
    position: absolute;
    inset-inline: 0;
    overflow: hidden;
    z-index: 9;
    pointer-events: none;
    transition: opacity ${token.motion.rows.transition};
    & > div { position: absolute; left: 0; }
    @media (prefers-reduced-motion: reduce) { transition: none; }
`;

const movingRowsStyle = css`
    & > [data-row-index] {
        background-color: var(${ROW_BG_VAR}, ${token.cell['background-color']});
    }
`;

export type PrepareRowMotion = (resolve?: () => 'sort' | 'expand' | null) => void;

interface Props {
    prepare: { current: PrepareRowMotion | null };
    top: number;
    bottom: number;
}

// 按带类型的行 ID 复用节点。只读当前表格的直接数据行，排除表头、合计和嵌套表格。
function visibleRows(viewport: HTMLElement, layer: HTMLElement, exits?: Map<number, HTMLElement>) {
    const bounds = layer.getBoundingClientRect();
    const rows = new Map<HTMLElement, { index: number; top: number; opacity: number }>();
    for (const row of viewport.querySelectorAll<HTMLElement>(':scope > :is([data-row-index], [data-table-detail], [data-table-group-row])')) {
        const rect = row.getBoundingClientRect();
        if (rect.bottom <= bounds.top || rect.top >= bounds.bottom) continue;
        rows.set(row, { index: rows.size, top: rect.top - bounds.top, opacity: Number(getComputedStyle(row).opacity) });
    }
    // 连点排序时，等待入场的行仍是透明的。每个位置沿用当前更清晰的那一行，避免闪空或叠加多轮副本。
    if (exits?.size) {
        const current = [...rows.keys()];
        for (const [index, visual] of exits) {
            const row = current[index];
            const opacity = Number(getComputedStyle(visual).opacity);
            if (opacity <= (rows.get(row)?.opacity ?? 0)) continue;
            const rect = visual.getBoundingClientRect();
            if (rect.bottom <= bounds.top || rect.top >= bounds.bottom) continue;
            rows.delete(row);
            rows.set(visual, { index, top: rect.top - bounds.top, opacity });
        }
    }
    return rows;
}

// 退场层只复用行和单元格的排版与文字，不挂载第二份编辑器、控件、ID 或事件监听。
function leavingRow(row: HTMLElement) {
    const copy = (source: HTMLElement) => {
        const box = source.ownerDocument.createElement('div');
        box.className = source.className;
        box.style.cssText = source.style.cssText;
        box.dir = source.dir;
        return box;
    };
    const visual = copy(row);
    for (const cell of row.querySelectorAll<HTMLElement>(':scope > div')) {
        const content = copy(cell);
        content.textContent = cell.textContent;
        visual.append(content);
    }
    return visual;
}

interface Snapshot {
    viewport: HTMLElement;
    rows: ReturnType<typeof visibleRows>;
    duration: number;
    easing: string;
}

// DOM 变更前读取上一帧的实际位置，布局提交后再采样终点。
export default function SortMotion(props: Props) {
    const layerRef = useRef<HTMLDivElement>(null);
    const exits = new Map<number, HTMLElement>();
    let cancel: (() => void) | undefined;
    function measure(): Snapshot | null {
        const layer = layerRef.current;
        const viewport = layer?.parentElement?.querySelector<HTMLElement>('[data-table-viewport]');
        const win = layer?.ownerDocument.defaultView;
        if (!layer || !viewport || !win || typeof layer.animate !== 'function'
            || win.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
        const style = win.getComputedStyle(layer);
        const time = style.transitionDuration;
        const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
        if (!(duration > 0)) return null;
        return { viewport, rows: visibleRows(viewport, layer, exits), duration, easing: style.transitionTimingFunction };
    }

    function play(layer: HTMLElement, { viewport, rows, duration, easing }: Snapshot, expanding: boolean) {
        const next = visibleRows(viewport, layer);
        const animations: Animation[] = [];
        const media = layer.ownerDocument.defaultView!.matchMedia('(prefers-reduced-motion: reduce)');
        if (media.matches) return;
        // 只按可见行错开，超高视口压缩间隔。旧行先退场，最后一行也在一个动效周期内开始。
        const intervals = Math.max(1, Math.max(rows.size, next.size) - 1);
        const stagger = Math.min(12, duration * 0.8 / intervals);
        for (const [row, position] of next) {
            const from = rows.get(row);
            if (from?.top === position.top && from.opacity === position.opacity) continue;
            if (expanding) {
                // Move retained rows from their last painted position. Clip the
                // detail itself without recomputing the whole virtual axis per frame.
                const detail = row.hasAttribute('data-table-detail');
                const offset = from ? from.top - position.top : -6;
                animations.push(row.animate([
                    { translate: `0 ${offset}px`, opacity: from?.opacity ?? 0,
                        clipPath: detail && !from ? 'inset(0 0 100% 0)' : 'inset(0)' },
                    { translate: '0 0', opacity: position.opacity, clipPath: 'inset(0)' },
                ], { duration, easing }));
                continue;
            }
            const start = from ? `translateY(${from.top - position.top}px)` : 'translateY(150%)';
            const delay = from ? 0 : position.index * stagger + duration * 0.15;
            animations.push(row.animate([
                { transform: start, opacity: from?.opacity ?? 0 },
                { transform: 'none', opacity: position.opacity },
            ], { duration, delay, easing, fill: 'backwards' }));
        }
        for (const [row, from] of rows) {
            if (next.has(row) || !from.opacity) continue;
            const visual = row.hasAttribute('role') ? leavingRow(row) : row;
            visual.style.top = `${from.top}px`;
            exits.set(from.index, visual);
            layer.append(visual);
            if (expanding) {
                animations.push(visual.animate([
                    { opacity: from.opacity, clipPath: 'inset(0)' },
                    { opacity: 0, clipPath: 'inset(0 0 100% 0)' },
                ], { duration: duration * 0.9, easing, fill: 'both' }));
                continue;
            }
            animations.push(visual.animate([
                { opacity: from.opacity, transform: 'none' },
                { opacity: 0, transform: 'translateY(-100%)' },
            ], { duration: duration * 0.75, delay: from.index * stagger, easing, fill: 'both' }));
        }
        if (!animations.length) return;
        layer.scrollLeft = viewport.scrollLeft;
        viewport.classList.add(movingRowsStyle);
        const stop = () => {
            viewport.removeEventListener('scroll', stop);
            media.removeEventListener('change', stop);
            for (const animation of animations) animation.cancel();
            viewport.classList.remove(movingRowsStyle);
            exits.clear();
            layer.replaceChildren();
            cancel = undefined;
        };
        cancel = stop;
        viewport.addEventListener('scroll', stop);
        media.addEventListener('change', stop);
        void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
            if (cancel === stop) stop();
        });
    }

    // The virtual viewport may reconcile before its sibling motion layer.
    // Capture on activation, while the old rows are still mounted.
    let captured: Snapshot | null = null;
    useLayoutEffect(() => {
        const handle = props.prepare;
        handle.current = resolve => {
            if (captured) return;
            const before = measure();
            if (!before) return;
            captured = before;
            // Wait for the state update and the virtual window's layout effects.
            queueMicrotask(() => queueMicrotask(() => {
                const layer = layerRef.current;
                if (captured !== before || !layer) return;
                captured = null;
                const kind = resolve ? resolve() : 'expand';
                if (!kind) return;
                cancel?.();
                play(layer, before, kind === 'expand');
            }));
        };
        return () => { handle.current = null; captured = null; cancel?.(); };
    }, []);
    useLayoutEffect(() => () => cancel?.(), () => [props.top, props.bottom]);
    return <div className={layerStyle} ref={layerRef} aria-hidden inert dir="ltr"
        style={{ top: `${props.top}px`, bottom: `${props.bottom}px` }} />;
}
