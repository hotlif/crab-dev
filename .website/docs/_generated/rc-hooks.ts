/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/use-drag-resize.demo.tsx",
        "title": "useDragResize 拖拽调整尺寸",
        "description": "拖动分隔条，或聚焦后用左右方向键调整宽度。Home 和 End 可快速移到边界，Enter 恢复初始宽度。",
        "learning": {
            "components": [],
            "props": [],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { useRef } from \"@crab-dev/aot-dom\";\nimport { useDragResize, useSize } from \"@crab-dev/rc-hooks\";\n\nconst UseDragResizeDemo = () => {\n    const frame = useRef\u003cHTMLDivElement>(null);\n    const size = useSize(frame);\n    const max = () => Math.max(0, Math.min(320, (size()?.width ?? 440) - 120));\n    const min = () => Math.min(100, Math.round(max() * 0.6));\n    const pane = useDragResize({\n        defaultSize: 180,\n        get min() { return min(); },\n        get max() { return max(); },\n        edge: 'end',\n    });\n\n    return (\n        \u003cdiv ref={frame} className=\"crab-hooks-drag-resize\">\n            \u003cdiv\n                className=\"crab-hooks-drag-resize__pane crab-hooks-drag-resize__resizable\"\n                data-dragging={pane.dragging}\n                style={{ width: pane.size + \"px\" }}\n            >\n                {Math.round(pane.size)}px\n            \u003c/div>\n            \u003cdiv\n                {...pane.handleProps}\n                className=\"crab-hooks-drag-resize__handle\"\n                role=\"separator\"\n                tabIndex={0}\n                aria-label=\"调整目录宽度\"\n                aria-orientation=\"vertical\"\n                aria-valuenow={Math.round(pane.size)}\n                aria-valuemin={min()}\n                aria-valuemax={Math.round(max())}\n                title=\"拖动或使用左右方向键调整，双击复位\"\n                onDoubleClick={pane.reset}\n                onKeyDown={event => {\n                    switch (event.key) {\n                        case \"ArrowLeft\": pane.setSize(pane.size - 12); break;\n                        case \"ArrowRight\": pane.setSize(pane.size + 12); break;\n                        case \"Home\": pane.setSize(min()); break;\n                        case \"End\": pane.setSize(max()); break;\n                        case \"Enter\": pane.reset(); break;\n                        default: return;\n                    }\n                    event.preventDefault();\n                }}\n            />\n            \u003cdiv className=\"crab-hooks-drag-resize__pane crab-hooks-drag-resize__remainder\">内容区\u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default UseDragResizeDemo;\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-drag-resize.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-drag-resize.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/use-key-down.demo.tsx",
        "title": "Use Key Down",
        "description": "Use Key Down 示例",
        "learning": {
            "components": [],
            "props": [],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { useEffect, useCell } from \"@crab-dev/aot-dom\";\nimport { useKeyDown } from \"@crab-dev/rc-hooks\";\n\nconst Demo = () => {\n    const [keyboardRef] = useKeyDown();\n    const [, setVersion] = useCell(0);\n\n    useEffect(() => {\n        const onKeyActivity = () => {\n            setVersion((previous) => previous + 1);\n        };\n\n        window.addEventListener(\"keydown\", onKeyActivity);\n        window.addEventListener(\"keyup\", onKeyActivity);\n\n        return () => {\n            window.removeEventListener(\"keydown\", onKeyActivity);\n            window.removeEventListener(\"keyup\", onKeyActivity);\n        };\n    }, []);\n\n    const info = () => {\n        const event = keyboardRef.current;\n        if (event == null) {\n            return \"等待按键输入...\";\n        }\n\n        return `${event.type}: ${event.key}`;\n    };\n\n    return (\n        \u003cdiv>\n            \u003cp>请按任意按键，观察当前监听结果：\u003c/p>\n            \u003cstrong>{info}\u003c/strong>\n        \u003c/div>\n    );\n};\n\nexport default Demo;\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-key-down.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-key-down.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
