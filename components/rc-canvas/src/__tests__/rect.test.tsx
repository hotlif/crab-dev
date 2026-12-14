import { bind } from '@crab-dev/aot-dom';
import { describe, it, expect, mock } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import type { MockFunction } from "@crab-dev/wake/test";
import { type Child } from '@crab-dev/aot-dom';
import Rect from '../shapes/rect.js';
import Circle from '../shapes/circle.js';
import { CanvasContext, type CanvasContextValue } from '../context/canvas-context.js';
import { CanvasPaletteContext } from '../context/palette-context.js';
import { DEFAULT_CANVAS_PALETTE } from '../palette.js';
import { identityMat3 } from '../math/matrix.js';
const IDENTITY = identityMat3();
function makeCtxMock() {
    let idCounter = 0;
    return {
        resolveColor: (value: string) => value,
        register: mock.fn(() => idCounter++),
        update: mock.fn(),
        unregister: mock.fn(),
        uploadTexture: mock.fn(),
        uploadGlyph: mock.fn(),
        releaseTexture: mock.fn(),
        registerHit: mock.fn(),
        unregisterHit: mock.fn(),
        updateHit: mock.fn(),
        nextId: mock.fn(() => idCounter++),
        parentMatrix: IDENTITY,
        parentZIndexPath: [],
        viewMatrixRef: { current: IDENTITY },
        commandMapRef: { current: new Map() },
        canvasSizeRef: { current: { width: 800, height: 600 } },
        dprRef: { current: 1 },
        seekPanRef: { current: null },
        viewportControlsRef: { current: null },
        applyZoomRef: { current: null },
        fitViewRef: { current: null },
        containerRef: { current: null },
        exportPNG: mock.fn(() => ''),
        setViewMatrix: mock.fn(),
        subscribeCanvasEvent: mock.fn(() => () => { }),
    } satisfies CanvasContextValue;
}
function TestWrapper({ children, ctx, paletteRevision = 0 }: {
    children: Child;
    ctx: CanvasContextValue;
    paletteRevision?: number;
}) {
    return (
        <CanvasPaletteContext.Provider value={{ palette: DEFAULT_CANVAS_PALETTE, revision: paletteRevision }}>
            <CanvasContext.Provider value={ctx}>{children}</CanvasContext.Provider>
        </CanvasPaletteContext.Provider>
    );
}
describe('Rect', () => {
    it('mount 时向 Context 注册一条 DrawCommand', async () => {
        const ctx = makeCtxMock();
        await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50}/>
        </TestWrapper>);
        expect(ctx.register).toHaveBeenCalledTimes(1);
    });
    it('无圆角时注册 flat-rect 命令', async () => {
        const ctx = makeCtxMock();
        await render(<TestWrapper ctx={ctx}>
            <Rect x={10} y={20} width={100} height={50} fill="#ff0000"/>
        </TestWrapper>);
        const cmd = (ctx.register as MockFunction).calls.calls[0]?.[0] as {
            kind: string;
        };
        expect(cmd.kind).toBe('flat-rect');
    });
    it('有圆角时注册 sdf-rect 命令', async () => {
        const ctx = makeCtxMock();
        await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50} radius={8}/>
        </TestWrapper>);
        const cmd = (ctx.register as MockFunction).calls.calls[0]?.[0] as {
            kind: string;
            radius: number;
        };
        expect(cmd.kind).toBe('sdf-rect');
        expect(cmd.radius).toBe(8);
    });
    it('unmount 时调用 unregister 清理 DrawCommand', async () => {
        const ctx = makeCtxMock();
        const { unmount } = await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50}/>
        </TestWrapper>);
        await unmount();
        expect(ctx.unregister).toHaveBeenCalledWith(0);
    });
    it('props 变化时调用 update 更新 DrawCommand', async () => {
        const ctx = makeCtxMock();
        const view = await renderComponent((props: { x: number }) => <TestWrapper ctx={ctx}>
            <Rect x={bind(() => props.x)} y={bind(() => props.x)} width={100 + props.x * 10} height={50 + props.x * 5} fill={bind(() => props.x ? "#0000ff" : "#ff0000")} />
        </TestWrapper>, { x: 0 });
        await view.updateProps({ x: 10 });
        expect(ctx.register).toHaveBeenCalledTimes(1);
        expect(ctx.update).toHaveBeenCalled();
        const lastCall = (ctx.update as MockFunction).calls.calls.at(-1) as [
            number,
            {
                x: number;
            }
        ];
        expect(lastCall[1].x).toBe(10);
    });
    it('fill 颜色被正确解析为归一化 rgba', async () => {
        const ctx = makeCtxMock();
        await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50} fill="#ff0000"/>
        </TestWrapper>);
        const cmd = (ctx.register as MockFunction).calls.calls[0]?.[0] as {
            fill: number[];
        };
        expect(cmd.fill[0]).toBeCloseTo(1);
        expect(cmd.fill[1]).toBeCloseTo(0);
        expect(cmd.fill[2]).toBeCloseTo(0);
        expect(cmd.fill[3]).toBeCloseTo(1);
    });
    it('palette revision 变化时重新解析显式 CSS 颜色并更新命令', async () => {
        const ctx = makeCtxMock();
        let resolved = '#ff0000';
        ctx.resolveColor = () => resolved;
        const view = await renderComponent((props: { revision: number }) =>
            <TestWrapper ctx={ctx} paletteRevision={bind(() => props.revision)}>
                <Rect x={0} y={0} width={100} height={50} fill="var(--shape-fill)" />
            </TestWrapper>, { revision: 0 });
        resolved = "#0000ff";
        await view.updateProps({ revision: 1 });
        expect(ctx.register).toHaveBeenCalledTimes(1);
        const lastCall = (ctx.update as MockFunction).calls.calls.at(-1) as [number, { fill: number[] }];
        expect(lastCall[1].fill[0]).toBeCloseTo(0);
        expect(lastCall[1].fill[2]).toBeCloseTo(1);
    });
    it('opacity 影响 fill 的 alpha 通道', async () => {
        const ctx = makeCtxMock();
        await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50} fill="#ffffff" opacity={0.5}/>
        </TestWrapper>);
        const cmd = (ctx.register as MockFunction).calls.calls[0]?.[0] as {
            fill: number[];
        };
        expect(cmd.fill[3]).toBeCloseTo(0.5);
    });
    it('zIndexPath 追加到 parentZIndexPath', async () => {
        const ctx = { ...makeCtxMock(), parentZIndexPath: [10] };
        await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50} zIndex={5}/>
        </TestWrapper>);
        const cmd = (ctx.register as MockFunction).calls.calls[0]?.[0] as {
            zIndexPath: number[];
        };
        expect(cmd.zIndexPath).toEqual([10, 5]);
    });
    it('return null：不渲染任何 DOM 节点', async () => {
        const ctx = makeCtxMock();
        const { container } = await render(<TestWrapper ctx={ctx}>
            <Rect x={0} y={0} width={100} height={50}/>
        </TestWrapper>);
        expect(container.childElementCount).toBe(0);
    });
});

describe('Circle', () => {
    it('同步更新圆环和扇形的绘图命令及命中范围，并保留原注册项', async () => {
        const ctx = makeCtxMock();
        const view = await renderComponent((props: { hole: number; start: number; end?: number }) =>
            <TestWrapper ctx={ctx}>
                <Circle cx={40} cy={40} r={30} innerRadius={bind(() => props.hole)}
                    startAngle={bind(() => props.start)} endAngle={bind(() => props.end)} onClick={() => {}} />
            </TestWrapper>, { hole: 0, start: 0 });
        const latest = () => (ctx.update as MockFunction).calls.calls.at(-1)![1] as {
            innerRadius: number; startAngle: number; sweep: number;
        };
        const hit = () => (ctx.updateHit as MockFunction).calls.calls.at(-1)![1] as {
            containsPoint(x: number, y: number): boolean;
        };
        expect(hit().containsPoint(40, 40)).toBe(true);
        await view.updateProps({ hole: 15, start: Math.PI / 2, end: Math.PI });
        expect(latest().innerRadius).toBe(15);
        expect(latest().sweep).toBeCloseTo(Math.PI / 2);
        expect(latest().startAngle).toBeCloseTo(Math.PI / 2);
        expect(hit().containsPoint(40, 40)).toBe(false);
        expect(hit().containsPoint(25, 55)).toBe(true);
        expect(hit().containsPoint(55, 55)).toBe(false);
        await view.updateProps({ hole: 0, start: Math.PI, end: Math.PI });
        expect(latest().sweep).toBe(0);
        expect(hit().containsPoint(25, 55)).toBe(false);
        expect(ctx.register).toHaveBeenCalledTimes(1);
    });
});
