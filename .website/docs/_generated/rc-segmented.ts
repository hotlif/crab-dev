/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "通过 options 传入选项, 默认选中第一个可用项。",
        "learning": {
            "components": [
                "Segmented"
            ],
            "props": [
                "aria-label",
                "options"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Segmented from \"@crab-dev/rc-segmented\";\n\nconst BasicDemo = () => {\n    return (\n        \u003cdiv>\n            \u003cSegmented aria-label=\"统计周期\" options={[\n                { label: '日', value: 'day' },\n                { label: '周', value: 'week' },\n                { label: '月', value: 'month' },\n            ]} />\n        \u003c/div>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/block.demo.tsx",
        "title": "撑满容器",
        "description": "设置 `block` 让控制器铺满父容器, 各选项等宽分布。",
        "learning": {
            "components": [
                "Segmented"
            ],
            "props": [
                "block",
                "options"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Segmented from \"@crab-dev/rc-segmented\";\n\nconst containerStyle = css`\n    width: 100%;\n    max-width: 360px;\n    min-width: 0;\n`;\n\nconst BlockDemo = () => {\n    return (\n        \u003cdiv className={containerStyle}>\n            \u003cSegmented\n                block\n                options={[\n                    { label: '全部', value: 'all' },\n                    { label: '进行中', value: 'active' },\n                    { label: '已完成', value: 'done' },\n                ]}\n            />\n        \u003c/div>\n    );\n};\n\nexport default BlockDemo;\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fblock.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fblock.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/controlled.demo.tsx",
        "title": "受控模式",
        "description": "传入 value 与 onValueChange 由外部状态托管选中值。原始值可作为 options 简写。",
        "learning": {
            "components": [
                "Segmented"
            ],
            "props": [
                "options",
                "value",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Segmented, { type SegmentedValue } from \"@crab-dev/rc-segmented\";\n\nconst ControlledDemo = () => {\n    const [value, setValue] = useState\u003cSegmentedValue>('列表');\n\n    return (\n        \u003cdiv>\n            \u003cSegmented options={['列表', '看板', '日历']} value={value} onValueChange={setValue} />\n            \u003cp>当前视图: {value}\u003c/p>\n        \u003c/div>\n    );\n};\n\nexport default ControlledDemo;\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fcontrolled.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fcontrolled.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/designs.demo.tsx",
        "title": "当前主题的交互状态",
        "description": "观察当前主题下的选中、禁用和焦点反馈；示例继承文档配置，可直接操作。",
        "learning": {
            "components": [
                "ConfigProvider",
                "Segmented"
            ],
            "props": [
                "designSystem",
                "colorMode",
                "role",
                "aria-label",
                "block",
                "options",
                "disabled"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport Segmented from \"@crab-dev/rc-segmented\";\n\nconst grid = css`display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: ${token.space['stack-gap']};`;\n\nconst panel = css`display: grid; gap: ${token.space['stack-gap']}; padding: ${token.space['card-padding']}; border: 1px solid ${token.color.border.subtle}; border-radius: ${token.shape.card}; color: ${token.color.text.primary}; background: ${token.color.background.surface}; min-width: 0;`;\n\nexport default function DesignsDemo() {\n    const { designSystem: design } = useConfig();\n    return (\n        \u003cdiv className={grid}>\n            {(['light', 'dark'] as const).map(mode => (\n                \u003cConfigProvider key={mode} designSystem={design} colorMode={mode} className={panel} role=\"region\" aria-label={`${designSystemRegistry[design].fullName} ${mode === 'light' ? '浅色' : '深色'}`}>\n                    \u003cstrong>{designSystemRegistry[design].fullName} · {mode === 'light' ? '浅色' : '深色'}\u003c/strong>\n                    \u003cSegmented aria-label={`${designSystemRegistry[design].fullName} ${mode === 'light' ? '浅色' : '深色'} 时间范围`} block options={[\n                        { value: 'day', label: '日' },\n                        { value: 'week', label: '周' },\n                        { value: 'month', label: '月' },\n                        { value: 'year', label: '年', disabled: true },\n                    ]} />\n                    \u003cSegmented aria-label={`${designSystemRegistry[design].fullName} ${mode === 'light' ? '浅色' : '深色'} 禁用时间范围`} block disabled options={['日', '周', '月']} />\n                \u003c/ConfigProvider>\n            ))}\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fdesigns.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fdesigns.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/disabled.demo.tsx",
        "title": "禁用状态",
        "description": "整体 `disabled` 或对单个选项设 `disabled`, 键盘方向键会自动跳过禁用项。",
        "learning": {
            "components": [
                "Segmented"
            ],
            "props": [
                "options",
                "disabled",
                "defaultValue"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Segmented from \"@crab-dev/rc-segmented\";\n\nconst stackStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 1rem;\n    align-items: flex-start;\n`;\n\nconst DisabledDemo = () => {\n    return (\n        \u003cdiv className={stackStyle}>\n            \u003cSegmented\n                options={[\n                    { label: '日', value: 'day' },\n                    { label: '周', value: 'week', disabled: true },\n                    { label: '月', value: 'month' },\n                ]}\n            />\n            \u003cSegmented disabled options={['日', '周', '月']} defaultValue=\"周\" />\n        \u003c/div>\n    );\n};\n\nexport default DisabledDemo;\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fdisabled.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fdisabled.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "尺寸",
        "description": "通过 `size` 设置 `large`、`medium`、`small` 三档尺寸。",
        "learning": {
            "components": [
                "Segmented"
            ],
            "props": [
                "size",
                "options"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Segmented from \"@crab-dev/rc-segmented\";\n\nconst options = ['日', '周', '月'];\n\nconst SizeDemo = () => {\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: 1rem;\n                align-items: flex-start;\n            `}\n        >\n            \u003cSegmented size=\"large\" options={options} />\n            \u003cSegmented size=\"medium\" options={options} />\n            \u003cSegmented size=\"small\" options={options} />\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/with-icon.demo.tsx",
        "title": "带图标",
        "description": "选项可搭配 icon; 纯图标选项须提供 aria-label 保证可访问性。",
        "learning": {
            "components": [
                "Segmented"
            ],
            "props": [
                "options"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Segmented from \"@crab-dev/rc-segmented\";\n\nconst ListIcon = () => (\n    \u003csvg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\">\n        \u003cpath\n            d=\"M2 4h12M2 8h12M2 12h12\"\n            stroke=\"currentColor\"\n            strokeWidth=\"1.5\"\n            strokeLinecap=\"round\"\n        />\n    \u003c/svg>\n);\n\nconst GridIcon = () => (\n    \u003csvg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" aria-hidden=\"true\" focusable=\"false\">\n        \u003cpath\n            d=\"M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z\"\n            fill=\"currentColor\"\n        />\n    \u003c/svg>\n);\n\nconst WithIconDemo = () => {\n    return (\n        \u003cSegmented\n            options={[\n                { label: '列表', value: 'list', icon: \u003cListIcon /> },\n                { label: '网格', value: 'grid', icon: \u003cGridIcon /> },\n            ]}\n        />\n    );\n};\n\nexport default WithIconDemo;\n",
        "previewPath": "/components/rc-segmented/workbench/?__wake_demo=docs%2Fdemos%2Fwith-icon.demo.tsx",
        "workbenchPath": "/components/rc-segmented/workbench/#/components/docs%2Fdemos%2Fwith-icon.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
