/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "点击文字或按空格键切换勾选状态。",
        "learning": {
            "components": [
                "Checkbox"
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
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Checkbox from \"@crab-dev/rc-checkbox\";\n\nconst BasicDemo = () => {\n    const [checked, setChecked] = useState(false);\n\n    return (\n        \u003cCheckbox\n            checked={checked}\n            onCheckedChange={(val) => setChecked(val)}\n        >\n            同时通知项目成员\n        \u003c/Checkbox>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-checkbox/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-checkbox/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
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
                "Checkbox"
            ],
            "props": [
                "designSystem",
                "defaultChecked",
                "indeterminate",
                "disabled",
                "aria-invalid",
                "aria-describedby"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { useId } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport Checkbox from \"@crab-dev/rc-checkbox\";\n\nconst panel = css`\n    display: grid;\n    gap: ${token.space['component-gap']};\n    padding: ${token.space['section-gap']};\n    color: ${token.color.text.primary};\n    background: ${token.color.surface.content};\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.radius.md};\n`;\n\nconst stack = css`display: grid; gap: ${token.space['stack-gap']};`;\n\nexport default function DesignsDemo() {\n    const { designSystem: design } = useConfig();\n    const errorId = useId();\n    return \u003cdiv className={stack}>\n        \u003cConfigProvider designSystem={design}>\n            \u003csection className={panel} aria-label={`${design} 复选框`}>\n                \u003cstrong>{designSystemRegistry[design].label}\u003c/strong>\n                \u003cCheckbox>未选中\u003c/Checkbox>\n                \u003cCheckbox defaultChecked>已选中\u003c/Checkbox>\n                \u003cCheckbox indeterminate>部分选中\u003c/Checkbox>\n                \u003cCheckbox disabled>不可用\u003c/Checkbox>\n                \u003cCheckbox defaultChecked disabled>已选中且不可用\u003c/Checkbox>\n                \u003cCheckbox aria-invalid=\"true\" aria-describedby={`${errorId}-${design}`}>同意使用条款\u003c/Checkbox>\n                \u003csmall id={`${errorId}-${design}`}>请勾选条款后继续。\u003c/small>\n            \u003c/section>\n        \u003c/ConfigProvider>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-checkbox/workbench/?__wake_demo=docs%2Fdemos%2Fdesigns.demo.tsx",
        "workbenchPath": "/components/rc-checkbox/workbench/#/components/docs%2Fdemos%2Fdesigns.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/disabled.demo.tsx",
        "title": "禁用状态",
        "description": "添加 `disabled` 属性即可让复选框处于禁用状态",
        "learning": {
            "components": [
                "Checkbox"
            ],
            "props": [
                "disabled",
                "checked"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Checkbox from \"@crab-dev/rc-checkbox\";\n\nconst DisabledDemo = () => {\n    return (\n        \u003cdiv>\n            \u003cCheckbox disabled>未选中禁用\u003c/Checkbox>\n            \u003cbr />\n            \u003cbr />\n            \u003cCheckbox disabled checked>选中禁用\u003c/Checkbox>\n        \u003c/div>\n    );\n};\n\nexport default DisabledDemo;\n",
        "previewPath": "/components/rc-checkbox/workbench/?__wake_demo=docs%2Fdemos%2Fdisabled.demo.tsx",
        "workbenchPath": "/components/rc-checkbox/workbench/#/components/docs%2Fdemos%2Fdisabled.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/group.demo.tsx",
        "title": "复选框组",
        "description": "使用 `CheckboxGroup` 管理一组复选框的状态",
        "learning": {
            "components": [
                "CheckboxGroup",
                "Checkbox"
            ],
            "props": [
                "value",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Checkbox, { CheckboxGroup } from \"@crab-dev/rc-checkbox\";\n\nconst GroupDemo = () => {\n    const [value, setValue] = useState\u003cArray\u003cstring | number>>([\"apple\"]);\n\n    return (\n        \u003cdiv>\n            \u003cCheckboxGroup value={value} onValueChange={setValue}>\n                \u003cCheckbox value=\"apple\">苹果\u003c/Checkbox>\n                \u003cCheckbox value=\"banana\">香蕉\u003c/Checkbox>\n                \u003cCheckbox value=\"orange\">橘子\u003c/Checkbox>\n            \u003c/CheckboxGroup>\n            \u003cp>当前选中: {value.join(\", \")}\u003c/p>\n        \u003c/div>\n    );\n};\n\nexport default GroupDemo;\n",
        "previewPath": "/components/rc-checkbox/workbench/?__wake_demo=docs%2Fdemos%2Fgroup.demo.tsx",
        "workbenchPath": "/components/rc-checkbox/workbench/#/components/docs%2Fdemos%2Fgroup.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/indeterminate.demo.tsx",
        "title": "半选状态",
        "description": "使用 `indeterminate` 属性表示半选状态, 常用于全选/全不选场景",
        "learning": {
            "components": [
                "Checkbox",
                "CheckboxGroup"
            ],
            "props": [
                "checked",
                "indeterminate",
                "onCheckedChange",
                "value",
                "onValueChange"
            ],
            "events": [
                "onCheckedChange",
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Checkbox, { CheckboxGroup } from \"@crab-dev/rc-checkbox\";\n\nconst options = [\"苹果\", \"香蕉\", \"橘子\"];\n\nconst IndeterminateDemo = () => {\n    const [value, setValue] = useState\u003cArray\u003cstring | number>>([\"苹果\"]);\n\n    const allChecked = value.length === options.length;\n    const indeterminate = value.length > 0 && !allChecked;\n\n    const handleCheckAll = (checked: boolean) => {\n        setValue(checked ? [...options] : []);\n    };\n\n    return (\n        \u003cdiv>\n            \u003cCheckbox\n                checked={allChecked}\n                indeterminate={indeterminate}\n                onCheckedChange={handleCheckAll}\n            >\n                全选\n            \u003c/Checkbox>\n            \u003cbr />\n            \u003cbr />\n            \u003cCheckboxGroup value={value} onValueChange={setValue}>\n                {options.map((opt) => (\n                    \u003cCheckbox key={opt} value={opt}>\n                        {opt}\n                    \u003c/Checkbox>\n                ))}\n            \u003c/CheckboxGroup>\n        \u003c/div>\n    );\n};\n\nexport default IndeterminateDemo;\n",
        "previewPath": "/components/rc-checkbox/workbench/?__wake_demo=docs%2Fdemos%2Findeterminate.demo.tsx",
        "workbenchPath": "/components/rc-checkbox/workbench/#/components/docs%2Fdemos%2Findeterminate.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "复选框尺寸",
        "description": "通过 `size` 属性设置复选框尺寸, 支持 `large`、`medium`、`small` 三种",
        "learning": {
            "components": [
                "CheckboxGroup",
                "Checkbox"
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
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Checkbox, { CheckboxGroup } from \"@crab-dev/rc-checkbox\";\n\nconst SizeDemo = () => {\n    const [value, setValue] = useState\u003cArray\u003cstring | number>>([]);\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: 1rem;\n            `}\n        >\n            \u003cCheckboxGroup value={value} onValueChange={setValue} size=\"large\">\n                \u003cCheckbox value=\"a\">Large A\u003c/Checkbox>\n                \u003cCheckbox value=\"b\">Large B\u003c/Checkbox>\n            \u003c/CheckboxGroup>\n            \u003cCheckboxGroup value={value} onValueChange={setValue} size=\"medium\">\n                \u003cCheckbox value=\"a\">Middle A\u003c/Checkbox>\n                \u003cCheckbox value=\"b\">Middle B\u003c/Checkbox>\n            \u003c/CheckboxGroup>\n            \u003cCheckboxGroup value={value} onValueChange={setValue} size=\"small\">\n                \u003cCheckbox value=\"a\">Small A\u003c/Checkbox>\n                \u003cCheckbox value=\"b\">Small B\u003c/Checkbox>\n            \u003c/CheckboxGroup>\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-checkbox/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-checkbox/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "compact",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
