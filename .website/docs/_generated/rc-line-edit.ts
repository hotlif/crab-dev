/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/simple.demo.tsx",
        "title": "基础用法",
        "description": "使用带标签的输入框编辑单行内容，字段尺寸、表面和焦点反馈继承当前文档主题。",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "label",
                "supportingText",
                "defaultValue",
                "readOnly"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst wrapperStyle = css`\n    padding: ${token.space['card-padding']};\n    display: grid;\n    gap: ${token.space['group-gap']};\n`;\n\nconst SimpleDemo = () => {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cLineEdit label=\"项目名称\" supportingText=\"用于团队首页和项目列表。\" />\n            \u003cLineEdit label=\"项目编号\" defaultValue=\"CRAB-2026\" readOnly supportingText=\"编号可选择和复制。\" />\n        \u003c/div>\n    );\n};\n\nexport default SimpleDemo;\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fsimple.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fsimple.demo.tsx",
        "density": "regular",
        "group": "基础与尺寸"
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "尺寸",
        "description": "通过 `size` 属性设置输入框尺寸",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "size",
                "placeholder"
            ],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useId, useState } from \"@crab-dev/aot-dom\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst SizeDemo = () => {\n    const controlId = useId();\n    const [size, setSize] = useState\u003c\"large\" | \"medium\" | \"small\">(\"medium\");\n\n    return (\n        \u003cdiv\n            className={css`\n                padding: 1rem;\n            `}\n        >\n            \u003cdiv\n                className={css`\n\t\t\t\t\tdisplay: flex;\n\t\t\t\t\talign-items: flex-start;\n\t\t\t\t\tgap: 0.5rem;\n\t\t\t\t\tmargin-bottom: 1rem;\n\t\t\t\t`}\n            >\n                \u003clabel htmlFor={controlId}>请选择大小\u003c/label>\n                \u003cselect\n                    id={controlId}\n                    value={size}\n                    onChange={(e) =>\n                        setSize(e.currentTarget.value as \"large\" | \"medium\" | \"small\")\n                    }\n                >\n                    \u003coption value=\"large\">Large\u003c/option>\n                    \u003coption value=\"medium\">Medium\u003c/option>\n                    \u003coption value=\"small\">Small\u003c/option>\n                \u003c/select>\n            \u003c/div>\n            \u003cLineEdit size={size} placeholder=\"请输入内容\" />\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "regular",
        "group": "基础与尺寸"
    },
    {
        "id": "docs/demos/prefix-suffix.demo.tsx",
        "title": "前缀和后缀",
        "description": "通过 `prefix` 和 `suffix` 属性设置前缀/后缀图标",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "appearance",
                "label",
                "prefix",
                "placeholder",
                "suffix"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst PrefixSuffixDemo = () => {\n    return (\n        \u003cdiv\n            className={css`\n\t\t\t\tdisplay: flex;\n\t\t\t\tflex-direction: column;\n\t\t\t\talign-items: flex-start;\n\t\t\t\tgap: 1rem;\n\t\t\t\tpadding: 1rem;\n\t\t\t`}\n        >\n            \u003cLineEdit appearance=\"filled\" label=\"搜索\" prefix={\u003csvg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\">\u003ccircle cx=\"10\" cy=\"10\" r=\"7\" />\u003cpath d=\"m15 15 6 6\" />\u003c/svg>} placeholder=\"输入项目名称\" />\n            \u003cLineEdit suffix={\u003csvg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\">\u003cpath d=\"m6 6 12 12M6 18 18 6\" />\u003c/svg>} placeholder=\"可清除\" />\n            \u003cLineEdit\n                prefix={\u003csvg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\">\u003ccircle cx=\"10\" cy=\"10\" r=\"7\" />\u003cpath d=\"m15 15 6 6\" />\u003c/svg>}\n                suffix={\u003csvg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\">\u003cpath d=\"m6 6 12 12M6 18 18 6\" />\u003c/svg>}\n                placeholder=\"前缀和后缀\"\n            />\n        \u003c/div>\n    );\n};\n\nexport default PrefixSuffixDemo;\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fprefix-suffix.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fprefix-suffix.demo.tsx",
        "density": "regular",
        "group": "基础与尺寸"
    },
    {
        "id": "docs/demos/allow-clear.demo.tsx",
        "title": "可清除",
        "description": "设置 `allowClear` 后，输入框有内容时右侧显示清除按钮；配合受控 `value` 和 `onValueChange` 回调使用，`disabled` 或 `readOnly` 时清除按钮自动隐藏",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "aria-label",
                "value",
                "allowClear",
                "prefix",
                "onValueChange",
                "placeholder",
                "defaultValue",
                "disabled"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 1rem;\n    padding: 1rem;\n    max-width: 300px;\n`;\n\nconst AllowClearDemo = () => {\n    const [keyword, setKeyword] = useState(\"设计心理学\");\n    const [note, setNote] = useState(\"\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cLineEdit\n                aria-label=\"搜索关键词\"\n                value={keyword}\n                allowClear\n                prefix={\u003csvg aria-hidden=\"true\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\">\u003ccircle cx=\"10\" cy=\"10\" r=\"7\" />\u003cpath d=\"m15 15 6 6\" />\u003c/svg>}\n                onValueChange={value => setKeyword(value)}\n                placeholder=\"搜索\"\n            />\n            \u003cLineEdit\n                aria-label=\"备注\"\n                value={note}\n                allowClear\n                onValueChange={value => setNote(value)}\n                placeholder=\"备注（输入后可清除）\"\n            />\n            \u003cLineEdit\n                aria-label=\"禁用清除示例\"\n                defaultValue=\"禁用状态不显示清除按钮\"\n                allowClear\n                disabled\n                placeholder=\"\"\n            />\n        \u003c/div>\n    );\n};\n\nexport default AllowClearDemo;\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fallow-clear.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fallow-clear.demo.tsx",
        "density": "regular",
        "group": "输入能力"
    },
    {
        "id": "docs/demos/password.demo.tsx",
        "title": "密码输入",
        "description": "设置 `type=\\\"password\\\"` 时右侧自动出现可见性切换按钮（眼睛图标），用户可随时核查已输入的密码内容，降低因误输入导致的挫败感",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "aria-label",
                "type",
                "value",
                "onValueChange",
                "placeholder",
                "aria-describedby",
                "status",
                "defaultValue",
                "disabled",
                "readOnly"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useId, useState } from \"@crab-dev/aot-dom\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 1rem;\n    padding: 1rem;\n    max-width: 300px;\n`;\n\nconst PasswordDemo = () => {\n    const [password, setPassword] = useState(\"\");\n    const [confirm, setConfirm] = useState(\"\");\n    const hintId = useId();\n\n    const mismatch = confirm.length > 0 && password !== confirm;\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cLineEdit\n                aria-label=\"密码\"\n                type=\"password\"\n                value={password}\n                onValueChange={value => setPassword(value)}\n                placeholder=\"密码\"\n            />\n            \u003cLineEdit\n                aria-label=\"确认密码\"\n                aria-describedby={mismatch ? hintId : undefined}\n                type=\"password\"\n                value={confirm}\n                status={mismatch ? \"error\" : undefined}\n                onValueChange={value => setConfirm(value)}\n                placeholder=\"确认密码\"\n            />\n            {mismatch && \u003cp id={hintId}>两次输入的密码不同，请核对后重新输入。\u003c/p>}\n            \u003cLineEdit type=\"password\" aria-label=\"禁用密码示例\" defaultValue=\"disabled-example\" disabled />\n            \u003cLineEdit type=\"password\" aria-label=\"只读密码示例\" defaultValue=\"readonly-example\" readOnly />\n        \u003c/div>\n    );\n};\n\nexport default PasswordDemo;\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fpassword.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fpassword.demo.tsx",
        "density": "regular",
        "group": "输入能力"
    },
    {
        "id": "docs/demos/show-count.demo.tsx",
        "title": "字符计数",
        "description": "设置 `showCount` 后在输入框右侧实时显示已输入字符数；配合 `maxLength` 使用时显示「已输入 / 上限」格式，帮助用户掌握剩余可输入量",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "value",
                "showCount",
                "onValueChange",
                "placeholder",
                "maxLength"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 1rem;\n    padding: 1rem;\n    max-width: 320px;\n`;\n\nconst ShowCountDemo = () => {\n    const [title, setTitle] = useState(\"\");\n    const [bio, setBio] = useState(\"前端开发者\");\n\n    return (\n        \u003cdiv className={wrapperStyle}>\n            \u003cLineEdit\n                value={title}\n                showCount\n                onValueChange={value => setTitle(value)}\n                placeholder=\"标题（仅显示字符数）\"\n            />\n            \u003cLineEdit\n                value={bio}\n                showCount\n                maxLength={30}\n                onValueChange={value => setBio(value)}\n                placeholder=\"简介（30 字以内）\"\n            />\n        \u003c/div>\n    );\n};\n\nexport default ShowCountDemo;\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fshow-count.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fshow-count.demo.tsx",
        "density": "regular",
        "group": "输入能力"
    },
    {
        "id": "docs/demos/status.demo.tsx",
        "title": "验证状态",
        "description": "清空名称后移开焦点，或输入一两个字。字段下方依次显示错误、建议和填写说明。",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "label",
                "required",
                "allowClear",
                "showCount",
                "maxLength",
                "value",
                "placeholder",
                "onValueChange",
                "onBlur",
                "supportingText",
                "warningText",
                "errorText"
            ],
            "events": [
                "onValueChange",
                "onBlur"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nexport default function StatusDemo() {\n    const [name, setName] = useState(\"北区\");\n    const [checked, setChecked] = useState(true);\n    return \u003cLineEdit label=\"工作区名称\" required allowClear showCount maxLength={24}\n        value={name} placeholder=\"例如北区巡检\"\n        onValueChange={value => { setName(value); setChecked(false); }}\n        onBlur={() => setChecked(true)}\n        supportingText=\"团队成员会在项目列表中看到此名称。\"\n        warningText={checked && name.trim().length \u003c 3 ? \"建议补充用途，方便区分工作区。\" : undefined}\n        errorText={checked && !name.trim() ? \"请输入工作区名称。\" : undefined} />;\n}\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Fstatus.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Fstatus.demo.tsx",
        "density": "regular",
        "group": "输入能力"
    },
    {
        "id": "docs/demos/field-states.demo.tsx",
        "title": "标签、边界与状态",
        "description": "编辑工作邮箱或项目简称，离开字段后查看提示。清空内容或修正后再试。",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "label",
                "placeholder",
                "supportingText",
                "allowClear",
                "defaultValue",
                "value",
                "onValueChange",
                "maxLength",
                "showCount",
                "warningText",
                "appearance",
                "required"
            ],
            "events": [
                "onValueChange",
                "onBlur"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\n\nconst layout = css`\n    display: grid;\n    gap: ${token.space['group-gap']};\n    padding: ${token.space['section-gap']};\n`;\n\nexport default function FieldStatesDemo() {\n    const [email, setEmail] = useState(\"name@\");\n    const [alias, setAlias] = useState(\"AT\");\n    const [checked, setChecked] = useState(true);\n    return \u003cdiv className={layout}>\n        \u003cLineEdit label=\"项目名称\" placeholder=\"例如 Atlas\" supportingText=\"名称将显示在工作区列表。\" allowClear defaultValue=\"Atlas\" />\n        \u003cLineEdit label=\"项目简称\" value={alias} onValueChange={setAlias} placeholder=\"例如 Atlas\" maxLength={16} showCount\n            supportingText=\"用于识别项目。\" warningText={alias && alias.trim().length \u003c 3 ? \"简称较短，建议至少填写 3 个字符。\" : undefined} />\n        \u003cLineEdit label=\"工作邮箱\" appearance=\"filled\" placeholder=\"name@example.com\" required value={email}\n            onValueChange={next => { setEmail(next); setChecked(false); }} onBlur={() => setChecked(true)}\n            supportingText=\"用于接收项目邀请。\" errorText={checked && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim()) ? \"请输入完整邮箱，例如 name@example.com。\" : undefined} />\n        \u003cLineEdit label=\"项目编号\" readOnly defaultValue=\"ATLAS-1024\" supportingText=\"只读内容仍可聚焦、选择和复制。\" />\n        \u003cLineEdit label=\"组织名称\" disabled defaultValue=\"Atlas Studio\" supportingText=\"只有组织管理员可修改。\" />\n        \u003cLineEdit aria-label=\"搜索项目\" placeholder=\"搜索项目\" allowClear />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-line-edit/workbench/?__wake_demo=docs%2Fdemos%2Ffield-states.demo.tsx",
        "workbenchPath": "/components/rc-line-edit/workbench/#/components/docs%2Fdemos%2Ffield-states.demo.tsx",
        "density": "regular",
        "group": "标签与状态"
    }
] as const satisfies readonly ComponentDemoRecord[];
