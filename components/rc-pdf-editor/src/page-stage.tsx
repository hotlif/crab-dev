import { bind, useCell, useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import Canvas, { CanvasImage, Group, Rect, Text, Transformer, Viewport, SEMANTIC_CANVAS_PALETTE } from '@crab-dev/rc-canvas';
import type { ViewportState } from '@crab-dev/rc-canvas';
import { bitmap, type PdfClient } from './client.js';
import type { Bounds, Drawing, PageInfo, PdfObject, ShapeStyle, Transform } from './protocol.js';
import token from './token.js';
import type { EditorTool } from './drawing.js';
import DrawingSurface from './drawing-surface.js';
import DrawingPreview from './drawing-preview.js';
import { useFrameBuffer, useFrameLease, type FrameBuffer } from './frame-buffer.js';
import { frameStyle, renderRetryStyle } from './styles.js';
import { usePdfLocale } from './locale.js';

export interface TextPreview { text: string; fontSize: number; family: string; color: string }
interface Presentation { transform?: Transform; preview?: TextPreview; viewport: ViewportState }
interface PageFrame { images: ImageBitmap[]; page: PageInfo; objects: PdfObject[]; selected?: PdfObject; bounds?: Bounds; initial: Presentation }
interface SubmittedTransform extends Presentation { owner: PdfClient; page: number; version: number; object: number }
export interface StageProps {
    retryLabel?: string;
    client: PdfClient; page: PageInfo; revision: number;
    selected: PdfObject | undefined; transform: Transform | undefined; preview?: TextPreview;
    viewport: ViewportState; width: number; height: number; disabled: boolean;
    /** 连续预览按页面稳定标识计算位置，旧帧在滚动时也跟随页面移动。 */
    pageViewport?: (page: PageInfo) => ViewportState;
    wheelZoom?: boolean;
    tool: EditorTool; drawingStyle: ShapeStyle;
    onDraw: (drawing: Drawing) => Promise<boolean>;
    onSelect: (object?: PdfObject) => void; onTransform: (value: Transform) => void; onCommit: (value: Transform) => Promise<boolean>;
    onViewport: (value: ViewportState) => void; onError: (error: unknown) => void;
    onPending: (pending: boolean) => void; onPresented: (page: PageInfo, objects: PdfObject[]) => void;
}

function FrameCanvas(props: {
    slot: number; buffer: FrameBuffer<PageFrame>; stage: StageProps; drawing?: Drawing;
    submittedTransform?: SubmittedTransform; onCommit: (transform: Transform) => Promise<boolean>;
}) {
    const frame = () => props.buffer.slots[props.slot];
    const visible = () => !!frame() && frame() === props.buffer.front;
    const live = () => !!frame() && (frame() === props.buffer.back || visible() && props.buffer.ready);
    const interactive = () => live() && visible() && !props.stage.disabled && !props.submittedTransform;
    useFrameLease(frame);
    // 只将同一帧已经上传的纹理计入交接，复用槽位时不沿用前一次绘制的进度。
    const uploaded = useRef({ id: 0, count: 0 });
    const last = useRef<Presentation | undefined>(undefined);
    useLayoutEffect(() => {
        const value = frame();
        if (value && live()) last.current = {
            transform: props.stage.transform, preview: props.stage.preview,
            viewport: props.stage.pageViewport ? value.data.initial.viewport : props.stage.viewport,
        };
    });
    const present = () => {
        const value = frame();
        if (value && props.buffer.back === value && uploaded.current.id === value.id
            && uploaded.current.count >= value.data.images.length) props.buffer.present(value);
    };

    return <div className={frameStyle} data-visible={bind(visible)}
        data-page-frame={bind(() => frame()?.data.page.contentRevision)} inert={bind(() => !interactive())}
        onPointerDownCapture={event => { if (!interactive()) { event.preventDefault(); event.stopPropagation(); } }}>
        <Canvas palette={SEMANTIC_CANVAS_PALETTE} width={bind(() => Math.max(1, props.stage.width))}
            height={bind(() => Math.max(1, props.stage.height))} tabIndex={-1} onRender={present}
            onEmptyClick={() => { if (interactive() && props.stage.tool === 'select') props.stage.onSelect(); }}>
            {bind(() => {
                const entry = frame();
                if (!entry) return null;
                const { page, images, selected, bounds, initial } = entry.data;
                const presentation = (): Presentation => {
                    const held = props.submittedTransform;
                    if (held?.owner === entry.owner && held.page === page.id && held.version === page.contentRevision
                        && held.object === selected?.index) return held;
                    return live() ? props.stage : last.current ?? initial;
                };
                const view = () => props.stage.pageViewport?.(page) ?? presentation().viewport;
                const position = (): Transform => presentation().transform ?? { ...selected!.bounds, rotation: 0 };
                const upload = () => {
                    const previous = uploaded.current;
                    uploaded.current = { id: entry.id, count: previous.id === entry.id ? previous.count + 1 : 1 };
                };
                const error = (cause: Error) => props.buffer.reject(entry, cause);
                const selecting = () => props.stage.tool === 'select';
                return <Viewport zoom={bind(() => view().zoom)} panX={bind(() => view().panX)} panY={bind(() => view().panY)}
                    onViewportChange={value => props.stage.onViewport(value)} minZoom={0.1} maxZoom={8}
                    pannable={bind(() => interactive() && (props.stage.tool === 'pan' || selecting()))}
                    zoomable={bind(() => interactive() && !props.drawing && (props.stage.wheelZoom ?? true))}>
                    <Rect x={0} y={0} width={page.width} height={page.height} fill={token.canvas.paper['background-color']} />
                    <CanvasImage src={images[0]} x={0} y={0} width={page.width} height={page.height} zIndex={1} onLoad={upload} onError={error} />
                    {selected && bounds && <>
                        <Group x={bind(() => position().x + position().width / 2)} y={bind(() => position().y + position().height / 2)}
                            rotation={bind(() => position().rotation)} zIndex={2}>
                            <CanvasImage src={images[1]} x={bind(() => -position().width / 2 + (bounds.x - selected.bounds.x) * position().width / selected.bounds.width)}
                                y={bind(() => -position().height / 2 + (bounds.y - selected.bounds.y) * position().height / selected.bounds.height)}
                                width={bind(() => bounds.width * position().width / selected.bounds.width)}
                                height={bind(() => bounds.height * position().height / selected.bounds.height)}
                                opacity={bind(() => presentation().preview ? 0 : 1)} onLoad={upload} onError={error} />
                            {bind(() => {
                                const preview = presentation().preview;
                                return preview && <Text key="preview" x={-position().width / 2} y={-position().height / 2}
                                    fontFamily={preview.family} fontSize={preview.fontSize} fill={preview.color}>{preview.text}</Text>;
                            })}
                        </Group>
                        <CanvasImage src={images[2]} x={0} y={0} width={page.width} height={page.height} zIndex={3} onLoad={upload} onError={error} />
                        {bind(() => selecting() && <Transformer x={bind(() => position().x)} y={bind(() => position().y)} width={bind(() => position().width)}
                            height={bind(() => position().height)} rotation={bind(() => position().rotation)} minWidth={1} minHeight={1}
                            handleSize={bind(() => 10 / view().zoom)} selectionStrokeWidth={bind(() => 1.5 / view().zoom)} zIndex={1000000}
                            onChange={value => { if (interactive()) props.stage.onTransform(value); }}
                            onChangeEnd={value => { if (interactive()) void props.onCommit(value); }} />, () => [selecting()])}
                    </>}
                    {bind(() => interactive() && selecting() && entry.data.objects.filter(object => !object.reason).map(object =>
                        <Rect key={object.index} {...object.bounds} zIndex={10 + object.index} fill="transparent" cursor="pointer"
                            onClick={() => props.stage.onSelect(object)} />), () => [interactive(), selecting()])}
                    {bind(() => props.drawing && <DrawingPreview drawing={props.drawing} />, () => [props.drawing])}
                </Viewport>;
            }, () => [frame()])}
        </Canvas>
    </div>;
}

export default function PageStage(props: StageProps) {
    const { text } = usePdfLocale();
    const [submitted, setSubmitted] = useCell<{ drawing: Drawing; owner: PdfClient; page: number; version: number } | undefined>(undefined);
    const [submittedTransform, setSubmittedTransform] = useCell<SubmittedTransform | undefined>(undefined);
    const scale = () => Math.max(1, Math.ceil(props.viewport.zoom * Math.min(globalThis.devicePixelRatio || 1, 2)));
    const selection = () => props.selected && !props.selected.reason ? props.selected.index : undefined;
    const key = () => [props.page.id, props.page.contentRevision, scale(), selection() ?? 'page'].join(':');
    const buffer = useFrameBuffer<PageFrame>(() => props.client, key, async signal => {
        const objectIndex = selection();
        const result = await props.client.frame(props.page, props.revision, scale(), objectIndex, signal);
        const images: ImageBitmap[] = [];
        try {
            for (const pixels of result.layers ? [result.layers.below, result.layers.selected, result.layers.above] : [result.image]) images.push(await bitmap(pixels));
            return { images, page: result.info, objects: result.objects, selected: result.layers ? result.objects.find(object => object.index === objectIndex) : undefined,
                bounds: result.layers?.bounds, initial: { transform: props.transform, preview: props.preview, viewport: props.viewport } };
        } catch (error) { images.forEach(image => image.close()); throw error; }
    }, error => props.onError(error));
    const pending = (value: boolean) => props.onPending(value);
    useLayoutEffect(() => {
        if (buffer.ready || buffer.failed) { pending(false); return; }
        // 缓存帧通常下一次绘制即就绪；只有持续等待才显示加载反馈。
        const timer = setTimeout(() => pending(true), 150);
        return () => { clearTimeout(timer); pending(false); };
    }, () => [key(), buffer.ready, buffer.failed]);
    useLayoutEffect(() => {
        if (buffer.ready && buffer.front) {
            props.onPresented(buffer.front.data.page, buffer.front.data.objects);
            setSubmitted(previous => previous && (previous.owner !== buffer.front!.owner || previous.page !== buffer.front!.data.page.id || previous.version !== buffer.front!.data.page.contentRevision) ? undefined : previous);
            setSubmittedTransform(previous => previous && (previous.owner !== buffer.front!.owner || previous.page !== buffer.front!.data.page.id
                || previous.version !== buffer.front!.data.page.contentRevision || previous.object !== buffer.front!.data.selected?.index) ? undefined : previous);
        }
    }, () => [buffer.front, buffer.ready]);
    async function commitTransform(transform: Transform): Promise<boolean> {
        const objectIndex = selection();
        if (objectIndex === undefined) return false;
        // 在松手事件中记录最终尺寸，不依赖上层草稿或被动 effect 的同步时机。
        const value: SubmittedTransform = { owner: props.client, page: props.page.id, version: props.page.contentRevision, object: objectIndex,
            transform, preview: props.preview, viewport: props.viewport };
        setSubmittedTransform(value);
        try {
            const success = await props.onCommit(transform);
            if (!success) setSubmittedTransform(previous => previous === value ? undefined : previous);
            return success;
        } catch (error) {
            setSubmittedTransform(previous => previous === value ? undefined : previous);
            props.onError(error); return false;
        }
    }
    return <DrawingSurface tool={props.tool} style={props.drawingStyle} disabled={bind(() => props.disabled || !buffer.ready || !!submitted() || !!submittedTransform())}
        page={props.page} revision={props.revision} viewport={props.viewport} width={props.width} height={props.height}
        onDraw={drawing => {
            const value = { drawing, owner: props.client, page: props.page.id, version: props.page.contentRevision };
            setSubmitted(value);
            void props.onDraw(drawing).then(success => { if (!success) setSubmitted(previous => previous === value ? undefined : previous); });
        }}>
        {drawing => <FrameStack key="frames" stage={props} drawing={drawing} buffer={buffer}
            submitted={submitted} submittedTransform={submittedTransform} onCommit={commitTransform}
            retryLabel={props.retryLabel ?? text('重试页面渲染')} />}
    </DrawingSurface>;
}

function FrameStack(props: {
    stage: StageProps; buffer: FrameBuffer<PageFrame>; drawing?: Drawing; retryLabel: string;
    submitted: () => { drawing: Drawing; owner: PdfClient; page: number; version: number } | undefined;
    submittedTransform: () => SubmittedTransform | undefined; onCommit: (transform: Transform) => Promise<boolean>;
}) {
    const preview = (slot: number) => {
        const frame = props.buffer.front;
        if (!frame || frame.slot !== slot) return undefined;
        const value = props.submitted();
        return props.drawing ?? (value?.owner === frame.owner && value.page === frame.data.page.id
            && value.version === frame.data.page.contentRevision ? value.drawing : undefined);
    };
    return <>
        {[0, 1].map(slot => <FrameCanvas key={slot} slot={slot} stage={props.stage} buffer={props.buffer}
            drawing={bind(() => preview(slot))} submittedTransform={bind(props.submittedTransform)} onCommit={props.onCommit} />)}
        {bind(() => props.buffer.failed && <Button className={renderRetryStyle} onClick={props.buffer.retry}>{props.retryLabel}</Button>,
            () => [props.buffer.failed])}
    </>;
}
