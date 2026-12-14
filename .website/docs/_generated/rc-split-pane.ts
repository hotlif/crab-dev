/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "拖动分隔条或按左右方向键调整目录宽度，双击或按 Enter 复位。",
        "learning": {
            "components": [
                "SplitPane"
            ],
            "props": [
                "defaultSize",
                "min",
                "max"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { cx, css } from \"@crab-dev/css\";\nimport { useRef } from \"@crab-dev/aot-dom\";\nimport { useSize } from \"@crab-dev/rc-hooks\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport SplitPane from \"@crab-dev/rc-split-pane\";\n\nfunction useDemoBounds(min: number, max: number) {\n    const frame = useRef\u003cHTMLDivElement>(null);\n    const size = useSize(frame);\n    const upper = () => Math.min(max, Math.max(0, (size()?.width ?? 640) - 120));\n    return { frame, get min() { return Math.min(min, Math.round(upper() * 0.6)); }, get max() { return upper(); } };\n}\n\nconst frameStyle = css`\n    box-sizing: border-box;\n    width: calc(${token.size[40]} * 16);\n    max-width: 100%;\n    min-width: 0;\n    height: calc(${token.size[40]} * 4);\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.card}; overflow: hidden;\n    background: ${token.color.workspace.content};\n`;\n\nconst paneStyle = css`\n    display: flex; align-items: center; justify-content: center;\n    height: 100%; padding: ${token.space['component-gap']}; box-sizing: border-box;\n    font-size: ${token.typography.body.medium['font-size']}; color: ${token.color.text.secondary};\n    text-align: center;\n`;\n\nconst sidebarStyle = css`background: ${token.color.workspace.sidebar};`;\n\nconst BasicDemo = () => {\n    const bounds = useDemoBounds(120, 360);\n    return (\n        \u003cdiv ref={bounds.frame} className={frameStyle}>\n            \u003cSplitPane defaultSize={200} min={bounds.min} max={bounds.max}>\n                \u003cdiv className={cx(paneStyle, sidebarStyle)}>项目目录\u003c/div>\n                \u003cdiv className={paneStyle}>内容区\u003c/div>\n            \u003c/SplitPane>\n        \u003c/div>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-split-pane/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-split-pane/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": "分栏与尺寸控制"
    },
    {
        "id": "docs/demos/vertical.demo.tsx",
        "title": "上下分栏",
        "description": "direction=vertical 时拖动调整上方面板高度，适合主区 + 控制台的布局",
        "learning": {
            "components": [
                "SplitPane"
            ],
            "props": [
                "direction",
                "defaultSize",
                "min",
                "max"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { cx, css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport SplitPane from \"@crab-dev/rc-split-pane\";\n\nconst frameStyle = css`\n    box-sizing: border-box;\n    width: calc(${token.size[40]} * 16);\n    max-width: 100%;\n    min-width: 0;\n    height: calc(${token.size[40]} * 4);\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.card}; overflow: hidden;\n    background: ${token.color.workspace.content};\n`;\n\nconst paneStyle = css`\n    display: flex; align-items: center; justify-content: center;\n    height: 100%; padding: ${token.space['component-gap']}; box-sizing: border-box;\n    font-size: ${token.typography.body.medium['font-size']}; color: ${token.color.text.secondary};\n    text-align: center;\n`;\n\nconst consoleStyle = css`background: ${token.color.background.inverse}; color: ${token.color.text.inverse};`;\n\nconst tallFrameStyle = css`height: calc(${token.size[40]} * 5.5);`;\n\nconst VerticalDemo = () => (\n    \u003cdiv className={cx(frameStyle, tallFrameStyle)}>\n        \u003cSplitPane direction=\"vertical\" defaultSize={120} min={60} max={180}>\n            \u003cdiv className={paneStyle}>主区\u003c/div>\n            \u003cdiv className={cx(paneStyle, consoleStyle)}>控制台\u003c/div>\n        \u003c/SplitPane>\n    \u003c/div>\n);\n\nexport default VerticalDemo;\n",
        "previewPath": "/components/rc-split-pane/workbench/?__wake_demo=docs%2Fdemos%2Fvertical.demo.tsx",
        "workbenchPath": "/components/rc-split-pane/workbench/#/components/docs%2Fdemos%2Fvertical.demo.tsx",
        "density": "regular",
        "group": "分栏与尺寸控制"
    },
    {
        "id": "docs/demos/primary-second.demo.tsx",
        "title": "定宽侧在后",
        "description": "primary=second 时右侧面板定宽（编辑器右挂侧栏的典型布局），拖拽方向自动反转",
        "learning": {
            "components": [
                "SplitPane"
            ],
            "props": [
                "primary",
                "defaultSize",
                "min",
                "max"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { cx, css } from \"@crab-dev/css\";\nimport { useRef } from \"@crab-dev/aot-dom\";\nimport { useSize } from \"@crab-dev/rc-hooks\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport SplitPane from \"@crab-dev/rc-split-pane\";\n\nfunction useDemoBounds(min: number, max: number) {\n    const frame = useRef\u003cHTMLDivElement>(null);\n    const size = useSize(frame);\n    const upper = () => Math.min(max, Math.max(0, (size()?.width ?? 640) - 120));\n    return { frame, get min() { return Math.min(min, Math.round(upper() * 0.6)); }, get max() { return upper(); } };\n}\n\nconst frameStyle = css`\n    box-sizing: border-box;\n    width: calc(${token.size[40]} * 16);\n    max-width: 100%;\n    min-width: 0;\n    height: calc(${token.size[40]} * 4);\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.card}; overflow: hidden;\n    background: ${token.color.workspace.content};\n`;\n\nconst paneStyle = css`\n    display: flex; align-items: center; justify-content: center;\n    height: 100%; padding: ${token.space['component-gap']}; box-sizing: border-box;\n    font-size: ${token.typography.body.medium['font-size']}; color: ${token.color.text.secondary};\n    text-align: center;\n`;\n\nconst sidebarStyle = css`background: ${token.color.workspace.sidebar};`;\n\nconst PrimarySecondDemo = () => {\n    const bounds = useDemoBounds(160, 400);\n    return (\n        \u003cdiv ref={bounds.frame} className={frameStyle}>\n            \u003cSplitPane primary=\"second\" defaultSize={220} min={bounds.min} max={bounds.max}>\n                \u003cdiv className={paneStyle}>内容区\u003c/div>\n                \u003cdiv className={cx(paneStyle, sidebarStyle)}>属性栏\u003c/div>\n            \u003c/SplitPane>\n        \u003c/div>\n    );\n};\n\nexport default PrimarySecondDemo;\n",
        "previewPath": "/components/rc-split-pane/workbench/?__wake_demo=docs%2Fdemos%2Fprimary-second.demo.tsx",
        "workbenchPath": "/components/rc-split-pane/workbench/#/components/docs%2Fdemos%2Fprimary-second.demo.tsx",
        "density": "regular",
        "group": "分栏与尺寸控制"
    },
    {
        "id": "docs/demos/persist.demo.tsx",
        "title": "记住尺寸与键盘调整",
        "description": "persistKey 记住用户调整（刷新页面后仍生效）；Tab 聚焦分隔条后可用方向键步进、Home/End 到边界、Enter 复位",
        "learning": {
            "components": [
                "SplitPane"
            ],
            "props": [
                "defaultSize",
                "min",
                "max",
                "step",
                "persistKey",
                "onSizeChange"
            ],
            "events": [
                "onSizeChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState, useRef } from \"@crab-dev/aot-dom\";\nimport { cx, css } from \"@crab-dev/css\";\nimport { useSize } from \"@crab-dev/rc-hooks\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport SplitPane from \"@crab-dev/rc-split-pane\";\n\nfunction useDemoBounds(min: number, max: number) {\n    const frame = useRef\u003cHTMLDivElement>(null);\n    const size = useSize(frame);\n    const upper = () => Math.min(max, Math.max(0, (size()?.width ?? 640) - 120));\n    return { frame, get min() { return Math.min(min, Math.round(upper() * 0.6)); }, get max() { return upper(); } };\n}\n\nconst frameStyle = css`\n    box-sizing: border-box;\n    width: calc(${token.size[40]} * 16);\n    max-width: 100%;\n    min-width: 0;\n    height: calc(${token.size[40]} * 4);\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.card}; overflow: hidden;\n    background: ${token.color.workspace.content};\n`;\n\nconst paneStyle = css`\n    display: flex; align-items: center; justify-content: center;\n    height: 100%; padding: ${token.space['component-gap']}; box-sizing: border-box;\n    font-size: ${token.typography.body.medium['font-size']}; color: ${token.color.text.secondary};\n    text-align: center;\n`;\n\nconst sidebarStyle = css`background: ${token.color.workspace.sidebar};`;\n\nconst PersistDemo = () => {\n    const bounds = useDemoBounds(120, 400);\n    const [size, setSize] = useState\u003cnumber | null>(null);\n\n    return (\n        \u003cdiv ref={bounds.frame} className={frameStyle}>\n            \u003cSplitPane\n                defaultSize={200}\n                min={bounds.min}\n                max={bounds.max}\n                step={24}\n                persistKey=\"rc-split-pane-demo\"\n                onSizeChange={setSize}\n            >\n                \u003cdiv className={cx(paneStyle, sidebarStyle)}>\n                    {size === null ? '项目目录' : `${Math.round(size)}px`}\n                \u003c/div>\n                \u003cdiv className={paneStyle}>内容区\u003c/div>\n            \u003c/SplitPane>\n        \u003c/div>\n    );\n};\n\nexport default PersistDemo;\n",
        "previewPath": "/components/rc-split-pane/workbench/?__wake_demo=docs%2Fdemos%2Fpersist.demo.tsx",
        "workbenchPath": "/components/rc-split-pane/workbench/#/components/docs%2Fdemos%2Fpersist.demo.tsx",
        "density": "regular",
        "group": "分栏与尺寸控制"
    }
] as const satisfies readonly ComponentDemoRecord[];
