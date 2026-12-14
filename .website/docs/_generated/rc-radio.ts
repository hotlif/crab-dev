/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "最简单的 Radio 用法",
        "learning": {
            "components": [
                "Radio"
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
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Radio from \"@crab-dev/rc-radio\";\n\nconst BasicDemo = () => {\n    const [checked, setChecked] = useState(false);\n\n    return (\n        \u003cRadio\n            checked={checked}\n            onCheckedChange={(val) => setChecked(val)}\n        >\n            Radio\n        \u003c/Radio>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-radio/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-radio/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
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
                "RadioGroup",
                "Radio"
            ],
            "props": [
                "designSystem",
                "defaultValue",
                "aria-label",
                "value",
                "disabled",
                "checked",
                "aria-invalid",
                "aria-describedby"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { useId } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport Radio, { default as RadioGroup } from \"@crab-dev/rc-radio\";\n\nconst panel = css`\n    display: grid;\n    gap: ${token.space['component-gap']};\n    padding: ${token.space['section-gap']};\n    color: ${token.color.text.primary};\n    background: ${token.color.surface.content};\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.radius.md};\n`;\n\nconst stack = css`display: grid; gap: ${token.space['stack-gap']};`;\n\nconst options = css`flex-direction: column; align-items: flex-start;`;\n\nexport default function DesignsDemo() {\n    const { designSystem: design } = useConfig();\n    const errorId = useId();\n    return \u003cdiv className={stack}>\n        \u003cConfigProvider designSystem={design}>\n            \u003csection className={panel} aria-label={`${design} 单选框`}>\n                \u003cstrong>{designSystemRegistry[design].label}\u003c/strong>\n                \u003cRadioGroup defaultValue=\"daily\" aria-label=\"通知频率\" className={options}>\n                    \u003cRadio value=\"daily\">每天\u003c/Radio>\n                    \u003cRadio value=\"weekly\">每周\u003c/Radio>\n                    \u003cRadio value=\"unavailable\" disabled>暂不可用\u003c/Radio>\n                \u003c/RadioGroup>\n                \u003cRadio checked disabled>已选中且不可用\u003c/Radio>\n                \u003cRadio aria-invalid=\"true\" aria-describedby={`${errorId}-${design}`}>选择同步方式\u003c/Radio>\n                \u003csmall id={`${errorId}-${design}`}>请选择一种同步方式。\u003c/small>\n            \u003c/section>\n        \u003c/ConfigProvider>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-radio/workbench/?__wake_demo=docs%2Fdemos%2Fdesigns.demo.tsx",
        "workbenchPath": "/components/rc-radio/workbench/#/components/docs%2Fdemos%2Fdesigns.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/disabled.demo.tsx",
        "title": "禁用状态",
        "description": "添加 `disabled` 属性即可让单选框处于禁用状态",
        "learning": {
            "components": [
                "Radio"
            ],
            "props": [
                "disabled",
                "checked"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Radio from \"@crab-dev/rc-radio\";\n\nconst DisabledDemo = () => {\n    return (\n        \u003cdiv>\n            \u003cRadio disabled>未选中禁用\u003c/Radio>\n            \u003cbr />\n            \u003cbr />\n            \u003cRadio disabled checked>选中禁用\u003c/Radio>\n        \u003c/div>\n    );\n};\n\nexport default DisabledDemo;\n",
        "previewPath": "/components/rc-radio/workbench/?__wake_demo=docs%2Fdemos%2Fdisabled.demo.tsx",
        "workbenchPath": "/components/rc-radio/workbench/#/components/docs%2Fdemos%2Fdisabled.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/group.demo.tsx",
        "title": "单选框组",
        "description": "使用 `RadioGroup` 管理一组单选框的状态, 实现互斥选择",
        "learning": {
            "components": [
                "RadioGroup",
                "Radio"
            ],
            "props": [
                "aria-label",
                "value",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Radio, { RadioGroup } from \"@crab-dev/rc-radio\";\n\nconst GroupDemo = () => {\n    const [value, setValue] = useState\u003cstring | number>(\"weekly\");\n\n    return (\n        \u003cdiv>\n            \u003cp>接收项目摘要的频率\u003c/p>\n            \u003cRadioGroup aria-label=\"项目摘要频率\" value={value} onValueChange={setValue}>\n                \u003cRadio value=\"weekly\">每周\u003c/Radio>\n                \u003cRadio value=\"daily\">每天\u003c/Radio>\n                \u003cRadio value=\"off\">不接收\u003c/Radio>\n            \u003c/RadioGroup>\n            \u003cp role=\"status\">{value === \"weekly\" ? \"每周一收到上周摘要。\" : value === \"daily\" ? \"每天收到前一天的摘要。\" : \"已暂停发送项目摘要。\"}\u003c/p>\n        \u003c/div>\n    );\n};\n\nexport default GroupDemo;\n",
        "previewPath": "/components/rc-radio/workbench/?__wake_demo=docs%2Fdemos%2Fgroup.demo.tsx",
        "workbenchPath": "/components/rc-radio/workbench/#/components/docs%2Fdemos%2Fgroup.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "单选框尺寸",
        "description": "通过 `size` 属性设置单选框尺寸, 支持 `large`、`medium`、`small` 三种",
        "learning": {
            "components": [
                "RadioGroup",
                "Radio"
            ],
            "props": [
                "value",
                "onValueChange",
                "size"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Radio, { RadioGroup } from \"@crab-dev/rc-radio\";\n\nconst SizeDemo = () => {\n    const [value, setValue] = useState\u003cstring | number>(\"a\");\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: 1rem;\n            `}\n        >\n            \u003cRadioGroup value={value} onValueChange={setValue} size=\"large\">\n                \u003cRadio value=\"a\">Large A\u003c/Radio>\n                \u003cRadio value=\"b\">Large B\u003c/Radio>\n            \u003c/RadioGroup>\n            \u003cRadioGroup value={value} onValueChange={setValue} size=\"medium\">\n                \u003cRadio value=\"a\">Middle A\u003c/Radio>\n                \u003cRadio value=\"b\">Middle B\u003c/Radio>\n            \u003c/RadioGroup>\n            \u003cRadioGroup value={value} onValueChange={setValue} size=\"small\">\n                \u003cRadio value=\"a\">Small A\u003c/Radio>\n                \u003cRadio value=\"b\">Small B\u003c/Radio>\n            \u003c/RadioGroup>\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-radio/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-radio/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "compact",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
