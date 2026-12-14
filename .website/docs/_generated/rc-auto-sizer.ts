/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "AutoSizer 自动感知容器尺寸，将 width 和 height 传入子渲染函数。拖拽窗口边缘或改变面板大小时，子内容会随之更新。",
        "learning": {
            "components": [
                "AutoSizer"
            ],
            "props": [],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import AutoSizer from \"@crab-dev/rc-auto-sizer\";\nimport { css } from \"@crab-dev/css\";\n\nconst wrapperStyle = css`\n    box-sizing: border-box;\n    width: 100%;\n    height: 180px;\n    border: 1px dashed var(--token-semantic-color-border-default, currentColor);\n    border-radius: var(--token-semantic-shape-control, 8px);\n    overflow: hidden;\n`;\n\nconst contentStyle = css`\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    background-color: var(--token-semantic-color-surface-low, transparent);\n    font-size: 14px;\n    color: var(--token-semantic-color-text-primary, inherit);\n    font-variant-numeric: tabular-nums;\n`;\n\nexport default function BasicDemo() {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cAutoSizer>\n                {({ width, height }) => (\n                    \u003cdiv\n                        className={contentStyle}\n                        style={{ width: `${width}px`, height: `${height}px` }}\n                    >\n                        {`容器尺寸：${width} × ${height} px`}\n                    \u003c/div>\n                )}\n            \u003c/AutoSizer>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-auto-sizer/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-auto-sizer/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/with-virtual.demo.tsx",
        "title": "配合虚拟滚动",
        "description": "调整窗口，观察可以传给 Virtual 的 viewportWidth 和 viewportHeight。",
        "learning": {
            "components": [
                "AutoSizer"
            ],
            "props": [],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import AutoSizer from \"@crab-dev/rc-auto-sizer\";\nimport { css } from \"@crab-dev/css\";\n\nconst wrapperStyle = css`\n    box-sizing: border-box;\n    width: 100%;\n    height: 400px;\n    border: 1px solid var(--token-semantic-color-border-subtle, currentColor);\n    border-radius: var(--token-semantic-shape-control, 8px);\n    overflow: hidden;\n`;\n\nconst placeholderStyle = css`\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    gap: 8px;\n    background-color: var(--token-semantic-color-surface-low, transparent);\n    font-size: 13px;\n    color: var(--token-semantic-color-text-secondary, inherit);\n`;\n\nconst badgeStyle = css`\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    padding: 2px 8px;\n    border-radius: 12px;\n    background-color: var(--token-semantic-color-selection-background, transparent);\n    color: var(--token-semantic-color-selection-foreground, inherit);\n    font-size: 12px;\n    font-variant-numeric: tabular-nums;\n`;\n\nexport default function WithVirtualDemo() {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cAutoSizer>\n                {({ width, height }) => (\n                    \u003cdiv\n                        className={placeholderStyle}\n                        style={{ width: `${width}px`, height: `${height}px` }}\n                    >\n                        \u003cspan>可传给虚拟列表的视口尺寸\u003c/span>\n                        \u003cdiv>\n                            \u003cspan className={badgeStyle}>viewportWidth: {width}px\u003c/span>\n                            {\" \"}\n                            \u003cspan className={badgeStyle}>viewportHeight: {height}px\u003c/span>\n                        \u003c/div>\n                    \u003c/div>\n                )}\n            \u003c/AutoSizer>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-auto-sizer/workbench/?__wake_demo=docs%2Fdemos%2Fwith-virtual.demo.tsx",
        "workbenchPath": "/components/rc-auto-sizer/workbench/#/components/docs%2Fdemos%2Fwith-virtual.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
