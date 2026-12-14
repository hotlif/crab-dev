import { usePdfLocale } from './locale.js';
import { bind, useId, useLayoutEffect, useRef, useState, type DOMEvent } from '@crab-dev/aot-dom';
import AutoSizer from '@crab-dev/rc-auto-sizer';
import Button from '@crab-dev/rc-button';
import Canvas, { CanvasImage, Group, Rect } from '@crab-dev/rc-canvas';
import Virtual, { type VirtualHandle } from '@crab-dev/rc-virtual';
import { bitmap, type PdfClient } from './client.js';
import type { PageInfo } from './protocol.js';
import { frameStyle, thumbnailCanvasStyle, pageListStyle, thumbStyle, thumbButtonStyle, thumbContentStyle, topSpacerStyle, bottomSpacerStyle, pageDragStatusStyle } from './styles.js';
import { THUMBNAIL_HEIGHT } from './page-selection.js';
import usePageDrag from './use-page-drag.js';
import token from './token.js';
import { useFrameBuffer, useFrameLease, type FrameBuffer } from './frame-buffer.js';

interface ThumbnailFrame { images: ImageBitmap[]; width: number; height: number }
function ThumbnailCanvas({ buffer, slot }: { buffer: FrameBuffer<ThumbnailFrame>; slot: number }) {
    const frame = () => buffer.slots[slot];
    useFrameLease(frame);
    const uploaded = useRef<number | undefined>(undefined);
    return <span className={frameStyle} data-visible={bind(() => !!frame() && frame() === buffer.front)}>
        <Canvas width={160} height={152} tabIndex={-1} onRender={() => {
            const next = frame();
            if (next && uploaded.current === next.id) buffer.present(next);
        }}>
            {bind(() => {
                const entry = frame();
                if (!entry) return null;
                const { width, height, images } = entry.data;
                return <Group>
                    <Rect x={(160 - width) / 2} y={0} width={width} height={height} fill={token.canvas.paper['background-color']} />
                    <CanvasImage src={images[0]} x={(160 - width) / 2} y={0} width={width} height={height}
                        onLoad={() => { uploaded.current = entry.id; }} onError={error => buffer.reject(entry, error)} />
                </Group>;
            }, () => [frame()])}
        </Canvas>
    </span>;
}

function Thumbnail(props: { client: PdfClient; page: PageInfo; revision: number; onError: (error: unknown) => void }) {
    const buffer = useFrameBuffer(() => props.client, () => [props.page.id, props.page.contentRevision].join(':'), async signal => {
        const { page, client, revision } = props;
        const factor = Math.min(160 / page.width, 152 / page.height);
        return { images: [await bitmap(await client.thumbnail(page, revision, factor, signal))],
            width: page.width * factor, height: page.height * factor };
    }, error => props.onError(error));
    return <span aria-hidden="true" className={thumbnailCanvasStyle}>
        <ThumbnailCanvas slot={0} buffer={buffer} /><ThumbnailCanvas slot={1} buffer={buffer} />
    </span>;
}

interface PagesPanelProps {
    client: PdfClient;
    pages: PageInfo[];
    revision: number;
    current: number;
    selected: number[];
    disabled: boolean;
    readOnly: boolean;
    onSelect: (page: number, toggle: boolean) => void;
    onSelectAll: () => void;
    onMove: (pages: number[], to: number) => void;
    onError: (error: unknown) => void;
}

export default function PagesPanel({ client, pages, revision, current, selected, disabled, readOnly, onSelect, onSelectAll, onMove, onError }: PagesPanelProps) {
    const { text } = usePdfLocale();
    const [measuredHeight, setMeasuredHeight] = useState(0);
    const [focused, setFocused] = useState(current);
    const descriptionId = useId();
    // 可变实例状态：虚拟列表定位、指针捕获及尚未挂载的键盘焦点目标。
    const gridRef = useRef<VirtualHandle>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const focusRequest = useRef<number | undefined>(undefined);
    const drag = usePageDrag({
        root: rootRef, grid: gridRef, get selected() { return selected; }, get count() { return pages.length; },
        get revision() { return revision; }, get disabled() { return disabled; }, get readOnly() { return readOnly; },
        get onSelect() { return onSelect; }, get onMove() { return onMove; },
    });
    useLayoutEffect(() => { setFocused(current); if (measuredHeight > 0) gridRef.current?.scrollToCell({ rowIndex: current }); }, () => [current, measuredHeight]);
    function focusPage(index: number) {
        setFocused(index); focusRequest.current = index;
        gridRef.current?.scrollToCell({ rowIndex: index });
        const node = rootRef.current?.querySelector<HTMLButtonElement>(`[data-page-index="${index}"]`);
        if (node) { node.focus({ preventScroll: true }); focusRequest.current = undefined; }
    }
    function keyDown(event: DOMEvent<HTMLDivElement, KeyboardEvent>) {
        if (event.isComposing) return;
        const toggle = event.ctrlKey || event.metaKey;
        const next = event.key === 'ArrowDown' ? Math.min(pages.length - 1, focused + 1) : event.key === 'ArrowUp' ? Math.max(0, focused - 1)
            : event.key === 'Home' ? 0 : event.key === 'End' ? pages.length - 1 : undefined;
        if (next !== undefined) {
            event.preventDefault(); event.stopPropagation();
            if (!disabled) { focusPage(next); if (!toggle) onSelect(next, event.shiftKey); }
        } else if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault(); event.stopPropagation(); if (!disabled) onSelect(focused, toggle || event.key === ' ');
        } else if (toggle && event.key.toLowerCase() === 'a') {
            event.preventDefault(); event.stopPropagation(); if (!disabled) onSelectAll();
        } else if (event.key === 'Escape') {
            event.preventDefault(); event.stopPropagation(); drag.cancel(); if (!disabled) onSelect(current, false);
        } else if (['Delete', 'Backspace', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
            // 页面列表不接管画布对象的移动/删除快捷键。
            event.preventDefault(); event.stopPropagation();
        }
    }
    // 按页复用缩略图的两个缓冲画布。工具栏、选区和对象变化不会重新启动图像请求。
    function PageRow({ page }: { page: PageInfo }) {
        return <div className={thumbStyle} data-page-row={page.index}
            ref={node => { if (node && focusRequest.current === page.index) { node.querySelector('button')?.focus({ preventScroll: true }); focusRequest.current = undefined; } }}
            data-drop={bind(() => drag.drop?.boundary === page.index ? 'before' : drag.drop?.boundary === pages.length && page.index === pages.length - 1 ? 'after' : undefined)}>
            <Button className={thumbButtonStyle} shape="square" role="option" aria-selected={bind(() => selected.includes(page.index))}
                appearance={bind(() => selected.includes(page.index) ? 'tonal' : 'text')} isSelected={selected.includes(page.index)} aria-current={current === page.index ? 'page' : undefined}
                aria-label={text('第 {page} 页', { page: page.index + 1 })} aria-posinset={page.index + 1} aria-setsize={pages.length} tabIndex={-1}
                data-page-index={page.index} data-draggable={!readOnly && !disabled} data-dragging={bind(() => drag.drop?.pages.includes(page.index) || undefined)}
                onFocus={() => setFocused(page.index)} onDragStart={event => event.preventDefault()} onClick={event => { if (!disabled) onSelect(page.index, event.ctrlKey || event.metaKey); }}>
                <span className={thumbContentStyle}>
                    <Thumbnail client={client} page={page} revision={revision} onError={onError} />
                    <span>{page.index + 1}</span>
                </span>
            </Button>
        </div>;
    }
    const renderPages = ([start, end]: [number, number]) => [
        <div key="top" className={topSpacerStyle} aria-hidden="true" />,
        ...pages.slice(start, end + 1).map(page => <PageRow key={page.id} page={page} />),
        <div key="bottom" className={bottomSpacerStyle} aria-hidden="true" />,
    ];
    return <div className={pageListStyle} ref={rootRef} role="listbox" aria-label={text('PDF 页面列表')} aria-multiselectable="true" aria-describedby={descriptionId}
        aria-disabled={disabled} tabIndex={0} {...drag.handlers} onKeyDown={keyDown} onFocus={event => { if (event.target === event.currentTarget && !disabled) focusPage(current); }}>
        <AutoSizer onResize={({ height }) => setMeasuredHeight(height)}>{({ width, height }) => <Virtual key="thumbnails"
        gridRef={gridRef}
        viewportWidth={width} viewportHeight={height}
        gridTemplateColumns={[width]} gridTemplateRows={{ count: pages.length, itemSize: THUMBNAIL_HEIGHT }} overscanRowCount={1}
        renderRows={renderPages} />}</AutoSizer>
        <span id={descriptionId} className={pageDragStatusStyle} role="status">{bind(() => drag.drop ? `${text('正在移动 {count} 页', { count: drag.drop.pages.length })}${drag.drop.boundary === undefined ? text('，移回列表后放置') : drag.drop.boundary === pages.length ? text('，放到文档末尾') : text('，放到第 {page} 页前', { page: drag.drop.boundary + 1 })}${text('，Esc 取消')}` : text('点击选页，Ctrl 或 Command 点击多选，拖拽排序。方向键浏览，空格切换选择。'))}</span>
    </div>;
}
