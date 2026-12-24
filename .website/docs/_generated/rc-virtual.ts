/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/million.demo.tsx",
        "title": "百万条数据",
        "description": "1,000,000 条等高记录，仅生成可见内容；可快速定位首条、中间与末条，并继续滚动。",
        "learning": {
            "components": [
                "Button",
                "AutoSizer",
                "Virtual"
            ],
            "props": [
                "appearance",
                "aria-controls",
                "onClick",
                "gridRef",
                "role",
                "aria-label",
                "aria-describedby",
                "tabIndex",
                "viewportWidth",
                "viewportHeight",
                "gridTemplateColumns",
                "gridTemplateRows"
            ],
            "events": [
                "onClick",
                "onKeyDown"
            ],
            "hasState": true
        },
        "sourceCode": "import { useId, useRef, useState } from \"@crab-dev/aot-dom\";\nimport { css, cx } from \"@crab-dev/css\";\nimport AutoSizer from \"@crab-dev/rc-auto-sizer\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Virtual, { type VirtualHandle } from \"@crab-dev/rc-virtual\";\n\nconst ROW_COUNT = 1_000_000;\n\nconst numberFormat = new Intl.NumberFormat(\"zh-CN\");\n\nconst demoStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: ${token.space[\"section-gap\"]};\n    width: 100%;\n    min-width: 0;\n    color: ${token.color.text.primary};\n    font-family: ${token.typography.body.large[\"font-family\"]};\n    font-size: ${token.typography.body.large[\"font-size\"]};\n    font-weight: ${token.typography.body.large[\"font-weight\"]};\n    line-height: ${token.typography.body.large[\"line-height\"]};\n    @media (forced-colors: active) {\n        color: CanvasText;\n    }\n`;\n\nconst actionsStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space[\"component-gap\"]};\n`;\n\nconst captionStyle = css`\n    margin: 0;\n    color: ${token.color.text.secondary};\n    font-size: ${token.typography.body.medium[\"font-size\"]};\n    line-height: ${token.typography.body.medium[\"line-height\"]};\n    @media (forced-colors: active) {\n        color: CanvasText;\n    }\n`;\n\nconst viewportStyle = css`\n    position: relative;\n    height: calc(${token.size.field} * 6);\n    min-width: 0;\n    background: ${token.color.surface.content};\n    padding-block: ${token.space[\"component-gap\"]};\n    & [role=\"list\"]:focus-visible {\n        outline: calc(${token.space[\"inline-gap\"]} / 2) solid ${token.color.focus.ring};\n        outline-offset: calc(${token.space[\"inline-gap\"]} / -2);\n    }\n    @media (forced-colors: active) {\n        background: Canvas;\n        & [role=\"list\"]:focus-visible { outline-color: Highlight; }\n    }\n    @media (prefers-reduced-motion: reduce) {\n        & [role=\"list\"] { scroll-behavior: auto; }\n    }\n`;\n\nconst rowStyle = css`\n    display: flex;\n    align-items: center;\n    box-sizing: border-box;\n    height: ${token.size.field};\n    padding-inline: ${token.space[\"section-gap\"]};\n    white-space: nowrap;\n    font-variant-numeric: tabular-nums;\n`;\n\nconst measurementStyle = css`\n    position: absolute;\n    inset-block-start: 0;\n    inset-inline-start: 0;\n    width: 100%;\n    visibility: hidden;\n    pointer-events: none;\n`;\n\nconst topSpaceStyle = css`\n    height: var(--crab-rc-virtual-top-padding-height, 0px);\n`;\n\nconst bottomSpaceStyle = css`\n    height: var(--crab-rc-virtual-bottom-padding-height, 0px);\n`;\n\nexport default function MillionDemo() {\n    const gridRef = useRef\u003cVirtualHandle>(null);\n    const [rowHeight, setRowHeight] = useState(0);\n    const listId = useId();\n    const helpId = useId();\n\n    const measureRow = (element: HTMLDivElement | null) => {\n        if (!element) return;\n        // 读取实际 CSS 行高，让主题和密度变化同步更新虚拟轴；不预先创建数据行。\n        const observer = new ResizeObserver(([entry]) => {\n            const height = entry?.borderBoxSize[0]?.blockSize ?? entry?.contentRect.height ?? 0;\n            if (height > 0) setRowHeight(height);\n        });\n        observer.observe(element);\n        return () => observer.disconnect();\n    };\n\n    const jumpTo = (rowIndex: number) => {\n        gridRef.current?.scrollToCell({ rowIndex: Math.max(0, Math.min(ROW_COUNT - 1, rowIndex)) });\n    };\n\n    return (\n        \u003cdiv className={demoStyle}>\n            \u003cdiv>1,000,000 条记录\u003c/div>\n            \u003cdiv className={actionsStyle} role=\"group\" aria-label=\"快速定位记录\">\n                \u003cButton appearance=\"outlined\" aria-controls={listId} onClick={() => jumpTo(0)}>第一条\u003c/Button>\n                \u003cButton appearance=\"outlined\" aria-controls={listId} onClick={() => jumpTo(499_999)}>第 500,000 条\u003c/Button>\n                \u003cButton appearance=\"outlined\" aria-controls={listId} onClick={() => jumpTo(ROW_COUNT - 1)}>最后一条\u003c/Button>\n            \u003c/div>\n            \u003cp id={helpId} className={captionStyle}>滚轮或拖动滚动条浏览；聚焦列表后可用方向键、Page Up / Down、Home / End。\u003c/p>\n            \u003cdiv className={viewportStyle}>\n                \u003cdiv ref={measureRow} className={cx(rowStyle, measurementStyle)} aria-hidden=\"true\" />\n                \u003cAutoSizer>\n                    {({ width, height }) => rowHeight > 0 && width > 0 && height > 0 ? (\n                        \u003cVirtual\n                            gridRef={gridRef}\n                            id={listId}\n                            role=\"list\"\n                            aria-label=\"百万条示例记录\"\n                            aria-describedby={helpId}\n                            tabIndex={0}\n                            viewportWidth={width}\n                            viewportHeight={height}\n                            gridTemplateColumns={{ count: 1, itemSize: width }}\n                            gridTemplateRows={{ count: ROW_COUNT, itemSize: rowHeight }}\n                            overscanRowCount={2}\n                            onKeyDown={event => {\n                                const firstRow = gridRef.current?.getScrollCellPosition().rowIndex ?? 0;\n                                const pageSize = Math.max(1, Math.ceil(height / rowHeight));\n                                const targets: Record\u003cstring, number> = {\n                                    Home: 0,\n                                    End: ROW_COUNT - 1,\n                                    ArrowUp: firstRow - 1,\n                                    ArrowDown: firstRow + pageSize,\n                                    PageUp: firstRow - pageSize,\n                                    PageDown: firstRow + pageSize * 2 - 1,\n                                };\n                                const target = targets[event.key];\n                                if (target == null) return;\n                                event.preventDefault();\n                                jumpTo(target);\n                            }}\n                            renderRows={([start, end]) => (\n                                \u003c>\n                                    \u003cdiv className={topSpaceStyle} aria-hidden=\"true\" />\n                                    {Array.from({ length: end - start + 1 }, (_, offset) => {\n                                        const index = start + offset;\n                                        return (\n                                            \u003cdiv\n                                                key={index}\n                                                className={rowStyle}\n                                                role=\"listitem\"\n                                                aria-posinset={index + 1}\n                                                aria-setsize={ROW_COUNT}\n                                            >\n                                                记录 {numberFormat.format(index + 1)}\n                                            \u003c/div>\n                                        );\n                                    })}\n                                    \u003cdiv className={bottomSpaceStyle} aria-hidden=\"true\" />\n                                \u003c/>\n                            )}\n                        />\n                    ) : null}\n                \u003c/AutoSizer>\n            \u003c/div>\n            \u003cp className={captionStyle}>仅挂载当前视口及上下各 2 条预渲染记录，不预先创建百万条对象或行高数组。\u003c/p>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-virtual/workbench/?__wake_demo=docs%2Fdemos%2Fmillion.demo.tsx",
        "workbenchPath": "/components/rc-virtual/workbench/#/components/docs%2Fdemos%2Fmillion.demo.tsx",
        "density": "spacious",
        "group": null
    },
    {
        "id": "docs/demos/simple.demo.tsx",
        "title": "基础示例",
        "description": "虚拟滚动组件的基础使用示例",
        "learning": {
            "components": [
                "RcVirtual"
            ],
            "props": [
                "viewportHeight",
                "viewportWidth",
                "gridTemplateColumns",
                "gridTemplateRows",
                "renderRows"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { type Child } from \"@crab-dev/aot-dom\";\nimport RcVirtual from \"@crab-dev/rc-virtual\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst mockRowData = () => {\n    const mockData = []\n    for (let i = 0; i \u003c 20000; i += 1) {\n        mockData.push({\n            a: `a-${i}`,\n            b: `b-${i}`,\n            c: `c-${i}`,\n            d: `d-${i}`,\n            e: `e-${i}`,\n            f: `f-${i}`,\n        })\n    }\n    return mockData;\n}\n\nconst cellStyle = css`\n\tdisplay: inline-flex;\n\talign-items: center;\n\tvertical-align: top;\n\tbox-sizing: border-box;\n\theight: 100%;\n\tborder: 1px solid ${token.color.border.default};\n    color: ${token.color.text.primary};\n    background: ${token.color.surface.content};\n`\n\nconst paddingLeft = (\n    \u003cdiv\n        key=\"virtual-left-padding\"\n        className={css`\n\t\t\tdisplay: inline-block;\n\t\t\tvertical-align: top;\n\t\t\tbox-sizing: border-box;\n\t\t\twidth: var(--crab-rc-virtual-left-padding-width, 0px);\n\t\t\theight: 100%;\n\t\t`}\n    />\n)\n\nconst paddingRight = (\n    \u003cdiv\n        key=\"virtual-right-padding\"\n        className={css`\n\t\t\tdisplay: inline-block;\n\t\t\tvertical-align: top;\n\t\t\tbox-sizing: border-box;\n\t\t\twidth: var(--crab-rc-virtual-right-padding-width, 0px);\n\t\t\theight: 100%;\n\t\t`}\n    />\n)\n\nconst paddingBottom = (\n    \u003cdiv\n        key=\"virtual-bottom-padding\"\n        className={css`\n\t\t\tdisplay: block;\n\t\t\tbox-sizing: border-box;\n\t\t\theight: var(--crab-rc-virtual-bottom-padding-height, 0px);\n\t\t\twidth: 100%;\n\t\t`}\n    />\n)\n\nconst mockData = mockRowData();\n\nconst gridTemplateColumns = [120, 120, 120, 120, 120, 120]\n\nconst ROW_HEIGHT = 24;\n\nconst totalWidth = gridTemplateColumns.reduce((a, b) => a + b, 0);\n\nconst SimpleDemo = () => {\n    return (\n        \u003cRcVirtual\n            viewportHeight={400}\n            viewportWidth={300}\n            gridTemplateColumns={gridTemplateColumns}\n            gridTemplateRows={{ count: mockData.length, itemSize: ROW_HEIGHT }}\n            renderRows={(rowRange, columnRange) => {\n                const rows: Child[] = [\n                    \u003cdiv\n                        key=\"virtual-top-padding\"\n                        className={css`\n\t\t\t\t\t\t\tdisplay: block;\n\t\t\t\t\t\t\tbox-sizing: border-box;\n\t\t\t\t\t\t\theight: var(--crab-rc-virtual-top-padding-height, 0px);\n\t\t\t\t\t\t\twidth: 100%;\n\t\t\t\t\t\t`}\n                    />\n                ];\n\n                for (let rowIndex = rowRange[0]; rowIndex \u003c= rowRange[1]; rowIndex += 1) {\n                    const node = mockData[rowIndex];\n                    const cells: Child[] = [];\n                    for (let colIndex = columnRange[0]; colIndex \u003c= columnRange[1]; colIndex += 1) {\n                        const keys = Object.keys(node) as (keyof typeof node)[];\n                        cells.push(\n                            \u003cdiv\n                                key={`cell-${rowIndex}-${colIndex}`}\n                                className={cellStyle}\n                                style={{ width: `${gridTemplateColumns[colIndex]}px` }}\n                            >\n                                {node[keys[colIndex]]}\n                            \u003c/div>\n                        );\n                    }\n\n                    rows.push(\n                        \u003cdiv\n                            key={`row-${rowIndex}`}\n                            className={css`\n\t\t\t\t\t\t\t\twhite-space: nowrap;\n                                font-family: ${token.typography.body['font-family']};\n                                font-size: ${token.typography.body['font-size']};\n                                font-weight: ${token.typography.body['font-weight']};\n                                line-height: ${token.typography.body['line-height']};\n\t\t\t\t\t\t\t`}\n                            style={{\n                                height: `${ROW_HEIGHT}px`,\n                                width: `${totalWidth}px`,\n                            }}\n                        >\n                            {paddingLeft}\n                            {cells}\n                            {paddingRight}\n                        \u003c/div>\n                    );\n                }\n\n                rows.push(paddingBottom);\n                return rows;\n            }}\n        />\n    )\n}\n\nexport default SimpleDemo;\n",
        "previewPath": "/components/rc-virtual/workbench/?__wake_demo=docs%2Fdemos%2Fsimple.demo.tsx",
        "workbenchPath": "/components/rc-virtual/workbench/#/components/docs%2Fdemos%2Fsimple.demo.tsx",
        "density": "spacious",
        "group": null
    },
    {
        "id": "docs/demos/variable.demo.tsx",
        "title": "配送中心 · 出库复核日志",
        "description": "30 万条出库记录。复核异常多占一行，直接定位异常单后可上下滚动核对相邻出库单。",
        "learning": {
            "components": [
                "Button",
                "AutoSizer",
                "Virtual"
            ],
            "props": [
                "onClick",
                "gridRef",
                "role",
                "aria-label",
                "tabIndex",
                "viewportWidth",
                "viewportHeight",
                "gridTemplateColumns",
                "gridTemplateRows",
                "overscanRowCount",
                "smoothWheel",
                "renderRows"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { useRef } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport AutoSizer from \"@crab-dev/rc-auto-sizer\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Virtual, { type VirtualHandle } from \"@crab-dev/rc-virtual\";\n\nconst viewport = css`position: relative; height: 288px;`;\n\nconst row = css`\n    display: flex;\n    flex-direction: column;\n    justify-content: center;\n    box-sizing: border-box;\n    padding-inline: ${token.space[\"component-gap\"]};\n    border-bottom: 1px solid ${token.color.border.default};\n    white-space: nowrap;\n    overflow: hidden;\n    font-variant-numeric: tabular-nums;\n`;\n\nconst top = css`height: var(--crab-rc-virtual-top-padding-height, 0px);`;\n\nconst bottom = css`height: var(--crab-rc-virtual-bottom-padding-height, 0px);`;\n\nexport default function DispatchLog() {\n    const grid = useRef\u003cVirtualHandle>(null);\n    const heights = Array.from({ length: 300000 }, (_, i) => i % 97 === 0 ? 68 : 40);\n    return \u003csection>\n        \u003cButton onClick={() => grid.current?.scrollToCell({ rowIndex: 0 })}>回到首单\u003c/Button>\n        \u003cButton onClick={() => grid.current?.scrollToCell({ rowIndex: 97 * 2400 })}>复核 CK-232801\u003c/Button>\n        \u003cdiv className={viewport}>\n            \u003cAutoSizer>{({ width, height }) => (\n                \u003cVirtual gridRef={grid} role=\"list\" aria-label=\"出库复核记录\" tabIndex={0}\n                    viewportWidth={width} viewportHeight={height}\n                    gridTemplateColumns={{ count: 1, itemSize: width }}\n                    gridTemplateRows={heights} overscanRowCount={2} smoothWheel\n                    renderRows={([start, end]) => \u003c>\n                        \u003cdiv className={top} aria-hidden=\"true\" />\n                        {Array.from({ length: end - start + 1 }, (_, offset) => {\n                            const i = start + offset;\n                            return \u003cdiv key={i} className={row} role=\"listitem\" aria-posinset={i + 1}\n                                aria-setsize={heights.length} style={{ height: heights[i] + 'px' }}>\n                                \u003cspan>CK-{String(i + 1).padStart(6, '0')}　月台 {i % 8 + 1}　{heights[i] > 40 ? '待复核' : '已放行'}\u003c/span>\n                                {heights[i] > 40 && \u003csmall>少扫 1 箱，请核对装车清单。\u003c/small>}\n                            \u003c/div>;\n                        })}\n                        \u003cdiv className={bottom} aria-hidden=\"true\" />\n                    \u003c/>} />\n            )}\u003c/AutoSizer>\n        \u003c/div>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-virtual/workbench/?__wake_demo=docs%2Fdemos%2Fvariable.demo.tsx",
        "workbenchPath": "/components/rc-virtual/workbench/#/components/docs%2Fdemos%2Fvariable.demo.tsx",
        "density": "spacious",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
