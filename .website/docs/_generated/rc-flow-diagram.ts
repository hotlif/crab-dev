/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/keyboard.demo.tsx",
        "title": "键盘选择与移动节点",
        "description": "用 Tab 进入节点列表，再用 Enter 或 Space 选中节点。方向键和拖动共享位置与连线。",
        "learning": {
            "components": [
                "Button",
                "FlowDiagram",
                "FlowEdge",
                "FlowNode"
            ],
            "props": [
                "size",
                "appearance",
                "isSelected",
                "onClick",
                "stableScene",
                "nodes",
                "edges",
                "width",
                "height",
                "layoutMode",
                "nodePositions",
                "keyboard"
            ],
            "events": [
                "onClick",
                "onDrag"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { bind, useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport FlowDiagram, { FlowEdge, FlowNode } from \"@crab-dev/rc-flow-diagram\";\n\nconst nodes = [{ id: 'intake', width: 90, height: 42 }, { id: 'review', width: 90, height: 42 }];\n\nconst edge = [{ id: 'signal', source: 'intake', target: 'review' }];\n\nconst labels: Record\u003cstring, string> = { intake: '进水监测', review: '班次复核' };\n\nconst baseline = { intake: { x: 24, y: 68 }, review: { x: 160, y: 120 } };\n\nconst scene = css`display: grid; justify-items: start; gap: 0.35rem; max-inline-size: 100%;`;\n\nexport default function FlowKeyboardDemo() {\n    const [positions, setPositions] = useState(baseline);\n    const [selected, setSelected] = useState\u003cstring | null>(null);\n    const [readOnly, setReadOnly] = useState(false);\n    return \u003cdiv className={scene}>\n        \u003cButton size=\"s\" appearance=\"text\" isSelected={readOnly} onClick={() => setReadOnly(value => !value)}>只读模式\u003c/Button>\n        \u003cFlowDiagram stableScene nodes={nodes} edges={edge} width={276} height={220} layoutMode=\"manual\"\n            nodePositions={positions} keyboard={{\n                label: '巡检节点',\n                getNodeLabel: id => labels[id],\n                selectedNodeId: selected,\n                onSelectNode: setSelected,\n                onMoveNode: readOnly ? undefined : (id, point) => setPositions(previous => ({ ...previous, [id]: point })),\n            }}>\n            {ctx => \u003c>\n                {bind(() => ctx.routes.signal && \u003cFlowEdge points={ctx.routes.signal.points} />, () => [ctx.routes.signal])}\n                {nodes.map(({ id }) => \u003cFlowNode key={id} width={90} height={42}\n                    x={bind(() => ctx.nodeRects[id].x)} y={bind(() => ctx.nodeRects[id].y)} label={labels[id]}\n                    strokeWidth={selected === id ? 3 : 1} draggable={!readOnly} onClick={() => setSelected(id)}\n                    onDrag={(dx, dy) => setPositions(previous => {\n                        const point = previous[id as keyof typeof previous];\n                        return { ...previous, [id]: { x: point.x + dx, y: point.y + dy } };\n                    })} />)}\n            \u003c/>}\n        \u003c/FlowDiagram>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-flow-diagram/workbench/?__wake_demo=docs%2Fdemos%2Fkeyboard.demo.tsx",
        "workbenchPath": "/components/rc-flow-diagram/workbench/#/components/docs%2Fdemos%2Fkeyboard.demo.tsx",
        "density": "regular",
        "group": "能力与集成示例"
    },
    {
        "id": "docs/demos/editing.demo.tsx",
        "title": "受控连线与单次撤销",
        "description": "拖动端口建立连接，选中连线后拖动端点或内部线段。Esc 取消；预览不会写入历史。键盘按钮使用相同的提交协议。",
        "learning": {
            "components": [
                "Canvas",
                "Viewport",
                "InfiniteGrid",
                "FlowEdge",
                "FlowNode",
                "Circle"
            ],
            "props": [
                "width",
                "height",
                "onEmptyClick",
                "onViewportChange",
                "pannable",
                "zoomable",
                "points",
                "lineWidth",
                "onClick",
                "label",
                "cx",
                "cy"
            ],
            "events": [
                "onEmptyClick",
                "onViewportChange",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { bind, useRef, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport { Canvas, Viewport, InfiniteGrid, Circle, routeEdge, type Pt, type ViewportState } from \"@crab-dev/rc-canvas\";\nimport { FlowNode, FlowEdge, makeEditableRoute, useFlowConnections, sameEndpoint, SEMANTIC_FLOW_DIAGRAM_PALETTE as palette, type FlowPort, type FlowConnectionEdge, type FlowConnectionChange } from \"@crab-dev/rc-flow-diagram\";\n\nconst scroll = css`max-width: 100%; overflow: auto;`;\n\nconst toolbar = css`display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 8px;`;\n\nconst nodeRects = { a: { x: 35, y: 125, width: 110, height: 50 }, b: { x: 310, y: 40, width: 110, height: 50 }, c: { x: 310, y: 225, width: 110, height: 50 } };\n\nconst ports: FlowPort[] = [\n    { nodeId: 'a', portId: 'result', position: { x: 145, y: 150 }, direction: 'output', side: 'right' },\n    { nodeId: 'b', portId: 'input', position: { x: 310, y: 65 }, direction: 'input', side: 'left' },\n    { nodeId: 'c', portId: 'input', position: { x: 310, y: 250 }, direction: 'input', side: 'left' },\n];\n\ninterface Document { edges: FlowConnectionEdge[]; manual: Record\u003cstring, Pt[]> }\n\nconst initial: Document = { edges: [{ id: 'edge', source: ports[0], target: ports[1] }], manual: {} };\n\nexport default function EditingDemo() {\n    const containerRef = useRef\u003cHTMLDivElement>(null);\n    const [history, setHistory] = useState([initial]);\n    const document = history[history.length - 1];\n    const [selected, setSelected] = useState\u003cstring | null>('edge');\n    const [viewport, setViewport] = useState\u003cViewportState>({ zoom: 1, panX: 0, panY: 0 });\n    const [readonly, setReadonly] = useState(false);\n    const commit = (next: Document) => setHistory([...history, next]);\n    const connect = (change: FlowConnectionChange) => {\n        const id = change.edgeId ?? crypto.randomUUID(), manual = { ...document.manual };\n        delete manual[id];\n        const edge = { id, source: change.source, target: change.target };\n        commit({ edges: change.edgeId ? document.edges.map(previous => previous.id === id ? edge : previous) : [...document.edges, edge], manual });\n        setSelected(id);\n    };\n    const routes = bind(() => Object.fromEntries(document.edges.map(edge => {\n        const source = ports.find(port => sameEndpoint(port, edge.source))!, target = ports.find(port => sameEndpoint(port, edge.target))!;\n        return [edge.id, { points: document.manual[edge.id] ?? makeEditableRoute(routeEdge({ exit: source.position, exitSide: source.side, entry: target.position, entrySide: target.side }, [])) }];\n    })), () => [document]);\n    const editor = useFlowConnections({ ports, edges: document.edges, get routes() { return routes(); }, nodeRects, selectedEdgeId: selected, containerRef, viewport, revision: document, disabled: readonly,\n        validateConnection: change => document.edges.some(edge => edge.id !== change.edgeId && sameEndpoint(edge.source, change.source) && sameEndpoint(edge.target, change.target)) ? '这两个端口已连接' : null,\n        onConnect: connect,\n        onRouteChange: ({ edgeId, points }) => {\n            const manual = { ...document.manual };\n            if (points) manual[edgeId] = points; else delete manual[edgeId];\n            commit({ ...document, manual });\n        },\n    });\n    return \u003c>\n        \u003cdiv className={toolbar}>\n            \u003cbutton type=\"button\" disabled={readonly} onClick={() => connect({ edgeId: 'edge', source: ports[0], target: ports[2] })}>改接到 C\u003c/button>\n            \u003cbutton type=\"button\" disabled={readonly || !selected} onClick={() => selected && editor.resetRoute(selected)}>恢复自动走线\u003c/button>\n            \u003cbutton type=\"button\" disabled={readonly || history.length \u003c 2} onClick={() => { editor.cancelInteraction(); setHistory(history.slice(0, -1)); }}>撤销\u003c/button>\n            \u003clabel>\u003cinput type=\"checkbox\" checked={readonly} onChange={event => setReadonly(event.currentTarget.checked)} />只读\u003c/label>\n            \u003cspan role=\"status\">{editor.problem || `已提交 ${history.length - 1} 次操作`}\u003c/span>\n        \u003c/div>\n        \u003cdiv className={scroll} role=\"region\" aria-label=\"连线编辑画布\" tabIndex={0}>\n            \u003cdiv ref={containerRef} tabIndex={-1} {...editor.handlers}>\n                \u003cCanvas width={480} height={320} onEmptyClick={() => setSelected(null)}>\n                    \u003cViewport {...viewport} onViewportChange={setViewport} pannable={bind(() => !editor.interaction)} zoomable={bind(() => !editor.interaction)}>\n                        \u003cInfiniteGrid />\n                        {bind(() => Object.entries(editor.routes).map(([id, route]) => \u003cFlowEdge key={id} points={route.points} lineWidth={selected === id ? 3 : 1.5} onClick={() => setSelected(id)} />))}\n                        {Object.entries(nodeRects).map(([id, rect]) => \u003cFlowNode key={id} {...rect} label={id.toUpperCase()} />)}\n                        {ports.map(port => \u003cCircle key={port.nodeId} cx={port.position.x} cy={port.position.y} r={6 / viewport.zoom} fill={palette.nodeFill} stroke={palette.edge} strokeWidth={2 / viewport.zoom} zIndex={5} />)}\n                        {bind(() => {\n                            const pending = editor.interaction;\n                            return pending?.kind === 'connection' && \u003cFlowEdge key=\"preview\"\n                                points={[pending.fixed.position, pending.target?.position ?? pending.point]}\n                                dashLength={5} gapLength={4} zIndex={6} arrowEnd={false} />;\n                        })}\n                    \u003c/Viewport>\n                \u003c/Canvas>\n            \u003c/div>\n        \u003c/div>\n    \u003c/>;\n}\n",
        "previewPath": "/components/rc-flow-diagram/workbench/?__wake_demo=docs%2Fdemos%2Fediting.demo.tsx",
        "workbenchPath": "/components/rc-flow-diagram/workbench/#/components/docs%2Fdemos%2Fediting.demo.tsx",
        "density": "regular",
        "group": "能力与集成示例"
    },
    {
        "id": "docs/demos/readability.demo.tsx",
        "title": "缩小后的可读标签",
        "description": "按显示字号切换完整、精简与概览标签，详情入口支持悬停、Tab 聚焦和 Escape 关闭。",
        "learning": {
            "components": [
                "Button",
                "Canvas",
                "Viewport",
                "InfiniteGrid",
                "FlowNode"
            ],
            "props": [
                "aria-pressed",
                "onClick",
                "width",
                "height",
                "minZoom",
                "onViewportChange",
                "label",
                "fontSize",
                "draggable",
                "onDrag",
                "readability"
            ],
            "events": [
                "onClick",
                "onViewportChange",
                "onDrag"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport { Canvas, Viewport, InfiniteGrid, type ViewportState } from \"@crab-dev/rc-canvas\";\nimport { FlowNode } from \"@crab-dev/rc-flow-diagram\";\n\nconst toolbar = css`display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;`;\n\nconst scroll = css`max-width: 100%; overflow: auto;`;\n\nconst label = '商品模型 products\\nid · uuid\\nrevision · integer\\nname · text\\nprice · decimal';\n\nexport default function ReadabilityDemo() {\n    const [viewport, setViewport] = useState\u003cViewportState>({ zoom: 1, panX: 30, panY: 30 });\n    const [position, setPosition] = useState({ x: 40, y: 40 });\n    return \u003csection aria-label=\"缩放可读性示例\">\n        \u003cdiv className={toolbar}>\n            {[1, 0.6, 0.25].map(zoom => \u003cButton key={zoom} aria-pressed={viewport.zoom === zoom}\n                onClick={() => setViewport({ ...viewport, zoom })}>{zoom * 100}%\u003c/Button>)}\n            \u003cButton onClick={() => setViewport({ ...viewport, panX: viewport.panX + 20 })}>向右平移\u003c/Button>\n        \u003c/div>\n        \u003cdiv className={scroll} role=\"region\" aria-label=\"模型画布\" tabIndex={0}>\n            \u003cCanvas width={480} height={260}>\n                \u003cViewport {...viewport} minZoom={0.25} onViewportChange={setViewport}>\n                    \u003cInfiniteGrid />\n                    \u003cFlowNode {...position} width={260} height={150} label={label} fontSize={13}\n                        draggable onDrag={(dx, dy) => setPosition(previous => ({ x: previous.x + dx, y: previous.y + dy }))}\n                        readability={{ compactLabel: 'products · id, revision, name, price', overviewLabel: '商品 · 4 字段',\n                            details: label, detailsLabel: '查看商品模型完整字段' }} />\n                \u003c/Viewport>\n            \u003c/Canvas>\n        \u003c/div>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-flow-diagram/workbench/?__wake_demo=docs%2Fdemos%2Freadability.demo.tsx",
        "workbenchPath": "/components/rc-flow-diagram/workbench/#/components/docs%2Fdemos%2Freadability.demo.tsx",
        "density": "regular",
        "group": "能力与集成示例"
    },
    {
        "id": "docs/demos/animated-edge.demo.tsx",
        "title": "FlowEdge 流动动效",
        "description": "flowSpeed 让虚线沿边流动，表达数据流向：正值顺流、负值逆流、数值越大越快。流动相位按累计弧长逐段衔接，拖拽节点改变走线后，图案跨拐角与交叉缺口依旧连续；系统开启「减弱动态效果」时自动降级为静态虚线。",
        "learning": {
            "components": [
                "FlowDiagram",
                "FlowEdge",
                "FlowNode"
            ],
            "props": [
                "nodes",
                "edges",
                "elkOptions",
                "nodePositions",
                "routingOptions",
                "width",
                "height",
                "points",
                "crossings",
                "x",
                "y",
                "label"
            ],
            "events": [
                "onDrag"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport FlowDiagram, { FlowNode, FlowEdge, DEFAULT_FLOW_DIAGRAM_PALETTE, type ElkLayoutNode, type ElkLayoutEdge } from \"@crab-dev/rc-flow-diagram\";\n\nconst diagramViewportStyle = css`\n    min-width: 0;\n    max-width: 100%;\n    overflow: auto;\n    & > div {\n        background-color: ${token.color.surface.canvas};\n        border: 1px solid ${token.color.border.default};\n        border-radius: ${token.shape.card};\n    }\n    &:focus-visible {\n        outline: 2px solid ${token.color.focus.ring};\n        outline-offset: -2px;\n    }\n    @media (forced-colors: active) {\n        &:focus-visible { outline-color: Highlight; }\n    }\n`;\n\nconst demoStackStyle = css`display: flex; flex-direction: column; gap: ${token.space['group-gap']};`;\n\nconst demoHintStyle = css`\n    font-size: ${token.typography.caption['font-size']};\n    color: ${token.color.text.secondary}; padding-block: ${token.space['inline-gap']};\n`;\n\nconst demoLegendStyle = css`\n    display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['group-gap']};\n    font-size: ${token.typography.caption['font-size']}; color: ${token.color.text.secondary};\n`;\n\nconst demoLegendLabelStyle = css`font-weight: ${token.typography.label['font-weight']}; color: ${token.color.text.primary};`;\n\nconst meta = {\n    title: \"FlowEdge 流动动效\",\n    description: \"flowSpeed 让虚线沿边流动，表达数据流向：正值顺流、负值逆流、数值越大越快。流动相位按累计弧长逐段衔接，拖拽节点改变走线后，图案跨拐角与交叉缺口依旧连续；系统开启「减弱动态效果」时自动降级为静态虚线。\",\n};\n\nconst NODE_W = 110;\n\nconst NODE_H = 44;\n\nconst NODES: ElkLayoutNode[] = [\n    { id: 'a', width: NODE_W, height: NODE_H },\n    { id: 'b', width: NODE_W, height: NODE_H },\n    { id: 'c', width: NODE_W, height: NODE_H },\n    { id: 'd', width: NODE_W, height: NODE_H },\n];\n\nconst EDGES: ElkLayoutEdge[] = [\n    { id: 'e1', source: 'a', target: 'b' },\n    { id: 'e2', source: 'a', target: 'c' },\n    { id: 'e3', source: 'b', target: 'd' },\n    { id: 'e4', source: 'c', target: 'd' },\n];\n\nconst NODE_FILLS: Record\u003cstring, string> = {\n    a: 'oklch(0.55 0.2 260)',\n    b: 'oklch(0.55 0.2 30)',\n    c: 'oklch(0.55 0.2 140)',\n    d: 'oklch(0.55 0.2 320)',\n};\n\nconst NODE_LABELS: Record\u003cstring, string> = {\n    a: '数据源',\n    b: '处理器',\n    c: '过滤器',\n    d: '汇聚点',\n};\n\ninterface EdgeStyle {\n    color?: string;\n    dashLength?: number;\n    gapLength?: number;\n    flowSpeed?: number;\n    lineWidth?: number;\n}\n\nconst EDGE_STYLES: Record\u003cstring, EdgeStyle> = {\n    e1: { dashLength: 6, gapLength: 4, flowSpeed: 24, color: token.color.brand.primary },\n    e2: { dashLength: 6, gapLength: 4, flowSpeed: -24, color: token.color.feedback.success.icon },\n    e3: { dashLength: 10, gapLength: 6, flowSpeed: 60, lineWidth: 2, color: token.color.feedback.error.icon },\n    e4: { dashLength: 6, gapLength: 4, color: token.color.tertiary.primary },\n};\n\nconst EDGE_LABELS: Record\u003cstring, string> = {\n    e1: '顺流 24 px/s',\n    e2: '逆流 -24 px/s',\n    e3: '快速 60 px/s',\n    e4: '静态虚线（对比）',\n};\n\nexport default function AnimatedEdgeDemo() {\n    const [nodePositions, setNodePositions] = useState\u003cRecord\u003cstring, { x: number; y: number }>>({});\n\n    return (\n        \u003cdiv className={demoStackStyle}>\n            \u003cdiv className={demoHintStyle}>\n                e1: 顺流 · e2: 逆流（A→C）· e3: 快速（B→D）· e4: 静态对比（C→D）· 拖拽节点验证流动跨拐角连续\n            \u003c/div>\n\n            \u003cdiv className={diagramViewportStyle} role=\"region\" aria-label={`${meta.title}画布，可横向滚动`} tabIndex={0}>\n\n\n                \u003cFlowDiagram\n                    nodes={NODES}\n                    edges={EDGES}\n                    elkOptions={{ 'elk.algorithm': 'layered', 'elk.direction': 'RIGHT' }}\n                    nodePositions={nodePositions}\n                    routingOptions={{ margin: 10, terminalStub: 22 }}\n                    width={680}\n                    height={380}\n\n                >\n                    {({ nodeRects, routes, crossings }) => (\n                        \u003c>\n                            {/* 边：flowSpeed 驱动虚线流动，方向与速度各不相同 */}\n                            {EDGES.map(e => {\n                                const pts = routes[e.id]?.points;\n                                if (!pts || pts.length \u003c 2) return null;\n                                return \u003cFlowEdge key={e.id} points={pts} crossings={crossings[e.id]} {...EDGE_STYLES[e.id]} />;\n                            })}\n\n                            {/* 节点 */}\n                            {NODES.map(n => {\n                                const rect = nodeRects[n.id];\n                                if (!rect) return null;\n                                return (\n                                    \u003cFlowNode\n                                        key={n.id}\n                                        x={rect.x} y={rect.y}\n                                        width={NODE_W} height={NODE_H}\n                                        label={NODE_LABELS[n.id]}\n                                        fill={NODE_FILLS[n.id]}\n                                        labelColor={DEFAULT_FLOW_DIAGRAM_PALETTE.nodeLabel}\n                                        draggable\n                                        onDrag={(dx, dy) => setNodePositions(prev => {\n                                            const base = prev[n.id] ?? rect;\n                                            return { ...prev, [n.id]: { x: base.x + dx, y: base.y + dy } };\n                                        })}\n                                    />\n                                );\n                            })}\n                        \u003c/>\n                    )}\n                \u003c/FlowDiagram>\n\n            \u003c/div>\n\n            {/* 图例 */}\n            \u003cdiv className={demoLegendStyle}>\n                {EDGES.map(e => (\n                    \u003cspan key={e.id}>\n                        \u003cspan className={demoLegendLabelStyle}>\n                            {e.source.toUpperCase()}→{e.target.toUpperCase()}\n                        \u003c/span>{' '}\n                        {EDGE_LABELS[e.id]}\n                    \u003c/span>\n                ))}\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-flow-diagram/workbench/?__wake_demo=docs%2Fdemos%2Fanimated-edge.demo.tsx",
        "workbenchPath": "/components/rc-flow-diagram/workbench/#/components/docs%2Fdemos%2Fanimated-edge.demo.tsx",
        "density": "regular",
        "group": "能力与集成示例"
    },
    {
        "id": "docs/demos/edge.demo.tsx",
        "title": "FlowEdge 样式",
        "description": "FlowEdge 支持实线 / 虚线、单向 / 双向箭头、自定义颜色。节点可拖，边走线自动绕开节点。",
        "learning": {
            "components": [
                "FlowDiagram",
                "FlowEdge",
                "FlowNode"
            ],
            "props": [
                "nodes",
                "edges",
                "elkOptions",
                "nodePositions",
                "routingOptions",
                "width",
                "height",
                "points",
                "crossings",
                "x",
                "y",
                "label"
            ],
            "events": [
                "onDrag"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport FlowDiagram, { FlowNode, FlowEdge, DEFAULT_FLOW_DIAGRAM_PALETTE, type ElkLayoutNode, type ElkLayoutEdge } from \"@crab-dev/rc-flow-diagram\";\n\nconst diagramViewportStyle = css`\n    min-width: 0;\n    max-width: 100%;\n    overflow: auto;\n    & > div {\n        background-color: ${token.color.surface.canvas};\n        border: 1px solid ${token.color.border.default};\n        border-radius: ${token.shape.card};\n    }\n    &:focus-visible {\n        outline: 2px solid ${token.color.focus.ring};\n        outline-offset: -2px;\n    }\n    @media (forced-colors: active) {\n        &:focus-visible { outline-color: Highlight; }\n    }\n`;\n\nconst demoStackStyle = css`display: flex; flex-direction: column; gap: ${token.space['group-gap']};`;\n\nconst demoHintStyle = css`\n    font-size: ${token.typography.caption['font-size']};\n    color: ${token.color.text.secondary}; padding-block: ${token.space['inline-gap']};\n`;\n\nconst demoLegendStyle = css`\n    display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['group-gap']};\n    font-size: ${token.typography.caption['font-size']}; color: ${token.color.text.secondary};\n`;\n\nconst demoLegendLabelStyle = css`font-weight: ${token.typography.label['font-weight']}; color: ${token.color.text.primary};`;\n\nconst meta = {\n    title: \"FlowEdge 样式\",\n    description: \"FlowEdge 支持实线 / 虚线、单向 / 双向箭头、自定义颜色。节点可拖，边走线自动绕开节点。\",\n};\n\nconst NODE_W = 110;\n\nconst NODE_H = 44;\n\nconst NODES: ElkLayoutNode[] = [\n    { id: 'a', width: NODE_W, height: NODE_H },\n    { id: 'b', width: NODE_W, height: NODE_H },\n    { id: 'c', width: NODE_W, height: NODE_H },\n    { id: 'd', width: NODE_W, height: NODE_H },\n];\n\nconst EDGES: ElkLayoutEdge[] = [\n    { id: 'e1', source: 'a', target: 'b' },\n    { id: 'e2', source: 'a', target: 'c' },\n    { id: 'e3', source: 'b', target: 'd' },\n    { id: 'e4', source: 'c', target: 'd' },\n];\n\nconst NODE_FILLS: Record\u003cstring, string> = {\n    a: 'oklch(0.55 0.2 260)',\n    b: 'oklch(0.55 0.2 30)',\n    c: 'oklch(0.55 0.2 140)',\n    d: 'oklch(0.55 0.2 320)',\n};\n\nconst NODE_LABELS: Record\u003cstring, string> = {\n    a: '节点 A',\n    b: '节点 B',\n    c: '节点 C',\n    d: '节点 D',\n};\n\ninterface EdgeStyle {\n    color?: string;\n    dashLength?: number;\n    gapLength?: number;\n    arrowStart?: boolean;\n    arrowEnd?: boolean;\n    lineWidth?: number;\n}\n\nconst EDGE_STYLES: Record\u003cstring, EdgeStyle> = {\n    e1: {},\n    e2: { dashLength: 6, gapLength: 4, color: token.color.feedback.success.icon },\n    e3: { arrowStart: true, color: token.color.feedback.error.icon },\n    e4: { arrowEnd: false, color: token.color.tertiary.primary, lineWidth: 2.5 },\n};\n\nconst EDGE_LABELS: Record\u003cstring, string> = {\n    e1: '默认箭头',\n    e2: '虚线',\n    e3: '双向箭头',\n    e4: '无箭头',\n};\n\nexport default function EdgeDemo() {\n    const [nodePositions, setNodePositions] = useState\u003cRecord\u003cstring, { x: number; y: number }>>({});\n\n    return (\n        \u003cdiv className={demoStackStyle}>\n            \u003cdiv className={demoHintStyle}>\n                e1: 默认箭头 · e2: 虚线（A→C）· e3: 双向箭头（B→D）· e4: 无箭头（C→D）· 拖拽节点移动\n            \u003c/div>\n\n            \u003cdiv className={diagramViewportStyle} role=\"region\" aria-label={`${meta.title}画布，可横向滚动`} tabIndex={0}>\n\n\n                \u003cFlowDiagram\n                    nodes={NODES}\n                    edges={EDGES}\n                    elkOptions={{ 'elk.algorithm': 'layered', 'elk.direction': 'RIGHT' }}\n                    nodePositions={nodePositions}\n                    routingOptions={{ margin: 10, terminalStub: 22 }}\n                    width={680}\n                    height={380}\n\n                >\n                    {({ nodeRects, routes, crossings }) => (\n                        \u003c>\n                            {/* 边：每条样式不同，演示 FlowEdge props */}\n                            {EDGES.map(e => {\n                                const pts = routes[e.id]?.points;\n                                if (!pts || pts.length \u003c 2) return null;\n                                return \u003cFlowEdge key={e.id} points={pts} crossings={crossings[e.id]} {...EDGE_STYLES[e.id]} />;\n                            })}\n\n                            {/* 节点 */}\n                            {NODES.map(n => {\n                                const rect = nodeRects[n.id];\n                                if (!rect) return null;\n                                return (\n                                    \u003cFlowNode\n                                        key={n.id}\n                                        x={rect.x} y={rect.y}\n                                        width={NODE_W} height={NODE_H}\n                                        label={NODE_LABELS[n.id]}\n                                        fill={NODE_FILLS[n.id]}\n                                        labelColor={DEFAULT_FLOW_DIAGRAM_PALETTE.nodeLabel}\n                                        draggable\n                                        onDrag={(dx, dy) => setNodePositions(prev => {\n                                            const base = prev[n.id] ?? rect;\n                                            return { ...prev, [n.id]: { x: base.x + dx, y: base.y + dy } };\n                                        })}\n                                    />\n                                );\n                            })}\n                        \u003c/>\n                    )}\n                \u003c/FlowDiagram>\n\n            \u003c/div>\n\n            {/* 图例 */}\n            \u003cdiv className={demoLegendStyle}>\n                {EDGES.map(e => (\n                    \u003cspan key={e.id}>\n                        \u003cspan className={demoLegendLabelStyle}>\n                            {e.source.toUpperCase()}→{e.target.toUpperCase()}\n                        \u003c/span>{' '}\n                        {EDGE_LABELS[e.id]}\n                    \u003c/span>\n                ))}\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-flow-diagram/workbench/?__wake_demo=docs%2Fdemos%2Fedge.demo.tsx",
        "workbenchPath": "/components/rc-flow-diagram/workbench/#/components/docs%2Fdemos%2Fedge.demo.tsx",
        "density": "regular",
        "group": "能力与集成示例"
    },
    {
        "id": "docs/demos/elk-layout.demo.tsx",
        "title": "ELK 自动图布局",
        "description": "FlowDiagram 内置 ELK 布局 + 正交走线。节点可拖拽，边自动绕开节点。切换算法 / 方向后自动重新布局并适应视图。",
        "learning": {
            "components": [
                "Select",
                "FlowDiagram",
                "FlowEdge",
                "FlowNode"
            ],
            "props": [
                "label",
                "value",
                "onValueChange",
                "options",
                "stableScene",
                "nodes",
                "edges",
                "elkOptions",
                "nodePositions",
                "routingOptions",
                "width",
                "height"
            ],
            "events": [
                "onValueChange",
                "onDrag"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Select from \"@crab-dev/rc-select\";\nimport { bind, useEffect, useRef, useState } from \"@crab-dev/aot-dom\";\nimport FlowDiagram, { FlowNode, FlowEdge, DEFAULT_FLOW_DIAGRAM_PALETTE, type FlowDiagramControls, type ElkLayoutNode, type ElkLayoutEdge } from \"@crab-dev/rc-flow-diagram\";\n\nconst diagramViewportStyle = css`\n    min-width: 0;\n    max-width: 100%;\n    overflow: auto;\n    & > div {\n        background-color: ${token.color.surface.canvas};\n        border: 1px solid ${token.color.border.default};\n        border-radius: ${token.shape.card};\n    }\n    &:focus-visible {\n        outline: 2px solid ${token.color.focus.ring};\n        outline-offset: -2px;\n    }\n    @media (forced-colors: active) {\n        &:focus-visible { outline-color: Highlight; }\n    }\n`;\n\nconst demoStackStyle = css`display: flex; flex-direction: column; gap: ${token.space['group-gap']};`;\n\nconst demoToolbarStyle = css`display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['group-gap']};`;\n\nconst demoHintStyle = css`\n    font-size: ${token.typography.caption['font-size']};\n    color: ${token.color.text.secondary}; padding-block: ${token.space['inline-gap']};\n`;\n\nconst demoLegendStyle = css`\n    display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['group-gap']};\n    font-size: ${token.typography.caption['font-size']}; color: ${token.color.text.secondary};\n`;\n\nconst demoLegendItemStyle = css`display: inline-flex; align-items: center; gap: ${token.space['inline-gap']};`;\n\nconst demoSwatchStyle = css`width: ${token.space['component-gap']}; height: ${token.space['component-gap']}; flex-shrink: 0; border-radius: ${token.radius.sm};`;\n\nconst meta = {\n    title: \"ELK 自动图布局\",\n    description: \"FlowDiagram 内置 ELK 布局 + 正交走线。节点可拖拽，边自动绕开节点。切换算法 / 方向后自动重新布局并适应视图。\",\n};\n\nconst NODE_W = 140;\n\nconst NODE_H = 48;\n\ntype Category = 'client' | 'infra' | 'service' | 'storage';\n\nconst CATEGORY_FILL: Record\u003cCategory, string> = {\n    client:  'oklch(0.60 0.14 256)',\n    infra:   'oklch(0.64 0.14 55)',\n    service: 'oklch(0.62 0.13 162)',\n    storage: 'oklch(0.58 0.14 300)',\n};\n\nconst CATEGORY_STROKE: Record\u003cCategory, string> = {\n    client:  'oklch(0.48 0.15 256)',\n    infra:   'oklch(0.52 0.15 55)',\n    service: 'oklch(0.50 0.14 162)',\n    storage: 'oklch(0.46 0.15 300)',\n};\n\nconst CATEGORY_LABEL: Record\u003cCategory, string> = {\n    client:  '客户端',\n    infra:   '基础设施',\n    service: '业务服务',\n    storage: '存储层',\n};\n\ninterface NodeMeta { id: string; label: string; category: Category }\n\nconst NODE_META: NodeMeta[] = [\n    { id: 'browser',  label: 'Browser',         category: 'client' },\n    { id: 'cdn',      label: 'CDN',              category: 'infra' },\n    { id: 'gateway',  label: 'API Gateway',      category: 'infra' },\n    { id: 'auth',     label: 'Auth Service',     category: 'service' },\n    { id: 'user',     label: 'User Service',     category: 'service' },\n    { id: 'order',    label: 'Order Service',    category: 'service' },\n    { id: 'product',  label: 'Product Service',  category: 'service' },\n    { id: 'db',       label: 'Database',         category: 'storage' },\n    { id: 'cache',    label: 'Cache',            category: 'storage' },\n    { id: 'mq',       label: 'Message Queue',    category: 'infra' },\n    { id: 'notify',   label: 'Notify Service',   category: 'service' },\n];\n\nconst ELK_NODES: ElkLayoutNode[] = NODE_META.map(n => ({ id: n.id, width: NODE_W, height: NODE_H }));\n\nconst ELK_EDGES: ElkLayoutEdge[] = [\n    { id: 'e1',  source: 'browser',  target: 'cdn' },\n    { id: 'e2',  source: 'browser',  target: 'gateway' },\n    { id: 'e3',  source: 'cdn',      target: 'gateway' },\n    { id: 'e4',  source: 'gateway',  target: 'auth' },\n    { id: 'e5',  source: 'gateway',  target: 'user' },\n    { id: 'e6',  source: 'gateway',  target: 'order' },\n    { id: 'e7',  source: 'gateway',  target: 'product' },\n    { id: 'e8',  source: 'user',     target: 'db' },\n    { id: 'e9',  source: 'order',    target: 'db' },\n    { id: 'e10', source: 'product',  target: 'db' },\n    { id: 'e11', source: 'user',     target: 'cache' },\n    { id: 'e12', source: 'order',    target: 'mq' },\n    { id: 'e13', source: 'mq',       target: 'notify' },\n    { id: 'e14', source: 'auth',     target: 'cache' },\n];\n\nfunction AutoFitOnLayout({ loading, controls, pending }: {\n    loading: boolean;\n    controls: FlowDiagramControls;\n    pending: { current: boolean };\n}) {\n    useEffect(() => {\n        if (loading) {\n            pending.current = true;\n            return;\n        }\n        if (!pending.current) return;\n        const frame = requestAnimationFrame(() => {\n            pending.current = false;\n            controls.fitView(50);\n        });\n        return () => cancelAnimationFrame(frame);\n    });\n    return null;\n}\n\nexport default function ElkLayoutDemo() {\n    // 场景会随节点移动重建，布局完成标记必须由场景外的实例持有。\n    const fitPending = useRef(true);\n    const [algo, setAlgo] = useState('layered');\n    const [dir,  setDir]  = useState('RIGHT');\n    const [nodePositions, setNodePositions] = useState\u003cRecord\u003cstring, { x: number; y: number }>>({});\n\n    const elkOptions: Record\u003cstring, string> = {\n        'elk.algorithm': algo,\n        'elk.spacing.nodeNode': '48',\n        'elk.layered.spacing.nodeNodeBetweenLayers': '80',\n        ...(algo !== 'stress' ? { 'elk.direction': dir } : {}),\n    };\n\n    // 切换算法 / 方向时清空拖拽覆盖，让新布局结果完整生效\n    const handleAlgoChange = (newAlgo: string) => {\n        setAlgo(newAlgo);\n        setNodePositions({});\n    };\n    const handleDirChange = (newDir: string) => {\n        setDir(newDir);\n        setNodePositions({});\n    };\n\n    return (\n        \u003cdiv className={demoStackStyle}>\n            {/* 工具栏 */}\n            \u003cdiv className={demoToolbarStyle}>\n                \u003cSelect label=\"算法\" value={algo} onValueChange={value => { if (value) handleAlgoChange(value); }}\n                    options={[\n                        { value: 'layered', label: 'Layered（层次化）' },\n                        { value: 'mrtree', label: 'Mr. Tree（树形）' },\n                        { value: 'stress', label: 'Stress（力导向）' },\n                    ]} />\n                {algo !== 'stress' && (\n                    \u003cSelect label=\"方向\" value={dir} onValueChange={value => { if (value) handleDirChange(value); }}\n                        options={[{ value: 'RIGHT', label: '→ 从左到右' }, { value: 'DOWN', label: '↓ 从上到下' }]} />\n                )}\n            \u003c/div>\n\n            {/* 画布：FlowDiagram 封装了 Canvas + Viewport + 网格 + ELK + 路由，消费方只需声明数据和渲染内容 */}\n            \u003cdiv className={diagramViewportStyle} role=\"region\" aria-label={`${meta.title}画布，可横向滚动`} tabIndex={0}>\n\n                \u003cFlowDiagram stableScene\n                    nodes={ELK_NODES}\n                    edges={ELK_EDGES}\n                    elkOptions={elkOptions}\n                    nodePositions={nodePositions}\n                    routingOptions={{ margin: 12, terminalStub: 26 }}\n                    width={820}\n                    height={520}\n\n                >\n                    {ctx => (\n                        \u003c>\n                            {/* 布局完成后自动 fitView（必须在 Canvas 上下文内，由此访问 controls） */}\n                            \u003cAutoFitOnLayout loading={ctx.loading} controls={ctx.controls} pending={fitPending} />\n\n                            {/* 边（zIndex=1，在节点之下） */}\n                            {ELK_EDGES.map(e => bind(() => {\n                                const pts = ctx.routes[e.id]?.points;\n                                if (!pts || pts.length \u003c 2) return null;\n                                return \u003cFlowEdge key={e.id} points={pts} crossings={ctx.crossings[e.id]} />;\n                            }, () => [ctx.routes[e.id], ctx.crossings[e.id]]))}\n\n                            {/* 节点（zIndex=2，始终在边之上） */}\n                            {NODE_META.map(meta => {\n                                const rect = ctx.nodeRects[meta.id];\n                                if (!rect) return null;\n                                return (\n                                    \u003cFlowNode\n                                        key={meta.id}\n                                        x={bind(() => ctx.nodeRects[meta.id].x)} y={bind(() => ctx.nodeRects[meta.id].y)}\n                                        width={NODE_W} height={NODE_H}\n                                        label={meta.label}\n                                        fill={CATEGORY_FILL[meta.category]}\n                                        labelColor={DEFAULT_FLOW_DIAGRAM_PALETTE.nodeLabel}\n                                        stroke={CATEGORY_STROKE[meta.category]}\n                                        radius={10}\n                                        draggable\n                                        onDrag={(dx, dy) => setNodePositions(prev => {\n                                            const base = prev[meta.id] ?? rect;\n                                            return { ...prev, [meta.id]: { x: base.x + dx, y: base.y + dy } };\n                                        })}\n                                    />\n                                );\n                            })}\n                        \u003c/>\n                    )}\n                \u003c/FlowDiagram>\n\n            \u003c/div>\n\n            {/* 图例 */}\n            \u003cdiv className={demoLegendStyle}>\n                {(Object.entries(CATEGORY_LABEL) as [Category, string][]).map(([cat, label]) => (\n                    \u003cspan key={cat} className={demoLegendItemStyle}>\n                        \u003csvg viewBox=\"0 0 12 12\" className={demoSwatchStyle} aria-hidden=\"true\">\u003crect width=\"12\" height=\"12\" fill={CATEGORY_FILL[cat]} />\u003c/svg>\n                        {label}\n                    \u003c/span>\n                ))}\n                \u003cspan className={demoHintStyle}>\n                    拖拽节点移动 · 边自动绕开节点 · 滚轮缩放\n                \u003c/span>\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-flow-diagram/workbench/?__wake_demo=docs%2Fdemos%2Felk-layout.demo.tsx",
        "workbenchPath": "/components/rc-flow-diagram/workbench/#/components/docs%2Fdemos%2Felk-layout.demo.tsx",
        "density": "regular",
        "group": "能力与集成示例"
    }
] as const satisfies readonly ComponentDemoRecord[];
