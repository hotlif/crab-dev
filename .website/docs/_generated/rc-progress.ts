/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "发布进度",
        "description": "每次增加 10%，完成后可以重置。进度条与任务状态同步更新。",
        "learning": {
            "components": [
                "Progress",
                "Button"
            ],
            "props": [
                "label",
                "value",
                "status",
                "type",
                "appearance",
                "disabled",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { bind, useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Progress from \"@crab-dev/rc-progress\";\n\nconst task = css`\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: ${token.space['stack-gap']};\n    inline-size: 100%;\n    max-inline-size: calc(${token.size[96]} * 5);\n`;\n\nconst actions = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n`;\n\nexport default function BasicDemo() {\n    const [value, setValue] = useCell(60);\n    const complete = () => value() === 100;\n    return (\n        \u003cdiv className={task}>\n            \u003cstrong>{() => complete() ? '发布完成' : '正在发布新版本'}\u003c/strong>\n            \u003cProgress label=\"发布进度\" value={bind(value)} status={bind(() => complete() ? 'success' : 'normal')} />\n            \u003cdiv className={actions}>\n                \u003cButton type=\"button\" appearance=\"primary\" disabled={bind(complete)}\n                    onClick={() => setValue(Math.min(100, value() + 10))}>增加 10%\u003c/Button>\n                \u003cButton type=\"button\" onClick={() => setValue(60)}>重置\u003c/Button>\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-progress/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-progress/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/circle.demo.tsx",
        "title": "环形进度",
        "description": "不同尺寸的进度环可以并排展示任务完成比例。",
        "learning": {
            "components": [
                "Progress"
            ],
            "props": [
                "label",
                "variant",
                "size",
                "value",
                "status"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Progress from \"@crab-dev/rc-progress\";\n\nconst tasks = css`\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: ${token.space['group-gap']};\n`;\n\nexport default function CircleDemo() {\n    return (\n        \u003cdiv className={tasks}>\n            \u003cProgress label=\"压缩\" variant=\"circle\" size=\"small\" value={25} />\n            \u003cProgress label=\"转码\" variant=\"circle\" size=\"medium\" value={62} />\n            \u003cProgress label=\"校验完成\" variant=\"circle\" size=\"large\" value={100} status=\"success\" />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-progress/workbench/?__wake_demo=docs%2Fdemos%2Fcircle.demo.tsx",
        "workbenchPath": "/components/rc-progress/workbench/#/components/docs%2Fdemos%2Fcircle.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/status.demo.tsx",
        "title": "任务状态与未知进度",
        "description": "未知总量时省略 value。暂停和失败保留已完成的进度，同时说明原因。",
        "learning": {
            "components": [
                "Progress"
            ],
            "props": [
                "label",
                "format",
                "status",
                "value"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Progress from \"@crab-dev/rc-progress\";\n\nconst tasks = css`\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: ${token.space['section-gap']};\n    inline-size: 100%;\n    max-inline-size: calc(${token.size[96]} * 5);\n`;\n\nexport default function StatusDemo() {\n    return (\n        \u003cdiv className={tasks}>\n            \u003cProgress label=\"读取文件\" format={() => '正在读取'} />\n            \u003cProgress label=\"文件备份\" status=\"warning\" value={40} format={value => `已暂停 · ${value}%`} />\n            \u003cProgress label=\"文件上传\" status=\"error\" value={68} format={value => `网络中断 · ${value}%`} />\n            \u003cProgress label=\"报告生成\" status=\"success\" value={100} format={() => '已完成'} />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-progress/workbench/?__wake_demo=docs%2Fdemos%2Fstatus.demo.tsx",
        "workbenchPath": "/components/rc-progress/workbench/#/components/docs%2Fdemos%2Fstatus.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/steps.demo.tsx",
        "title": "分段与自定义单位",
        "description": "每段代表一份大小相同的工作，文字和读屏说明使用真实单位。",
        "learning": {
            "components": [
                "Progress"
            ],
            "props": [
                "label",
                "value",
                "max",
                "steps",
                "size",
                "format",
                "variant"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Progress from \"@crab-dev/rc-progress\";\n\nconst tasks = css`\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: ${token.space['section-gap']};\n    inline-size: 100%;\n    max-inline-size: calc(${token.size[96]} * 5);\n`;\n\nexport default function StepsDemo() {\n    return (\n        \u003cdiv className={tasks}>\n            \u003cProgress label=\"报表导出\" value={5} max={8} steps={8} size=\"large\"\n                format={(value, max) => `${value} / ${max} 份`} />\n            \u003cProgress label=\"文件校对\" value={9} max={12} steps={12} variant=\"circle\"\n                format={(value, max) => `${value} / ${max} 页`} />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-progress/workbench/?__wake_demo=docs%2Fdemos%2Fsteps.demo.tsx",
        "workbenchPath": "/components/rc-progress/workbench/#/components/docs%2Fdemos%2Fsteps.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
