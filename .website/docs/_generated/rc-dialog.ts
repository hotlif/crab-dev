/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/base.demo.tsx",
        "title": "发布前确认",
        "description": "先说明发布范围。确认后可恢复草稿，取消或按 Esc 不改变原来的状态。",
        "learning": {
            "components": [
                "Button",
                "Dialog"
            ],
            "props": [
                "appearance",
                "onClick",
                "title",
                "open",
                "onOpenChange",
                "i18n",
                "onConfirm"
            ],
            "events": [
                "onClick",
                "onOpenChange",
                "onConfirm"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport Dialog from \"@crab-dev/rc-dialog\";\n\nexport default function BaseDemo() {\n    const [open, setOpen] = useState(false);\n    const [published, setPublished] = useState(false);\n    return (\n        \u003cdiv>\n            \u003cButton appearance={published ? \"outlined\" : \"primary\"}\n                onClick={() => published ? setPublished(false) : setOpen(true)}>\n                {published ? \"恢复草稿\" : \"发布项目周报\"}\n            \u003c/Button>\n            \u003cp role=\"status\">{published ? \"周报已发布，团队成员可见。\" : \"草稿仅自己可见。\"}\u003c/p>\n            \u003cDialog title=\"发布项目周报？\" open={open} onOpenChange={setOpen}\n                i18n={{ confirmText: \"确认发布\", cancelText: \"继续编辑\" }}\n                onConfirm={() => {\n                    setPublished(true);\n                    return true;\n                }}>\n                发布后，团队成员可以查看这份周报。你可以随时将它恢复为草稿。\n            \u003c/Dialog>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-dialog/workbench/?__wake_demo=docs%2Fdemos%2Fbase.demo.tsx",
        "workbenchPath": "/components/rc-dialog/workbench/#/components/docs%2Fdemos%2Fbase.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/motion.demo.tsx",
        "title": "连续开关与草稿保留",
        "description": "在退出过程中重新打开，检查画面、草稿和焦点是否连续。系统减少动画时直接呈现状态。",
        "learning": {
            "components": [
                "Button",
                "Dialog"
            ],
            "props": [
                "onClick",
                "title",
                "open",
                "onOpenChange",
                "shouldResetContent"
            ],
            "events": [
                "onClick",
                "onOpenChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useEffect, useRef, useState } from \"@crab-dev/aot-dom\";\nimport Dialog from \"@crab-dev/rc-dialog\";\nimport Button from \"@crab-dev/rc-button\";\n\nexport default function MotionDemo() {\n    const [open, setOpen] = useState(false);\n    const [draft, setDraft] = useState('保留这份草稿');\n    // Mutable instance: cancel the demonstration's pending reopen on unmount.\n    const timer = useRef\u003cReturnType\u003ctypeof setTimeout> | undefined>(undefined);\n    useEffect(() => () => clearTimeout(timer.current), []);\n    return \u003c>\n        \u003cButton onClick={() => setOpen(true)}>打开连续性演示\u003c/Button>\n        \u003cDialog title=\"动效连续性\" open={open} onOpenChange={setOpen} shouldResetContent={false}>\n            \u003clabel>草稿 \u003cinput aria-label=\"连续性草稿\" value={draft} onInput={event => setDraft(event.currentTarget.value)} />\u003c/label>\n            \u003cp>点击下方按钮，面板会在关闭后 80ms 重新打开。\u003c/p>\n            \u003cButton onClick={() => {\n                clearTimeout(timer.current);\n                setOpen(false);\n                timer.current = setTimeout(() => setOpen(true), 80);\n            }}>关闭后立即重开\u003c/Button>\n        \u003c/Dialog>\n    \u003c/>;\n}\n",
        "previewPath": "/components/rc-dialog/workbench/?__wake_demo=docs%2Fdemos%2Fmotion.demo.tsx",
        "workbenchPath": "/components/rc-dialog/workbench/#/components/docs%2Fdemos%2Fmotion.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/formWithDatePicker.demo.tsx",
        "title": "表单 + 日期选择器",
        "description": "在对话框中嵌入 rc-form 表单与 rc-date-picker 日期选择器，用对话框的「确定」按钮触发表单校验：校验通过才关闭，失败则保持打开。",
        "learning": {
            "components": [
                "Dialog",
                "Form",
                "Item",
                "LineEdit",
                "DatePicker",
                "Button"
            ],
            "props": [
                "title",
                "open",
                "onOpenChange",
                "onConfirm",
                "form",
                "defaultValue",
                "labelPlacement",
                "label",
                "name",
                "required",
                "placeholder",
                "onClick"
            ],
            "events": [
                "onOpenChange",
                "onConfirm",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { DatePicker } from \"@crab-dev/rc-date-picker\";\nimport Form, { Item, useForm } from \"@crab-dev/rc-form\";\nimport Dialog, { TokenVars as dialogVars } from \"@crab-dev/rc-dialog\";\n\ninterface AppointmentForm extends Record\u003cstring, unknown> {\n    name: string;\n    date: Temporal.ZonedDateTime | null;\n}\n\nconst formStyle = css`\n    width: 100%;\n    min-width: 0;\n`;\n\nconst dialogStyle = css`\n    ${dialogVars['root.min-width']}: 24rem;\n`;\n\nconst FormWithDatePickerDemo = () => {\n    const [open, setOpen] = useState(false);\n    const [form] = useForm\u003cAppointmentForm>();\n\n    return (\n        \u003c>\n            \u003cDialog\n                className={dialogStyle}\n                title=\"预约信息\"\n                open={open}\n                onOpenChange={setOpen}\n                onConfirm={async () => {\n                    try {\n                        const values = await form.validateFields();\n                        console.log(\"[submit:success]\", values);\n                        return true; // 校验通过 → 关闭对话框\n                    } catch (error) {\n                        console.warn(\"[submit:failed]\", error);\n                        return false; // 校验失败 → 保持打开\n                    }\n                }}\n            >\n                \u003cForm\n                    className={formStyle}\n                    form={form}\n                    defaultValue={{ name: \"\", date: null }}\n                >\n                    \u003cItem labelPlacement=\"control\" label=\"姓名\" name=\"name\" required>\n                        \u003cLineEdit placeholder=\"请输入姓名\" />\n                    \u003c/Item>\n                    \u003cItem labelPlacement=\"control\" label=\"预约日期\" name=\"date\" required>\n                        \u003cDatePicker placeholder=\"请选择日期\" />\n                    \u003c/Item>\n                \u003c/Form>\n            \u003c/Dialog>\n            \u003cButton onClick={() => setOpen(true)}>打开预约对话框\u003c/Button>\n        \u003c/>\n    );\n};\n\nexport default FormWithDatePickerDemo;\n",
        "previewPath": "/components/rc-dialog/workbench/?__wake_demo=docs%2Fdemos%2FformWithDatePicker.demo.tsx",
        "workbenchPath": "/components/rc-dialog/workbench/#/components/docs%2Fdemos%2FformWithDatePicker.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    }
] as const satisfies readonly ComponentDemoRecord[];
