/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/allow-clear.demo.tsx",
        "title": "一键清除",
        "description": "设置 `allowClear` 后，有内容时右上角出现清除按钮；开启后文本区常驻预留按钮空间，按钮出现或消失不会引起文本回流",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "aria-label",
                "value",
                "rows",
                "allowClear",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    padding: 1rem;\n    max-width: 480px;\n`;\n\nconst AllowClearDemo = () => {\n    const [value, setValue] = useState(\"点击右上角按钮可一键清空这段内容。\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cTextEdit\n                aria-label=\"项目备注\"\n                value={value}\n                rows={3}\n                allowClear\n                onValueChange={value => setValue(value)}\n            />\n        \u003c/div>\n    );\n};\n\nexport default AllowClearDemo;\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fallow-clear.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fallow-clear.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/appearance.demo.tsx",
        "title": "随主题切换的文本字段",
        "description": "对比当前主题下 outlined 与 filled 的表面和边框，标签保持上置。",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "label",
                "appearance",
                "rows",
                "supportingText",
                "defaultValue",
                "disabled"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    display: grid;\n    gap: ${token.space['section-gap']};\n    padding: ${token.space['card-padding']};\n    max-width: calc(${token.size[96]} * 5);\n`;\n\nexport default function AppearanceDemo() {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cTextEdit label=\"项目目标\" appearance=\"outlined\" rows={3} supportingText=\"聚焦后可观察标签与轮廓。\" />\n            \u003cTextEdit label=\"项目背景\" appearance=\"filled\" rows={3} defaultValue=\"记录项目目标、范围和交付要求。\" />\n            \u003cTextEdit label=\"暂不可编辑\" appearance=\"filled\" rows={2} disabled defaultValue=\"字段恢复编辑后可继续补充。\" />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fappearance.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fappearance.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/auto-size.demo.tsx",
        "title": "高度自适应",
        "description": "设置 `autoSize` 后高度随内容自动增长（CSS field-sizing，浏览器不支持时按 `rows` 回退）；开启后手动拖拽调整被禁用，两种高度控制方式不会互相冲突",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "value",
                "rows",
                "autoSize",
                "placeholder",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    padding: 1rem;\n    max-width: 480px;\n`;\n\nconst AutoSizeDemo = () => {\n    const [value, setValue] = useState(\"继续输入更多行，输入框会随内容自动长高。\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cTextEdit\n                value={value}\n                rows={2}\n                autoSize\n                placeholder=\"输入多行内容试试\"\n                onValueChange={value => setValue(value)}\n            />\n        \u003c/div>\n    );\n};\n\nexport default AutoSizeDemo;\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fauto-size.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fauto-size.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/field-states.demo.tsx",
        "title": "多行字段状态",
        "description": "检查当前主题下的标签、容器与焦点，文字、计数和辅助说明保持关联。",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "label",
                "placeholder",
                "rows",
                "showCount",
                "maxLength",
                "defaultValue",
                "supportingText",
                "appearance",
                "required",
                "value",
                "onValueChange",
                "errorText"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst layout = css`\n    display: grid;\n    gap: ${token.space['group-gap']};\n    padding: ${token.space['section-gap']};\n`;\n\nexport default function FieldStatesDemo() {\n    const [note, setNote] = useState(\"\");\n    const [summary, setSummary] = useState(\"下周发布\");\n    return \u003cdiv className={layout}>\n        \u003cTextEdit label=\"项目说明\" placeholder=\"描述项目目标\" rows={3} showCount maxLength={200} defaultValue=\"为团队提供一致的工作体验。\" supportingText=\"请简要说明本次项目的目标。\" />\n        \u003cTextEdit label=\"审核意见\" appearance=\"filled\" rows={3} required showCount maxLength={200} value={note} onValueChange={setNote}\n            supportingText=\"说明需要调整的内容和期望的结果。\" errorText={!note.trim() ? \"请填写具体的修改意见。\" : undefined} />\n        \u003cTextEdit label=\"发布说明\" rows={2} showCount maxLength={120} value={summary} onValueChange={setSummary}\n            warningText={summary.trim().length \u003c 10 ? \"建议补充本次更新对使用者的影响。\" : undefined} />\n        \u003cTextEdit label=\"归档说明\" rows={2} disabled defaultValue=\"项目已归档，说明暂不可编辑。\" />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Ffield-states.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Ffield-states.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/show-count.demo.tsx",
        "title": "字符计数",
        "description": "设置 `showCount` 后在右下角实时显示已输入字符数；配合 `maxLength` 使用时显示「已输入 / 上限」格式，并在输入层直接阻止超出上限（输入约束前置）",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "label",
                "supportingText",
                "value",
                "rows",
                "showCount",
                "maxLength",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    padding: 1rem;\n    max-width: 480px;\n`;\n\nconst ShowCountDemo = () => {\n    const [value, setValue] = useState(\"一段不超过一百字的简介。\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cTextEdit\n                label=\"简介\"\n                supportingText=\"概括项目用途。\"\n                value={value}\n                rows={3}\n                showCount\n                maxLength={100}\n                onValueChange={value => setValue(value)}\n            />\n        \u003c/div>\n    );\n};\n\nexport default ShowCountDemo;\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fshow-count.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fshow-count.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/simple.demo.tsx",
        "title": "基础用法",
        "description": "最基础的多行文本输入；`rows` 控制初始可视行数，右下角可拖拽调整高度",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "label",
                "supportingText",
                "appearance",
                "value",
                "rows",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    padding: 1rem;\n    max-width: 480px;\n`;\n\nconst SimpleDemo = () => {\n    const [value, setValue] = useState(\"\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cTextEdit\n                label=\"项目备注\"\n                supportingText=\"说明背景、目标和需要关注的限制。\"\n                appearance=\"filled\"\n                value={value}\n                rows={3}\n                onValueChange={value => setValue(value)}\n            />\n        \u003c/div>\n    );\n};\n\nexport default SimpleDemo;\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fsimple.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fsimple.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "尺寸与多行几何",
        "description": "比较无标签、Outlined 与 Filled 的尺寸；rows 决定内容行数，字段继承当前主题。",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "size",
                "rows",
                "aria-label",
                "placeholder",
                "label",
                "defaultValue",
                "appearance",
                "allowClear"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 1rem;\n    padding: 1rem;\n    max-width: 480px;\n    & > section { display: grid; gap: 1rem; }\n    & h3 { margin: 0; }\n`;\n\nconst SizeDemo = () => {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            {([\"small\", \"medium\", \"large\"] as const).map(size => (\n                \u003csection key={size} data-demo-size={size}>\n                    \u003ch3>{size}{size === \"medium\" ? \"（默认）\" : \"\"}\u003c/h3>\n                    \u003cTextEdit size={size} rows={2} aria-label={`${size} 无标签备注`} placeholder=\"无标签文本域，使用可访问名称\" />\n                    \u003cTextEdit size={size} rows={2} label={`${size} 项目说明`} defaultValue=\"各档保留相同正文排版。\" />\n                    \u003cTextEdit size={size} rows={2} label={`${size} 审核意见`} appearance=\"filled\" defaultValue=\"清除后可以继续输入。\" allowClear />\n                \u003c/section>\n            ))}\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/status.demo.tsx",
        "title": "验证状态",
        "description": "此示例固定展示 error / warning 两种状态，配合可见文字与 aria-describedby；error 默认提供 aria-invalid。可用 warningText 提供建议",
        "learning": {
            "components": [
                "TextEdit"
            ],
            "props": [
                "label",
                "errorText",
                "rows",
                "value",
                "onValueChange",
                "warningText",
                "appearance"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: ${token.space['section-gap']};\n    padding: ${token.space['card-padding']};\n    max-width: 480px;\n`;\n\nconst StatusDemo = () => {\n    const [errorValue, setErrorValue] = useState(\"内容包含敏感词\");\n    const [warningValue, setWarningValue] = useState(\"建议补充更多细节\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cTextEdit\n                label=\"备注 · 错误状态示例\"\n                errorText=\"请移除不允许的内容，再重新提交。\"\n                rows={2}\n                value={errorValue}\n                onValueChange={value => setErrorValue(value)}\n            />\n            \u003cTextEdit\n                label=\"备注 · 警告状态示例\"\n                warningText=\"建议补充背景和预期结果，便于团队理解。\"\n                rows={2}\n                value={warningValue}\n                onValueChange={value => setWarningValue(value)}\n            />\n            \u003cTextEdit\n                appearance=\"filled\"\n                label=\"填充备注 · 错误状态示例\"\n                errorText=\"请移除不允许的内容，再重新提交。\"\n                rows={2}\n                value={errorValue}\n                onValueChange={value => setErrorValue(value)}\n            />\n            \u003cTextEdit\n                appearance=\"filled\"\n                label=\"填充备注 · 警告状态示例\"\n                warningText=\"建议补充背景和预期结果，便于团队理解。\"\n                rows={2}\n                value={warningValue}\n                onValueChange={value => setWarningValue(value)}\n            />\n        \u003c/div>\n    );\n};\n\nexport default StatusDemo;\n",
        "previewPath": "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fstatus.demo.tsx",
        "workbenchPath": "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fstatus.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
