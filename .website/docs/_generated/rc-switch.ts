/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "切换后立即生效，点击说明文字也能切换。",
        "learning": {
            "components": [
                "Switch"
            ],
            "props": [
                "checked",
                "onCheckedChange"
            ],
            "events": [
                "onCheckedChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Switch from \"@crab-dev/rc-switch\";\n\nconst BasicDemo = () => {\n    const [checked, setChecked] = useState(false);\n\n    return (\n        \u003cSwitch\n            checked={checked}\n            onCheckedChange={(val) => setChecked(val)}\n        >\n            接收评论提醒\n        \u003c/Switch>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-switch/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-switch/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/designs.demo.tsx",
        "title": "当前主题的交互状态",
        "description": "观察当前主题下的选中、禁用和焦点反馈；示例继承文档配置，可直接操作。",
        "learning": {
            "components": [
                "ConfigProvider",
                "Switch"
            ],
            "props": [
                "designSystem",
                "defaultChecked",
                "disabled",
                "aria-invalid",
                "aria-describedby"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { useId } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport Switch from \"@crab-dev/rc-switch\";\n\nconst panel = css`\n    display: grid;\n    gap: ${token.space['component-gap']};\n    padding: ${token.space['section-gap']};\n    color: ${token.color.text.primary};\n    background: ${token.color.surface.content};\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.radius.md};\n`;\n\nconst stack = css`display: grid; gap: ${token.space['stack-gap']};`;\n\nexport default function DesignsDemo() {\n    const { designSystem: design } = useConfig();\n    const errorId = useId();\n    return \u003cdiv className={stack}>\n        \u003cConfigProvider designSystem={design}>\n            \u003csection className={panel} aria-label={`${design} 开关`}>\n                \u003cstrong>{designSystemRegistry[design].label}\u003c/strong>\n                \u003cSwitch>开启通知\u003c/Switch>\n                \u003cSwitch defaultChecked>自动同步\u003c/Switch>\n                \u003cSwitch disabled>暂不可用\u003c/Switch>\n                \u003cSwitch defaultChecked disabled>已开启且不可用\u003c/Switch>\n                \u003cSwitch defaultChecked aria-invalid=\"true\" aria-describedby={`${errorId}-${design}`}>云端备份\u003c/Switch>\n                \u003csmall id={`${errorId}-${design}`}>备份失败，请检查连接后重试。\u003c/small>\n            \u003c/section>\n        \u003c/ConfigProvider>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-switch/workbench/?__wake_demo=docs%2Fdemos%2Fdesigns.demo.tsx",
        "workbenchPath": "/components/rc-switch/workbench/#/components/docs%2Fdemos%2Fdesigns.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/disabled.demo.tsx",
        "title": "禁用状态",
        "description": "添加 `disabled` 属性即可让开关处于禁用状态",
        "learning": {
            "components": [
                "Switch"
            ],
            "props": [
                "disabled",
                "aria-label",
                "defaultChecked"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Switch from \"@crab-dev/rc-switch\";\n\nconst DisabledDemo = () => {\n    return (\n        \u003cdiv>\n            \u003cSwitch disabled aria-label=\"未选中禁用\">未选中禁用\u003c/Switch>\n            \u003cbr />\n            \u003cbr />\n            \u003cSwitch disabled defaultChecked>选中禁用\u003c/Switch>\n        \u003c/div>\n    );\n};\n\nexport default DisabledDemo;\n",
        "previewPath": "/components/rc-switch/workbench/?__wake_demo=docs%2Fdemos%2Fdisabled.demo.tsx",
        "workbenchPath": "/components/rc-switch/workbench/#/components/docs%2Fdemos%2Fdisabled.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/rtl.demo.tsx",
        "title": "从右向左布局",
        "description": "手柄与状态层跟随文档方向；按下时手柄放大但中心保持不变。",
        "learning": {
            "components": [
                "Switch"
            ],
            "props": [
                "defaultChecked"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Switch from \"@crab-dev/rc-switch\";\n\nexport default function RtlDemo() {\n    return \u003cdiv dir=\"rtl\">\u003cSwitch defaultChecked>RTL 开关\u003c/Switch>\u003c/div>;\n}\n",
        "previewPath": "/components/rc-switch/workbench/?__wake_demo=docs%2Fdemos%2Frtl.demo.tsx",
        "workbenchPath": "/components/rc-switch/workbench/#/components/docs%2Fdemos%2Frtl.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "开关尺寸",
        "description": "通过 `size` 属性设置开关尺寸, 支持 `large`、`medium`、`small` 三种",
        "learning": {
            "components": [
                "Switch"
            ],
            "props": [
                "size",
                "checked",
                "onCheckedChange"
            ],
            "events": [
                "onCheckedChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Switch from \"@crab-dev/rc-switch\";\n\nconst SizeDemo = () => {\n    const [checked, setChecked] = useState(false);\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                align-items: center;\n                gap: 1rem;\n            `}\n        >\n            \u003cSwitch\n                size=\"large\"\n                checked={checked}\n                onCheckedChange={(val) => setChecked(val)}\n            >\n                Large\n            \u003c/Switch>\n            \u003cSwitch\n                size=\"medium\"\n                checked={checked}\n                onCheckedChange={(val) => setChecked(val)}\n            >\n                Middle\n            \u003c/Switch>\n            \u003cSwitch\n                size=\"small\"\n                checked={checked}\n                onCheckedChange={(val) => setChecked(val)}\n            >\n                Small\n            \u003c/Switch>\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-switch/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-switch/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "compact",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
