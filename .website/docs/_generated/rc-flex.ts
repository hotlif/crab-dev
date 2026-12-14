/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "排列方向",
        "description": "切换 direction，比较四个色块在同一块区域中横向等分和纵向等分的效果。",
        "learning": {
            "components": [
                "Flex",
                "Segmented"
            ],
            "props": [
                "direction",
                "gap",
                "align",
                "wrap",
                "aria-label",
                "options",
                "value",
                "onValueChange",
                "role"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport Segmented from \"@crab-dev/rc-segmented\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst frame = css`\n    box-sizing: border-box;\n    block-size: 172px;\n    padding: 12px;\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.control};\n`;\n\nconst tile = css`\n    display: grid;\n    place-items: center;\n    flex: 1 1 0;\n    min-inline-size: 0;\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.shape.control};\n    background: ${token.color.brand.container};\n    color: ${token.color.brand['on-container']};\n    font-weight: 600;\n    &:nth-child(even) {\n        background: ${token.color.secondary.container};\n        color: ${token.color.secondary['on-container']};\n    }\n`;\n\nexport default function BasicDemo() {\n    const [direction, setDirection] = useState\u003c'row' | 'column'>('row');\n\n    return (\n        \u003cFlex direction=\"column\" gap={12} style={{ width: '100%' }}>\n            \u003cFlex align=\"center\" wrap=\"wrap\" gap={12}>\n                \u003cSegmented\n                    aria-label=\"排列方向\"\n                    options={[{ label: '横向', value: 'row' }, { label: '纵向', value: 'column' }]}\n                    value={direction}\n                    onValueChange={value => setDirection(value === 'column' ? 'column' : 'row')}\n                />\n                \u003ccode>{`direction=\"${direction}\"`}\u003c/code>\n            \u003c/Flex>\n            \u003cFlex role=\"group\" aria-label=\"方向预览\" direction={direction} gap={8} className={frame}>\n                {[1, 2, 3, 4].map(number => \u003cdiv key={number} className={tile}>{number}\u003c/div>)}\n            \u003c/Flex>\n        \u003c/Flex>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": "基础布局"
    },
    {
        "id": "docs/demos/align.demo.tsx",
        "title": "主轴与交叉轴对齐",
        "description": "用 justify 分配水平方向的剩余空间，再用 align 比较四个不同高度色块的顶部、中心和底部。",
        "learning": {
            "components": [
                "Flex",
                "RadioGroup",
                "Radio"
            ],
            "props": [
                "direction",
                "gap",
                "aria-labelledby",
                "value",
                "onValueChange",
                "role",
                "aria-label",
                "justify",
                "align"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useId, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport Radio, { RadioGroup } from \"@crab-dev/rc-radio\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst justifications = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] as const;\n\nconst alignments = ['flex-start', 'center', 'flex-end'] as const;\n\nconst heights = [44, 72, 32, 56];\n\nconst frame = css`\n    box-sizing: border-box;\n    block-size: 148px;\n    padding: 12px;\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.control};\n`;\n\nconst tile = css`\n    display: grid;\n    place-items: center;\n    inline-size: clamp(24px, 11%, 56px);\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.shape.control};\n    background: ${token.color.brand.container};\n    color: ${token.color.brand['on-container']};\n    font-weight: 600;\n    &:nth-child(even) {\n        background: ${token.color.secondary.container};\n        color: ${token.color.secondary['on-container']};\n    }\n`;\n\nexport default function AlignDemo() {\n    const [justify, setJustify] = useState\u003c(typeof justifications)[number]>('space-between');\n    const [align, setAlign] = useState\u003c(typeof alignments)[number]>('center');\n    const justifyId = useId();\n    const alignId = useId();\n\n    return (\n        \u003cFlex direction=\"column\" gap={16} style={{ width: '100%' }}>\n            \u003cFlex direction=\"column\" gap={4}>\n                \u003cspan id={justifyId}>主轴 \u003ccode>justify\u003c/code>\u003c/span>\n                \u003cRadioGroup aria-labelledby={justifyId} value={justify} onValueChange={value => setJustify(value as typeof justify)}>\n                    {justifications.map(value => \u003cRadio key={value} value={value}>{value}\u003c/Radio>)}\n                \u003c/RadioGroup>\n            \u003c/Flex>\n            \u003cFlex direction=\"column\" gap={4}>\n                \u003cspan id={alignId}>交叉轴 \u003ccode>align\u003c/code>\u003c/span>\n                \u003cRadioGroup aria-labelledby={alignId} value={align} onValueChange={value => setAlign(value as typeof align)}>\n                    {alignments.map(value => \u003cRadio key={value} value={value}>{value}\u003c/Radio>)}\n                \u003c/RadioGroup>\n            \u003c/Flex>\n            \u003cFlex role=\"group\" aria-label=\"对齐预览\" justify={justify} align={align} gap={6} className={frame}>\n                {heights.map((height, index) => \u003cdiv key={height} className={tile} style={{ height }}>{index + 1}\u003c/div>)}\n            \u003c/Flex>\n        \u003c/Flex>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Falign.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Falign.demo.tsx",
        "density": "regular",
        "group": "基础布局"
    },
    {
        "id": "docs/demos/gap.demo.tsx",
        "title": "间距",
        "description": "切换三个常用间距，或用滑块逐像素调整文件类型标签之间的留白。",
        "learning": {
            "components": [
                "Flex",
                "RadioGroup",
                "Radio",
                "Slider",
                "Tag"
            ],
            "props": [
                "direction",
                "gap",
                "wrap",
                "align",
                "aria-label",
                "size",
                "value",
                "onValueChange",
                "aria-valuetext",
                "min",
                "max",
                "step"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport Radio, { RadioGroup } from \"@crab-dev/rc-radio\";\nimport Slider from \"@crab-dev/rc-slider\";\nimport Tag from \"@crab-dev/rc-tag\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst spacingOptions = [\n    { label: '小', value: 8 },\n    { label: '中', value: 16 },\n    { label: '大', value: 24 },\n    { label: '自定义', value: 'custom' },\n];\n\nconst fileTypes = ['文档', '表格', '演示', '图像'];\n\nexport default function GapDemo() {\n    const [preset, setPreset] = useState\u003cstring | number>(16);\n    const [customGap, setCustomGap] = useState(32);\n    const gap = typeof preset === 'number' ? preset : customGap;\n\n    return (\n        \u003cFlex direction=\"column\" gap={16}>\n            \u003cFlex wrap=\"wrap\" align=\"center\" gap={12}>\n                \u003cRadioGroup aria-label=\"间距档位\" size=\"small\" value={preset} onValueChange={setPreset}>\n                    {spacingOptions.map(option => \u003cRadio key={option.value} value={option.value}>{option.label}\u003c/Radio>)}\n                \u003c/RadioGroup>\n                \u003ccode>{`gap={${gap}}`}\u003c/code>\n            \u003c/Flex>\n            {preset === 'custom' && (\n                \u003cSlider\n                    aria-label=\"自定义间距\"\n                    aria-valuetext={`${gap} 像素`}\n                    min={0} max={40} step={1}\n                    value={customGap}\n                    onValueChange={setCustomGap}\n                    style={{ inlineSize: 'min(100%, 240px)' }}\n                />\n            )}\n            \u003cFlex\n                role=\"group\" aria-label=\"文件类型\" wrap=\"wrap\" align=\"center\" gap={gap}\n                style={{\n                    padding: '16px',\n                    minBlockSize: '80px',\n                    boxSizing: 'border-box',\n                    border: `1px solid ${token.color.border.default}`,\n                    borderRadius: token.shape.control,\n                }}\n            >\n                {fileTypes.map(label => \u003cTag key={label} color=\"primary\">{label}\u003c/Tag>)}\n            \u003c/Flex>\n        \u003c/Flex>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Fgap.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Fgap.demo.tsx",
        "density": "regular",
        "group": "基础布局"
    },
    {
        "id": "docs/demos/wrap.demo.tsx",
        "title": "换行",
        "description": "拖动滑块收窄容器，再切换换行方式。每个阶段保持原宽，单行模式可以横向滚动。",
        "learning": {
            "components": [
                "Flex",
                "Segmented",
                "Slider",
                "Tag"
            ],
            "props": [
                "direction",
                "gap",
                "wrap",
                "align",
                "aria-label",
                "size",
                "options",
                "value",
                "onValueChange",
                "aria-valuetext",
                "min",
                "max"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport Segmented from \"@crab-dev/rc-segmented\";\nimport Slider from \"@crab-dev/rc-slider\";\nimport Tag from \"@crab-dev/rc-tag\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst stages = ['需求', '调研', '原型', '设计', '开发', '联调', '验收', '上线'];\n\nconst wrapOptions = [\n    { label: '自动换行', value: 'wrap' },\n    { label: '不换行', value: 'nowrap' },\n];\n\nexport default function WrapDemo() {\n    const [wrap, setWrap] = useState\u003c'wrap' | 'nowrap'>('wrap');\n    const [width, setWidth] = useState(100);\n\n    return (\n        \u003cFlex direction=\"column\" gap={16} style={{ maxInlineSize: '520px' }}>\n            \u003cFlex wrap=\"wrap\" align=\"center\" gap={12}>\n                \u003cSegmented\n                    aria-label=\"换行方式\" size=\"small\" options={wrapOptions} value={wrap}\n                    onValueChange={value => setWrap(value === 'nowrap' ? 'nowrap' : 'wrap')}\n                />\n                \u003ccode>{`wrap=\"${wrap}\"`}\u003c/code>\n            \u003c/Flex>\n            \u003cFlex align=\"center\" wrap=\"wrap\" gap={12}>\n                \u003cspan>容器宽度 {width}%\u003c/span>\n                \u003cSlider\n                    aria-label=\"容器宽度\" aria-valuetext={`${width}%`}\n                    min={50} max={100} step={1} value={width} onValueChange={setWidth}\n                    style={{ flex: '1 1 120px', minInlineSize: 0, maxInlineSize: '200px' }}\n                />\n            \u003c/Flex>\n            \u003cFlex\n                role=\"group\" aria-label=\"项目阶段\" tabIndex={wrap === 'nowrap' ? 0 : undefined}\n                wrap={wrap} gap={8}\n                style={{\n                    inlineSize: `${width}%`,\n                    padding: '12px',\n                    boxSizing: 'border-box',\n                    overflowX: 'auto',\n                    border: `1px solid ${token.color.border.default}`,\n                    borderRadius: token.shape.control,\n                }}\n            >\n                {stages.map(stage => (\n                    \u003cTag key={stage} color=\"primary\" style={{ flex: '0 0 64px', justifyContent: 'center' }}>\n                        {stage}\n                    \u003c/Tag>\n                ))}\n            \u003c/Flex>\n        \u003c/Flex>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Fwrap.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Fwrap.demo.tsx",
        "density": "regular",
        "group": "基础布局"
    },
    {
        "id": "docs/demos/combination.demo.tsx",
        "title": "嵌套布局",
        "description": "外层 Flex 并排放置日期与活动信息，内层纵向排列标题、地点和操作。展开日程可以看到内容区如何增高。",
        "learning": {
            "components": [
                "Card",
                "Flex",
                "Button"
            ],
            "props": [
                "variant",
                "align",
                "wrap",
                "gap",
                "direction",
                "justify",
                "appearance",
                "aria-expanded",
                "aria-controls",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport Card from \"@crab-dev/rc-card\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useId, useState } from \"@crab-dev/aot-dom\";\n\nconst dateStyle = css`\n    flex: none;\n    width: 76px;\n    height: 84px;\n    border-radius: 8px;\n    background: ${token.color.brand.container};\n    color: ${token.color.brand['on-container']};\n    font-variant-numeric: tabular-nums;\n    strong { font-size: 32px; line-height: 1; }\n`;\n\nconst detailsStyle = css`\n    margin: 0;\n    padding-inline-start: 1.25em;\n    color: ${token.color.text.secondary};\n`;\n\nexport default function CombinationDemo() {\n    const [expanded, setExpanded] = useState(false);\n    const detailsId = useId();\n    return (\n        \u003cCard variant=\"outlined\" style={{ maxWidth: '480px' }}>\n            \u003cFlex align=\"flex-start\" wrap=\"wrap\" gap={20}>\n                \u003cFlex direction=\"column\" align=\"center\" justify=\"center\" gap={4} className={dateStyle}>\n                    \u003cspan>十月\u003c/span>\n                    \u003cstrong>24\u003c/strong>\n                \u003c/Flex>\n                \u003cFlex direction=\"column\" align=\"flex-start\" gap={8} style={{ flex: '1 1 170px', minWidth: 0 }}>\n                    \u003cstrong>汉字排印工作坊\u003c/strong>\n                    \u003cspan>14:00–16:00 · 二楼设计教室\u003c/span>\n                    \u003cButton\n                        appearance=\"outlined\"\n                        aria-expanded={expanded}\n                        aria-controls={detailsId}\n                        onClick={() => setExpanded(!expanded)}\n                    >\n                        {expanded ? '收起日程' : '查看日程'}\n                    \u003c/Button>\n                    \u003cul id={detailsId} className={detailsStyle} hidden={!expanded}>\n                        \u003cli>14:00　字形与字距\u003c/li>\n                        \u003cli>15:00　双人排版练习\u003c/li>\n                    \u003c/ul>\n                \u003c/Flex>\n            \u003c/Flex>\n        \u003c/Card>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Fcombination.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Fcombination.demo.tsx",
        "density": "regular",
        "group": "组合布局"
    },
    {
        "id": "docs/demos/virtual-list.demo.tsx",
        "title": "虚拟列表 · 切换行高",
        "description": "在一万条测绘档案中切换行高。聚焦列表后，按 End 跳到末条，按 Home 返回首条。",
        "learning": {
            "components": [
                "Flex",
                "Segmented",
                "Tag"
            ],
            "props": [
                "direction",
                "gap",
                "align",
                "wrap",
                "size",
                "aria-label",
                "value",
                "options",
                "onValueChange",
                "virtual",
                "color"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport Segmented from \"@crab-dev/rc-segmented\";\nimport Tag from \"@crab-dev/rc-tag\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\n\nconst places = ['青溪', '白沙港', '石门湾', '南湖', '松岭'];\n\nconst projects = ['高程复测', '控制点巡检', '地形测量'];\n\nconst states = [\n    { label: '已归档', color: 'success' }, { label: '待复核', color: 'warning' },\n    { label: '复核中', color: 'primary' },\n];\n\nconst rowStyle = css`\n    height: 100%;\n    box-sizing: border-box;\n    padding-inline: ${token.space['component-gap']};\n    border-bottom: 1px solid ${token.color.border.default};\n`;\n\nconst titleStyle = css`\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n    line-height: 1.25;\n`;\n\nconst detailStyle = css`\n    white-space: nowrap;\n    line-height: 1.2;\n    font-variant-numeric: tabular-nums;\n    color: ${token.color.text.secondary};\n`;\n\nexport default function VirtualListDemo() {\n    const [itemHeight, setItemHeight] = useState(40);\n    return (\n        \u003cFlex direction=\"column\" gap={12}>\n            \u003cFlex align=\"center\" wrap=\"wrap\" gap={8}>\n                \u003cspan>行高\u003c/span>\n                \u003cSegmented size=\"small\" aria-label=\"档案行高\" value={itemHeight}\n                    options={[{ label: '紧凑 40 px', value: 40 }, { label: '舒展 64 px', value: 64 }]}\n                    onValueChange={value => setItemHeight(Number(value))} />\n            \u003c/Flex>\n            \u003cFlex aria-label=\"测绘档案\" style={{ height: '240px' }} virtual={{\n                itemCount: 10_000,\n                itemHeight,\n                getItemKey: index => index + 10001,\n                renderItem: index => {\n                    const place = places[index % places.length];\n                    const project = projects[index % projects.length];\n                    const state = states[index % states.length];\n                    const batch = Math.floor(index / (places.length * projects.length)) + 1;\n                    const title = `${place} · ${project}`;\n                    return (\n                        \u003cFlex align=\"center\" gap={8} className={rowStyle}>\n                            \u003cFlex direction=\"column\" style={{ minWidth: 0, flex: 1 }}>\n                                \u003cstrong className={titleStyle} title={title}>{title}\u003c/strong>\n                                \u003csmall className={detailStyle}>{index + 10001}\u003c/small>\n                                {itemHeight === 64 && \u003csmall className={detailStyle}>外业记录 · 第 {batch} 批\u003c/small>}\n                            \u003c/Flex>\n                            \u003cTag size=\"small\" color={state.color}>{state.label}\u003c/Tag>\n                        \u003c/Flex>\n                    );\n                },\n            }} />\n        \u003c/Flex>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Fvirtual-list.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Fvirtual-list.demo.tsx",
        "density": "regular",
        "group": "虚拟滚动"
    },
    {
        "id": "docs/demos/virtual-cards.demo.tsx",
        "title": "虚拟卡片 · 调整卡宽",
        "description": "切换卡宽或缩窄预览区，观察每行能容纳多少张图幅。向下滚动可继续浏览 1,001 张图幅。",
        "learning": {
            "components": [
                "Flex",
                "Segmented",
                "Card",
                "Tag"
            ],
            "props": [
                "direction",
                "gap",
                "align",
                "wrap",
                "size",
                "aria-label",
                "value",
                "options",
                "onValueChange",
                "virtual",
                "variant",
                "justify"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Card from \"@crab-dev/rc-card\";\nimport Flex from \"@crab-dev/rc-flex\";\nimport Segmented from \"@crab-dev/rc-segmented\";\nimport Tag from \"@crab-dev/rc-tag\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\n\nconst sheets = ['青溪西岸', '白沙港区', '石门湾南', '南湖北岸', '松岭山麓'];\n\nconst layers = [\n    { label: '地形', color: 'default', scale: '1∶5,000' },\n    { label: '水系', color: 'primary', scale: '1∶2,000' },\n    { label: '植被', color: 'success', scale: '1∶1,000' },\n];\n\nconst captionStyle = css`\n    white-space: nowrap;\n    font-variant-numeric: tabular-nums;\n    color: ${token.color.text.secondary};\n`;\n\nexport default function VirtualCardsDemo() {\n    const [itemWidth, setItemWidth] = useState(144);\n    return (\n        \u003cFlex direction=\"column\" gap={12}>\n            \u003cFlex align=\"center\" wrap=\"wrap\" gap={8}>\n                \u003cspan>卡宽（px）\u003c/span>\n                \u003cSegmented size=\"small\" aria-label=\"图幅卡宽\" value={itemWidth}\n                    options={[144, 192, 240]}\n                    onValueChange={value => setItemWidth(Number(value))} />\n            \u003c/Flex>\n            \u003cFlex aria-label=\"地形图图幅\" style={{ height: '232px' }} gap={8} virtual={{\n                itemCount: 1_001,\n                itemWidth,\n                itemHeight: 104,\n                getItemKey: index => index + 41001,\n                renderItem: index => {\n                    const sheet = sheets[index % sheets.length];\n                    const layer = layers[index % layers.length];\n                    return (\n                        \u003cCard size=\"small\" variant=\"outlined\" style={{ height: '100%', boxSizing: 'border-box' }}>\n                            \u003cFlex direction=\"column\" gap={4}>\n                                \u003cFlex align=\"center\" justify=\"space-between\" gap={4}>\n                                    \u003cTag size=\"small\" color={layer.color}>{layer.label}\u003c/Tag>\n                                    \u003csmall className={captionStyle}>{layer.scale}\u003c/small>\n                                \u003c/Flex>\n                                \u003cstrong>{sheet}\u003c/strong>\n                                \u003csmall className={captionStyle}>图幅 {index + 41001}\u003c/small>\n                            \u003c/Flex>\n                        \u003c/Card>\n                    );\n                },\n            }} />\n        \u003c/Flex>\n    );\n}\n",
        "previewPath": "/components/rc-flex/workbench/?__wake_demo=docs%2Fdemos%2Fvirtual-cards.demo.tsx",
        "workbenchPath": "/components/rc-flex/workbench/#/components/docs%2Fdemos%2Fvirtual-cards.demo.tsx",
        "density": "regular",
        "group": "虚拟滚动"
    }
] as const satisfies readonly ComponentDemoRecord[];
