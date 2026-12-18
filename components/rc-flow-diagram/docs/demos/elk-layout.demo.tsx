import { diagramViewportStyle, demoStackStyle, demoToolbarStyle, demoHintStyle, demoLegendStyle, demoLegendItemStyle, demoSwatchStyle } from "../demo-layout.js";
import Select from '@crab-dev/rc-select';
export const meta = {
    title: "ELK 自动图布局",
    description: "FlowDiagram 内置 ELK 布局 + 正交走线。节点可拖拽，边自动绕开节点。切换算法 / 方向后自动重新布局并适应视图。",
};

import { bind, useEffect, useRef, useState } from '@crab-dev/aot-dom';
import FlowDiagram, { FlowNode, FlowEdge, DEFAULT_FLOW_DIAGRAM_PALETTE } from '../../src/index.js';
import type { FlowDiagramControls, ElkLayoutNode, ElkLayoutEdge } from '../../src/index.js';

// ─── 图数据（软件架构示例） ────────────────────────────────────────────────────

const NODE_W = 140;
const NODE_H = 48;

type Category = 'client' | 'infra' | 'service' | 'storage';

const CATEGORY_FILL: Record<Category, string> = {
    client:  'oklch(0.60 0.14 256)',
    infra:   'oklch(0.64 0.14 55)',
    service: 'oklch(0.62 0.13 162)',
    storage: 'oklch(0.58 0.14 300)',
};

const CATEGORY_STROKE: Record<Category, string> = {
    client:  'oklch(0.48 0.15 256)',
    infra:   'oklch(0.52 0.15 55)',
    service: 'oklch(0.50 0.14 162)',
    storage: 'oklch(0.46 0.15 300)',
};

const CATEGORY_LABEL: Record<Category, string> = {
    client:  '客户端',
    infra:   '基础设施',
    service: '业务服务',
    storage: '存储层',
};

interface NodeMeta { id: string; label: string; category: Category }

const NODE_META: NodeMeta[] = [
    { id: 'browser',  label: 'Browser',         category: 'client' },
    { id: 'cdn',      label: 'CDN',              category: 'infra' },
    { id: 'gateway',  label: 'API Gateway',      category: 'infra' },
    { id: 'auth',     label: 'Auth Service',     category: 'service' },
    { id: 'user',     label: 'User Service',     category: 'service' },
    { id: 'order',    label: 'Order Service',    category: 'service' },
    { id: 'product',  label: 'Product Service',  category: 'service' },
    { id: 'db',       label: 'Database',         category: 'storage' },
    { id: 'cache',    label: 'Cache',            category: 'storage' },
    { id: 'mq',       label: 'Message Queue',    category: 'infra' },
    { id: 'notify',   label: 'Notify Service',   category: 'service' },
];

const ELK_NODES: ElkLayoutNode[] = NODE_META.map(n => ({ id: n.id, width: NODE_W, height: NODE_H }));

const ELK_EDGES: ElkLayoutEdge[] = [
    { id: 'e1',  source: 'browser',  target: 'cdn' },
    { id: 'e2',  source: 'browser',  target: 'gateway' },
    { id: 'e3',  source: 'cdn',      target: 'gateway' },
    { id: 'e4',  source: 'gateway',  target: 'auth' },
    { id: 'e5',  source: 'gateway',  target: 'user' },
    { id: 'e6',  source: 'gateway',  target: 'order' },
    { id: 'e7',  source: 'gateway',  target: 'product' },
    { id: 'e8',  source: 'user',     target: 'db' },
    { id: 'e9',  source: 'order',    target: 'db' },
    { id: 'e10', source: 'product',  target: 'db' },
    { id: 'e11', source: 'user',     target: 'cache' },
    { id: 'e12', source: 'order',    target: 'mq' },
    { id: 'e13', source: 'mq',       target: 'notify' },
    { id: 'e14', source: 'auth',     target: 'cache' },
];

// ─── 布局完成后自动 fitView ───────────────────────────────────────────────────

function AutoFitOnLayout({ loading, controls, pending }: {
    loading: boolean;
    controls: FlowDiagramControls;
    pending: { current: boolean };
}) {
    useEffect(() => {
        if (loading) {
            pending.current = true;
            return;
        }
        if (!pending.current) return;
        const frame = requestAnimationFrame(() => {
            pending.current = false;
            controls.fitView(50);
        });
        return () => cancelAnimationFrame(frame);
    });
    return null;
}

// ─── Demo 主体 ────────────────────────────────────────────────────────────────

export default function ElkLayoutDemo() {
    // 场景会随节点移动重建，布局完成标记必须由场景外的实例持有。
    const fitPending = useRef(true);
    const [algo, setAlgo] = useState('layered');
    const [dir,  setDir]  = useState('RIGHT');
    const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});

    const elkOptions: Record<string, string> = {
        'elk.algorithm': algo,
        'elk.spacing.nodeNode': '48',
        'elk.layered.spacing.nodeNodeBetweenLayers': '80',
        ...(algo !== 'stress' ? { 'elk.direction': dir } : {}),
    };

    // 切换算法 / 方向时清空拖拽覆盖，让新布局结果完整生效
    const handleAlgoChange = (newAlgo: string) => {
        setAlgo(newAlgo);
        setNodePositions({});
    };
    const handleDirChange = (newDir: string) => {
        setDir(newDir);
        setNodePositions({});
    };

    return (
        <div className={demoStackStyle}>
            {/* 工具栏 */}
            <div className={demoToolbarStyle}>
                <Select label="算法" value={algo} onValueChange={value => { if (value) handleAlgoChange(value); }}
                    options={[
                        { value: 'layered', label: 'Layered（层次化）' },
                        { value: 'mrtree', label: 'Mr. Tree（树形）' },
                        { value: 'stress', label: 'Stress（力导向）' },
                    ]} />
                {algo !== 'stress' && (
                    <Select label="方向" value={dir} onValueChange={value => { if (value) handleDirChange(value); }}
                        options={[{ value: 'RIGHT', label: '→ 从左到右' }, { value: 'DOWN', label: '↓ 从上到下' }]} />
                )}
            </div>

            {/* 画布：FlowDiagram 封装了 Canvas + Viewport + 网格 + ELK + 路由，消费方只需声明数据和渲染内容 */}
            <div className={diagramViewportStyle} role="region" aria-label={`${meta.title}画布，可横向滚动`} tabIndex={0}>

                <FlowDiagram stableScene
                    nodes={ELK_NODES}
                    edges={ELK_EDGES}
                    elkOptions={elkOptions}
                    nodePositions={nodePositions}
                    routingOptions={{ margin: 12, terminalStub: 26 }}
                    width={820}
                    height={520}

                >
                    {ctx => (
                        <>
                            {/* 布局完成后自动 fitView（必须在 Canvas 上下文内，由此访问 controls） */}
                            <AutoFitOnLayout loading={ctx.loading} controls={ctx.controls} pending={fitPending} />

                            {/* 边（zIndex=1，在节点之下） */}
                            {ELK_EDGES.map(e => bind(() => {
                                const pts = ctx.routes[e.id]?.points;
                                if (!pts || pts.length < 2) return null;
                                return <FlowEdge key={e.id} points={pts} crossings={ctx.crossings[e.id]} />;
                            }, () => [ctx.routes[e.id], ctx.crossings[e.id]]))}

                            {/* 节点（zIndex=2，始终在边之上） */}
                            {NODE_META.map(meta => {
                                const rect = ctx.nodeRects[meta.id];
                                if (!rect) return null;
                                return (
                                    <FlowNode
                                        key={meta.id}
                                        x={bind(() => ctx.nodeRects[meta.id].x)} y={bind(() => ctx.nodeRects[meta.id].y)}
                                        width={NODE_W} height={NODE_H}
                                        label={meta.label}
                                        fill={CATEGORY_FILL[meta.category]}
                                        labelColor={DEFAULT_FLOW_DIAGRAM_PALETTE.nodeLabel}
                                        stroke={CATEGORY_STROKE[meta.category]}
                                        radius={10}
                                        draggable
                                        onDrag={(dx, dy) => setNodePositions(prev => {
                                            const base = prev[meta.id] ?? rect;
                                            return { ...prev, [meta.id]: { x: base.x + dx, y: base.y + dy } };
                                        })}
                                    />
                                );
                            })}
                        </>
                    )}
                </FlowDiagram>

            </div>

            {/* 图例 */}
            <div className={demoLegendStyle}>
                {(Object.entries(CATEGORY_LABEL) as [Category, string][]).map(([cat, label]) => (
                    <span key={cat} className={demoLegendItemStyle}>
                        <svg viewBox="0 0 12 12" className={demoSwatchStyle} aria-hidden="true"><rect width="12" height="12" fill={CATEGORY_FILL[cat]} /></svg>
                        {label}
                    </span>
                ))}
                <span className={demoHintStyle}>
                    拖拽节点移动 · 边自动绕开节点 · 滚轮缩放
                </span>
            </div>
        </div>
    );
}
