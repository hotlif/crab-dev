import { bind } from '@crab-dev/aot-dom';
import CanvasOverlay from '../overlay.js';
import Group from '../shapes/group.js';
import { CanvasContext, type CanvasContextValue } from '../context/canvas-context.js';
import { makeScaleMat3, makeTranslateMat3 } from '../math/matrix.js';
import { afterEach, beforeEach, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen } from '@crab-dev/wake/test/dom';
import { useState, useContext, useEffect } from '@crab-dev/aot-dom';
import { flushSync } from '@crab-dev/aot-dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Canvas from '../canvas.js';
import Text from '../shapes/text.js';
import { createWebGL2Mock } from './__mocks__/webgl-mock.js';

const originalOffscreenCanvas = Object.getOwnPropertyDescriptor(globalThis, 'OffscreenCanvas');

beforeEach(() => {
    const gl = createWebGL2Mock();
    mock.spyOn(HTMLCanvasElement.prototype, 'getContext').implement(((type: string) => type === 'webgl2' ? gl : null) as typeof HTMLCanvasElement.prototype.getContext);
    // DOM 环境没有 WebGL/OffscreenCanvas；保留真实 Canvas 命中与编辑流程，仅替换绘制平台。
    const context = {
        font: '', fillStyle: '', scale: mock.fn(),
        fillRect: mock.fn(), fillText: mock.fn(),
        measureText: mock.fn(() => ({ width: 80 })),
        getImageData: mock.fn((_x: number, _y: number, width: number, height: number) => ({
            data: new Uint8Array(width * height * 4).fill(200),
        })),
    };
    (globalThis as Record<string, unknown>).OffscreenCanvas = class {
        constructor(public width: number, public height: number) { }
        getContext() { return context; }
    };
    // 不调度渲染循环；双击检测固定时钟，避免测试机器速度改变 300ms 阈值。
    mock.spyOn(globalThis, 'requestAnimationFrame').implement(() => 1);
    mock.spyOn(globalThis, 'cancelAnimationFrame').implement(() => { });
    mock.spyOn(performance, 'now').implement(() => 0);
});

afterEach(() => {
    mock.restoreAll();
    if (originalOffscreenCanvas) Object.defineProperty(globalThis, 'OffscreenCanvas', originalOffscreenCanvas);
    else delete (globalThis as Record<string, unknown>).OffscreenCanvas;
});

async function doubleClickText(container: HTMLElement) {
    const canvas = container.querySelector('canvas')!;
    // Wake DOM 不提供布局测量；只为本画布实例提供与 width/height 一致的矩形。
    Object.defineProperty(canvas, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({
            x: 0, y: 0, left: 0, top: 0, right: 320, bottom: 160, width: 320, height: 160,
            toJSON: () => ({ x: 0, y: 0, width: 320, height: 160 }),
        }),
    });
    // Canvas 依据两轮真实 pointer down/up 分派双击，不能直接触发 Text 内部 setter。
    for (let click = 0; click < 2; click += 1) {
        await fireEvent(canvas, new globalThis.PointerEvent('pointerdown', {
            bubbles: true, clientX: 24, clientY: 34, pointerId: 1, button: 0,
        }));
        await fireEvent(canvas, new globalThis.PointerEvent('pointerup', {
            bubbles: true, clientX: 24, clientY: 34, pointerId: 1, button: 0,
        }));
    }
}

describe('Canvas Text inline editor', () => {
    it('动态节点标签可排版，更新后双击显示最新的多行文本', async () => {
        function Scene({ label }: { label: string }) {
            return <Canvas width={320} height={160}>
                <Text x={20} y={30} mode="auto" maxWidth={100} editable>{label}</Text>
            </Canvas>;
        }
        const view = await renderComponent(Scene, { label: '进水监测' });
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox') as HTMLTextAreaElement;
        expect(editor.value).toBe('进水监测');
        await fireEvent.keyDown(editor, { key: 'Escape' });
        await view.updateProps({ label: '班次复核\n待确认' });
        await doubleClickText(view.container);
        expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('班次复核\n待确认');
    });

    it('双击图元后使用默认中文名称，并聚焦选中原文', async () => {
        const view = await render(<Canvas width={320} height={160}><Text x={20} y={30} editable>原始文本</Text></Canvas>);
        expect(screen.queryByRole('textbox')).toBeNull();
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' }) as HTMLTextAreaElement;
        expect(document.activeElement).toBe(editor);
        expect(editor.value).toBe('原始文本');
        expect(editor.selectionStart).toBe(0);
        expect(editor.selectionEnd).toBe(editor.value.length);
    });

    it('默认名称继承最近英文 Provider，原生编辑器仍挂载于 Canvas 容器', async () => {
        const view = await render(<ConfigProvider locale="zh-CN"><ConfigProvider locale="en-US">
            <Canvas width={320} height={160}><Text x={20} y={30} editable>Original text</Text></Canvas>
        </ConfigProvider></ConfigProvider>);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: 'Edit canvas text' });
        expect(view.container.querySelector('canvas')?.parentElement?.contains(editor)).toBe(true);
    });

    it('editorLabel 优先于默认名称，空白名称回退到本地化名称', async () => {
        const view = await renderComponent((props: { label: string }) => <ConfigProvider locale="en-US"><Canvas width={320} height={160}>
            <Text x={20} y={30} editable editorLabel={bind(() => props.label)}>Node</Text>
        </Canvas></ConfigProvider>, { label: "流程节点标题" });
        await doubleClickText(view.container);
        expect(screen.getByRole('textbox', { name: '流程节点标题' })).toBeTruthy();
        await view.updateProps({ label: "   " });
        expect(screen.getByRole('textbox', { name: 'Edit canvas text' })).toBeTruthy();
    });

    it('语言更新保留编辑器、草稿和已有光标选区', async () => {
        const view = await renderComponent((props: { locale: "zh-CN" | "en-US" }) => <ConfigProvider locale={bind(() => props.locale)}><Canvas width={320} height={160}>
            <Text x={20} y={30} editable>原文</Text>
        </Canvas></ConfigProvider>, { locale: "zh-CN" });
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' }) as HTMLTextAreaElement;
        await fireEvent.input(editor, { target: { value: '草稿 draft' } });
        editor.setSelectionRange(2, 4);
        await view.updateProps({ locale: "en-US" });
        expect(screen.getByRole('textbox', { name: 'Edit canvas text' })).toBe(editor);
        expect(document.activeElement).toBe(editor);
        expect(editor.value).toBe('草稿 draft');
        expect(editor.selectionStart).toBe(2);
        expect(editor.selectionEnd).toBe(4);
    });

    it('Enter 每次编辑提交一次，关闭编辑器并把焦点交还画布', async () => {
        const onEdit = mock.fn();
        const view = await render(<Canvas width={320} height={160}><Text x={20} y={30} editable onEdit={onEdit}>原文</Text></Canvas>);
        const canvasContainer = view.container.querySelector('canvas')!.parentElement;
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.input(editor, { target: { value: '已修改' } });
        await fireEvent.keyDown(editor, { key: 'Enter' });
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onEdit).toHaveBeenCalledWith('已修改');
        expect(screen.queryByRole('textbox')).toBeNull();
        expect(document.activeElement).toBe(canvasContainer);

        await doubleClickText(view.container);
        const nextEditor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.input(nextEditor, { target: { value: '再次编辑' } });
        await fireEvent.keyDown(nextEditor, { key: 'Enter' });
        expect(onEdit).toHaveBeenCalledTimes(2);
        expect(onEdit).toHaveBeenCalledWith('再次编辑');
        expect(document.activeElement).toBe(canvasContainer);
    });

    it('失焦提交一次，Shift+Enter 不提前提交', async () => {
        const onEdit = mock.fn();
        const view = await render(<><Canvas width={320} height={160}>
            <Text x={20} y={30} editable onEdit={onEdit}>原文</Text>
        </Canvas><button>下一步</button></>);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.keyDown(editor, { key: 'Enter', shiftKey: true });
        expect(onEdit).not.toHaveBeenCalled();
        expect(screen.getByRole('textbox', { name: '编辑画布文本' })).toBe(editor);
        await fireEvent.input(editor, { target: { value: '第一行\n第二行' } });
        const nextButton = screen.getByRole('button', { name: '下一步' });
        flushSync(() => { nextButton.focus(); });
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onEdit).toHaveBeenCalledWith('第一行\n第二行');
        expect(screen.queryByRole('textbox')).toBeNull();
        expect(document.activeElement).toBe(nextButton);
    });

    it('onEdit 主动移焦引发 blur 时仍只提交一次且不抢回焦点', async () => {
        const onEdit = mock.fn(() => { screen.getByRole('button', { name: '下一步' }).focus(); });
        const view = await render(<><Canvas width={320} height={160}>
            <Text x={20} y={30} editable onEdit={onEdit}>原文</Text>
        </Canvas><button>下一步</button></>);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.input(editor, { target: { value: '移焦提交' } });
        await fireEvent.keyDown(editor, { key: 'Enter' });
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onEdit).toHaveBeenCalledWith('移焦提交');
        expect(screen.queryByRole('textbox')).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole('button', { name: '下一步' }));
    });

    it('onEdit 同步卸载画布后不尝试恢复到已移除的容器', async () => {
        const onEdit = mock.fn();
        function UnmountOnCommit() {
            const [mounted, setMounted] = useState(true);
            return bind(() => mounted ? <Canvas width={320} height={160}>
                <Text x={20} y={30} editable onEdit={value => {
                    onEdit(value);
                    flushSync(() => { setMounted(false); });
                }}>原文</Text>
            </Canvas> : <button>完成</button>, () => [mounted]);
        }
        const view = await render(<UnmountOnCommit />);
        const canvasContainer = view.container.querySelector('canvas')!.parentElement!;
        const onCanvasFocus = mock.fn();
        canvasContainer.addEventListener('focus', onCanvasFocus);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.keyDown(editor, { key: 'Enter' });
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(canvasContainer.isConnected).toBe(false);
        expect(onCanvasFocus).not.toHaveBeenCalled();
        expect(document.activeElement).not.toBe(canvasContainer);
        expect(screen.queryByRole('textbox')).toBeNull();
        expect(screen.getByRole('button', { name: '完成' })).toBeTruthy();
    });

    it('Escape 取消草稿，不通知 onEdit 或 Canvas 键盘处理器', async () => {
        const onEdit = mock.fn();
        const onKeyDown = mock.fn();
        const view = await render(<Canvas width={320} height={160} onKeyDown={onKeyDown}>
            <Text x={20} y={30} editable onEdit={onEdit}>原文</Text>
        </Canvas>);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.input(editor, { target: { value: '不保存的草稿' } });
        await fireEvent.keyDown(editor, { key: 'Escape' });
        expect(onEdit).not.toHaveBeenCalled();
        expect(onKeyDown).not.toHaveBeenCalled();
        expect(screen.queryByRole('textbox')).toBeNull();
        expect(document.activeElement).toBe(view.container.querySelector('canvas')!.parentElement);
    });

    it('输入法组合态的 Enter 和 Escape 留给输入法，不提交或关闭编辑器', async () => {
        const onEdit = mock.fn();
        const onKeyDown = mock.fn();
        const view = await render(<Canvas width={320} height={160} onKeyDown={onKeyDown}>
            <Text x={20} y={30} editable onEdit={onEdit}>原文</Text>
        </Canvas>);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        await fireEvent.input(editor, { target: { value: '拼音候选' } });
        for (const key of ['Enter', 'Escape']) {
            const event = new globalThis.KeyboardEvent('keydown', {
                key, bubbles: true, cancelable: true, isComposing: true,
            });
            await fireEvent(editor, event);
            expect(event.defaultPrevented).toBe(false);
            expect(screen.getByRole('textbox', { name: '编辑画布文本' })).toBe(editor);
            expect(document.activeElement).toBe(editor);
        }
        expect(onEdit).not.toHaveBeenCalled();
        expect(onKeyDown).not.toHaveBeenCalled();
        await fireEvent.keyDown(editor, { key: 'Enter' });
        expect(onEdit).toHaveBeenCalledTimes(1);
        expect(onEdit).toHaveBeenCalledWith('拼音候选');
        expect(document.activeElement).toBe(view.container.querySelector('canvas')!.parentElement);
    });

    it('输入法结束时 isComposing 已复位但 keyCode=229 的 Enter 不提前提交', async () => {
        const onEdit = mock.fn();
        const view = await render(<Canvas width={320} height={160}>
            <Text x={20} y={30} editable onEdit={onEdit}>原文</Text>
        </Canvas>);
        await doubleClickText(view.container);
        const editor = screen.getByRole('textbox', { name: '编辑画布文本' });
        const event = new globalThis.KeyboardEvent('keydown', {
            key: 'Enter', keyCode: 229, bubbles: true, cancelable: true, isComposing: false,
        });
        await fireEvent(editor, event);
        expect(event.defaultPrevented).toBe(false);
        expect(onEdit).not.toHaveBeenCalled();
        expect(screen.getByRole('textbox', { name: '编辑画布文本' })).toBe(editor);
        expect(document.activeElement).toBe(editor);
    });
});

describe('adaptive text environment', () => {
    it('refreshes settled zoom and DPR, ignores pan, and releases subscriptions on unmount', async () => {
        let context: CanvasContextValue | undefined;
        function Probe() {
            const value = useContext(CanvasContext);
            useEffect(() => { context = value; });
            return null;
        }
        const scene = (props: { n: number }) => <Canvas width={320} height={160} dpr={bind(() => props.n)}>
            <Text x={20} y={30} mode="auto">商品模型 products</Text><Probe />
        </Canvas>;
        const view = await renderComponent(scene, { n: 1 });
        const read = () => [...context!.commandMapRef.current.values()].find(command => command.kind === 'bitmap-text');
        const first = read();
        expect(first?.kind).toBe('bitmap-text');
        const upload = mock.spyOn(context!, 'uploadGlyph');
        context!.setViewMatrix(makeScaleMat3(1.5, 1.5)); context!.setViewMatrix(makeScaleMat3(2, 2));
        await Promise.resolve();
        flushSync();
        expect(upload).not.toHaveBeenCalled();
        await new Promise(resolve => setTimeout(resolve, 130));
        await Promise.resolve();
        flushSync();
        expect(upload).toHaveBeenCalledTimes(1);
        const zoomed = read();
        if (first?.kind !== 'bitmap-text' || zoomed?.kind !== 'bitmap-text') throw new Error('Expected bitmap text');
        expect(zoomed.glyphKey).not.toBe(first.glyphKey);
        expect(zoomed.glyphWidth).toBe(first.glyphWidth);
        expect(zoomed.glyphHeight).toBe(first.glyphHeight);
        expect(zoomed.rasterWidth).toBeDefined();
        expect(zoomed.rasterHeight).toBeDefined();
        expect(zoomed.rasterWidth! * 2).toBeCloseTo(Math.round(zoomed.rasterWidth! * 2), 8);
        await view.updateProps({ n: 2 });
        expect(upload).toHaveBeenCalledTimes(2);
        const pan = makeScaleMat3(2, 2); pan[6] = 40;
        context!.setViewMatrix(pan); await new Promise(resolve => setTimeout(resolve, 130));
        await Promise.resolve();
        flushSync();
        expect(upload).toHaveBeenCalledTimes(2);
        await view.unmount();
        expect(context!.commandMapRef.current.size).toBe(0);
        context!.setViewMatrix(makeTranslateMat3(0, 0)); await new Promise(resolve => setTimeout(resolve, 130));
        await Promise.resolve();
        flushSync();
        expect(upload).toHaveBeenCalledTimes(2);
    });
});

it('adaptive text follows Group scale, SDF fallback and loaded font invalidation', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(document, 'fonts');
    const fonts = Object.assign(new EventTarget(), { ready: Promise.resolve() });
    Object.defineProperty(document, 'fonts', { configurable: true, value: fonts });
    let context: CanvasContextValue | undefined;
    function Probe() {
        const value = useContext(CanvasContext);
        useEffect(() => { context = value; });
        return null;
    }
    const scene = (props: { n: number }) => <Canvas width={320} height={160}>
        <Group scaleX={bind(() => props.n)} scaleY={bind(() => props.n)}><Text x={20} y={30} mode="auto" fontWeight={600}>products</Text></Group><Probe />
    </Canvas>;
    try {
        const view = await renderComponent(scene, { n: 1 });
        const read = () => [...context!.commandMapRef.current.values()].find(command => command.kind === 'bitmap-text' || command.kind === 'sdf-text')!;
        const first = read();
        await view.updateProps({ n: 2 });
        const second = read();
        if (first.kind !== 'bitmap-text' || second.kind !== 'bitmap-text') throw new Error('Expected adaptive bitmap');
        expect(second.glyphKey).not.toBe(first.glyphKey);
        expect(second.glyphWidth).toBe(first.glyphWidth);
        fonts.dispatchEvent(new Event('loadingdone'));
        await Promise.resolve();
        flushSync();
        const loaded = read();
        if (loaded.kind !== 'bitmap-text') throw new Error('Expected bitmap');
        expect(loaded.glyphKey).not.toBe(second.glyphKey);
        await view.updateProps({ n: 4 });
        const large = read();
        expect(large.kind).toBe('sdf-text');
        if (large.kind !== 'sdf-text') throw new Error('Expected SDF');
        expect(large.glyphWidth).toBe(first.glyphWidth);
        await view.unmount();
    } finally {
        if (descriptor) Object.defineProperty(document, 'fonts', descriptor);
        else Reflect.deleteProperty(document, 'fonts');
    }
});

it('keeps an opt-in minimum font size and synchronizes DOM overlays with pan and Group scale', async () => {
    let context: CanvasContextValue | undefined;
    function Probe() {
        const value = useContext(CanvasContext);
        useEffect(() => { context = value; });
        return null;
    }
    const view = await render(<Canvas width={320} height={160} dpr={1}>
        <Group x={40} y={20} scaleX={0.5} scaleY={0.5}>
            <Text x={0} y={0} mode="auto" fontSize={13} minScreenFontSize={10}>products</Text>
            <CanvasOverlay x={20} y={20}>{state => <button style={{ pointerEvents: 'auto' }}>details {bind(() => state.scale)}</button>}</CanvasOverlay>
        </Group><Probe />
    </Canvas>);
    const button = screen.getByRole('button', { name: 'details 0.5' });
    expect(button.parentElement!.style.left).toBe('50px');
    expect(button.parentElement!.style.top).toBe('30px');
    const readKey = () => {
        const command = [...context!.commandMapRef.current.values()].find(command => command.kind === 'bitmap-text');
        if (command?.kind !== 'bitmap-text') throw new Error('Expected text');
        return JSON.parse(command.glyphKey!);
    };
    // auto cache key: mode, font epoch, backend, resolution, text, world font size.
    expect(readKey()[5]).toBe(20);
    const matrix = makeScaleMat3(0.5, 0.5); matrix[6] = 10; matrix[7] = 5;
    context!.setViewMatrix(matrix);
    await new Promise(resolve => setTimeout(resolve, 130));
    await Promise.resolve();
    flushSync();
    expect(screen.getByRole('button', { name: 'details 0.25' })).toBe(button);
    expect(button.parentElement!.style.left).toBe('35px');
    expect(button.parentElement!.style.top).toBe('20px');
    expect(readKey()[5]).toBe(40);
    context!.setViewMatrix(makeTranslateMat3(-500, 0));
    await Promise.resolve();
    flushSync();
    expect(screen.queryByRole('button')).toBeNull();
    await view.unmount();
});
