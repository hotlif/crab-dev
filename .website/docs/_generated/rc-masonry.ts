/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "默认 2 列瀑布流布局，省略 gutter 时使用主题令牌间距。",
        "learning": {
            "components": [
                "Masonry"
            ],
            "props": [
                "columns"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { cx, css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Masonry from \"@crab-dev/rc-masonry\";\n\nconst itemStyle = css`\n    box-sizing: border-box;\n    border-radius: ${token.shape.card}; padding: ${token.space['card-padding']};\n    border: 1px solid ${token.color.border.subtle};\n    box-shadow: ${token.shadow.card};\n    color: ${token.color.brand['on-container']}; background: ${token.color.brand.container};\n    font-size: ${token.typography.body.medium['font-size']}; font-weight: ${token.typography.label['font-weight']};\n    &:nth-child(3n + 2) { color: ${token.color.secondary['on-container']}; background: ${token.color.secondary.container}; }\n    &:nth-child(3n) { color: ${token.color.tertiary['on-container']}; background: ${token.color.tertiary.container}; }\n    @media (forced-colors: active) {\n        && {\n            forced-color-adjust: none;\n            color: CanvasText;\n            background: Canvas;\n            border-color: CanvasText;\n            box-shadow: none;\n        }\n    }\n`;\n\nconst heightStyles: Record\u003cnumber, string> = {\n    80: css`height: calc(${token.size[40]} * 2);`,\n    90: css`height: calc(${token.size[40]} * 2.25);`,\n    100: css`height: calc(${token.size[40]} * 2.5);`,\n    110: css`height: calc(${token.size[40]} * 2.75);`,\n    120: css`height: calc(${token.size[40]} * 3);`,\n    140: css`height: calc(${token.size[40]} * 3.5);`,\n    150: css`height: calc(${token.size[40]} * 3.75);`,\n    160: css`height: calc(${token.size[40]} * 4);`,\n    180: css`height: calc(${token.size[40]} * 4.5);`,\n    200: css`height: calc(${token.size[40]} * 5);`,\n};\n\nconst items = [\n    { height: 120 },\n    { height: 180 },\n    { height: 100 },\n    { height: 200 },\n    { height: 140 },\n    { height: 160 },\n];\n\nconst BasicDemo = () => {\n    return (\n        \u003cMasonry columns={2}>\n            {items.map((item, i) => (\n                \u003cdiv\n                    key={i}\n                    className={cx.call(undefined, itemStyle, heightStyles[item.height])}\n\n                >\n                    Item {i + 1} — {item.height}px\n                \u003c/div>\n            ))}\n        \u003c/Masonry>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-masonry/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-masonry/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "spacious",
        "group": "布局与阅读顺序"
    },
    {
        "id": "docs/demos/columns.demo.tsx",
        "title": "多列布局",
        "description": "通过 `columns` 属性控制列数",
        "learning": {
            "components": [
                "Select",
                "Masonry"
            ],
            "props": [
                "label",
                "value",
                "options",
                "onValueChange",
                "columns",
                "gutter"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import Select from \"@crab-dev/rc-select\";\nimport { cx, css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Masonry from \"@crab-dev/rc-masonry\";\n\nconst itemStyle = css`\n    box-sizing: border-box;\n    border-radius: ${token.shape.card}; padding: ${token.space['card-padding']};\n    border: 1px solid ${token.color.border.subtle};\n    box-shadow: ${token.shadow.card};\n    color: ${token.color.brand['on-container']}; background: ${token.color.brand.container};\n    font-size: ${token.typography.body.medium['font-size']}; font-weight: ${token.typography.label['font-weight']};\n    &:nth-child(3n + 2) { color: ${token.color.secondary['on-container']}; background: ${token.color.secondary.container}; }\n    &:nth-child(3n) { color: ${token.color.tertiary['on-container']}; background: ${token.color.tertiary.container}; }\n    @media (forced-colors: active) {\n        && {\n            forced-color-adjust: none;\n            color: CanvasText;\n            background: Canvas;\n            border-color: CanvasText;\n            box-shadow: none;\n        }\n    }\n`;\n\nconst heightStyles: Record\u003cnumber, string> = {\n    80: css`height: calc(${token.size[40]} * 2);`,\n    90: css`height: calc(${token.size[40]} * 2.25);`,\n    100: css`height: calc(${token.size[40]} * 2.5);`,\n    110: css`height: calc(${token.size[40]} * 2.75);`,\n    120: css`height: calc(${token.size[40]} * 3);`,\n    140: css`height: calc(${token.size[40]} * 3.5);`,\n    150: css`height: calc(${token.size[40]} * 3.75);`,\n    160: css`height: calc(${token.size[40]} * 4);`,\n    180: css`height: calc(${token.size[40]} * 4.5);`,\n    200: css`height: calc(${token.size[40]} * 5);`,\n};\n\nconst controlStyle = css`margin-bottom: ${token.space['group-gap']}; max-width: calc(${token.size[40]} * 6);`;\n\nconst items = [\n    { height: 100 },\n    { height: 160 },\n    { height: 120 },\n    { height: 200 },\n    { height: 80 },\n    { height: 140 },\n    { height: 180 },\n    { height: 110 },\n];\n\nconst ColumnsDemo = () => {\n\n    const [columns, setColumns] = useState(3);\n\n    return (\n        \u003cdiv>\n            \u003cdiv className={controlStyle}>\n                \u003cSelect label=\"列数\" value={String(columns)}\n                    options={[2, 3, 4, 5].map((count) => ({ label: `${count} 列`, value: String(count) }))}\n                    onValueChange={(value: string | null | undefined) => { if (value) setColumns(Number(value)); }} />\n            \u003c/div>\n            \u003cMasonry columns={columns} gutter={12}>\n                {items.map((item, i) => (\n                    \u003cdiv\n                        key={i}\n                        className={cx.call(undefined, itemStyle, heightStyles[item.height])}\n\n                    >\n                        Item {i + 1}\n                    \u003c/div>\n                ))}\n            \u003c/Masonry>\n        \u003c/div>\n    );\n};\n\nexport default ColumnsDemo;\n",
        "previewPath": "/components/rc-masonry/workbench/?__wake_demo=docs%2Fdemos%2Fcolumns.demo.tsx",
        "workbenchPath": "/components/rc-masonry/workbench/#/components/docs%2Fdemos%2Fcolumns.demo.tsx",
        "density": "spacious",
        "group": "布局与阅读顺序"
    },
    {
        "id": "docs/demos/sequential.demo.tsx",
        "title": "顺序排列",
        "description": "设置 `sequential` 为 `true` 时，子项按 DOM 顺序从行内起始侧依次排列：LTR 从左侧开始，RTL 从右侧开始。默认模式优先放入最短列。",
        "learning": {
            "components": [
                "Checkbox",
                "Masonry"
            ],
            "props": [
                "checked",
                "onCheckedChange",
                "columns",
                "gutter",
                "sequential"
            ],
            "events": [
                "onCheckedChange"
            ],
            "hasState": true
        },
        "sourceCode": "import Checkbox from \"@crab-dev/rc-checkbox\";\nimport { cx, css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Masonry from \"@crab-dev/rc-masonry\";\n\nconst itemStyle = css`\n    box-sizing: border-box;\n    border-radius: ${token.shape.card}; padding: ${token.space['card-padding']};\n    border: 1px solid ${token.color.border.subtle};\n    box-shadow: ${token.shadow.card};\n    color: ${token.color.brand['on-container']}; background: ${token.color.brand.container};\n    font-size: ${token.typography.body.medium['font-size']}; font-weight: ${token.typography.label['font-weight']};\n    &:nth-child(3n + 2) { color: ${token.color.secondary['on-container']}; background: ${token.color.secondary.container}; }\n    &:nth-child(3n) { color: ${token.color.tertiary['on-container']}; background: ${token.color.tertiary.container}; }\n    @media (forced-colors: active) {\n        && {\n            forced-color-adjust: none;\n            color: CanvasText;\n            background: Canvas;\n            border-color: CanvasText;\n            box-shadow: none;\n        }\n    }\n`;\n\nconst heightStyles: Record\u003cnumber, string> = {\n    80: css`height: calc(${token.size[40]} * 2);`,\n    90: css`height: calc(${token.size[40]} * 2.25);`,\n    100: css`height: calc(${token.size[40]} * 2.5);`,\n    110: css`height: calc(${token.size[40]} * 2.75);`,\n    120: css`height: calc(${token.size[40]} * 3);`,\n    140: css`height: calc(${token.size[40]} * 3.5);`,\n    150: css`height: calc(${token.size[40]} * 3.75);`,\n    160: css`height: calc(${token.size[40]} * 4);`,\n    180: css`height: calc(${token.size[40]} * 4.5);`,\n    200: css`height: calc(${token.size[40]} * 5);`,\n};\n\nconst controlStyle = css`margin-bottom: ${token.space['group-gap']}; max-width: calc(${token.size[40]} * 6);`;\n\nconst items = [\n    { height: 100 },\n    { height: 200 },\n    { height: 120 },\n    { height: 180 },\n    { height: 90 },\n    { height: 150 },\n];\n\nconst SequentialDemo = () => {\n\n    const [sequential, setSequential] = useState(false);\n\n    return (\n        \u003cdiv>\n            \u003cdiv className={controlStyle}>\n                \u003cCheckbox checked={sequential} onCheckedChange={setSequential}>顺序排列\u003c/Checkbox>\n            \u003c/div>\n            \u003cMasonry columns={3} gutter={12} sequential={sequential}>\n                {items.map((item, i) => (\n                    \u003cdiv\n                        key={i}\n                        className={cx.call(undefined, itemStyle, heightStyles[item.height])}\n\n                    >\n                        {i + 1}\n                    \u003c/div>\n                ))}\n            \u003c/Masonry>\n        \u003c/div>\n    );\n};\n\nexport default SequentialDemo;\n",
        "previewPath": "/components/rc-masonry/workbench/?__wake_demo=docs%2Fdemos%2Fsequential.demo.tsx",
        "workbenchPath": "/components/rc-masonry/workbench/#/components/docs%2Fdemos%2Fsequential.demo.tsx",
        "density": "spacious",
        "group": "布局与阅读顺序"
    }
] as const satisfies readonly ComponentDemoRecord[];
