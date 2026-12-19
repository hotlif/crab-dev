/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/datePicker.demo.tsx",
        "title": "日期选择器",
        "description": "日期字段与面板继承当前文档主题；选择日期、清除并检查标签与焦点。",
        "learning": {
            "components": [
                "Button",
                "DatePicker"
            ],
            "props": [
                "appearance",
                "aria-pressed",
                "onClick",
                "label",
                "supportingText",
                "value",
                "size",
                "renderDisplayString",
                "onValueChange"
            ],
            "events": [
                "onClick",
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport DatePicker from \"@crab-dev/rc-date-picker\";\n\nconst SizeDemo = () => {\n    const [value, setValue] = useState\u003cTemporal.ZonedDateTime | null>(null);\n    const [size, setSize] = useState\u003c\"large\" | \"medium\" | \"small\">(\"medium\")\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: ${token.space['group-gap']};\n                margin-bottom: ${token.space['section-gap']};\n            `}\n        >\n            \u003cdiv role=\"group\" aria-label=\"字段尺寸\" className={css`display: flex; gap: ${token.space['inline-gap']};`}>\n                {(['small', 'medium', 'large'] as const).map(item => \u003cButton key={item} appearance={size === item ? 'tonal' : 'outlined'} aria-pressed={size === item} onClick={() => setSize(item)}>{item}\u003c/Button>)}\n            \u003c/div>\n            \u003cDatePicker\n                label=\"计划日期\"\n                supportingText=\"日期面板的选中项与今天标记分别呈现。\"\n                value={value}\n                size={size}\n                renderDisplayString={(value) => value?.toPlainDate().toString() ?? \"\"}\n                onValueChange={setValue}\n            />\n        \u003c/div>\n    )\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FdatePicker.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FdatePicker.demo.tsx",
        "density": "regular",
        "group": "日期选择"
    },
    {
        "id": "docs/demos/editable.demo.tsx",
        "title": "手输日期与可选范围",
        "description": "手输交接日期，试用闰日、范围错误和 Escape，然后用日历切换日期。",
        "learning": {
            "components": [
                "DatePicker"
            ],
            "props": [
                "editable",
                "label",
                "supportingText",
                "timeZone",
                "range",
                "value",
                "onValueChange",
                "renderDisplayString"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport DatePicker, { toPickerDateTime } from \"@crab-dev/rc-date-picker\";\n\nconst scene = css`display: grid; gap: 0.5rem; inline-size: min(100%, 23rem);`;\n\nconst zone = 'Asia/Shanghai';\n\nconst start = toPickerDateTime('2024-02-01T00:00+08:00[Asia/Shanghai]');\n\nconst end = toPickerDateTime('2024-03-31T00:00+08:00[Asia/Shanghai]');\n\nexport default function EditableDate() {\n    const [value, setValue] = useState\u003cTemporal.ZonedDateTime | null>(start);\n    return \u003csection className={scene} aria-label=\"巡检交接\">\n        \u003cDatePicker editable label=\"交接日期\" supportingText=\"可选 2024-02-01 至 2024-03-31\"\n            timeZone={zone} range={{ start, end }} value={value} onValueChange={setValue}\n            renderDisplayString={date => date?.toLocaleString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) ?? ''}/>\n        \u003coutput aria-label=\"已确认日期\">{value ? `${value.toPlainDate()} · ${value.timeZoneId}` : '未选择日期'}\u003c/output>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2Feditable.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2Feditable.demo.tsx",
        "density": "regular",
        "group": "日期选择"
    },
    {
        "id": "docs/demos/datePickerRange.demo.tsx",
        "title": "可选日期范围",
        "description": "限制单个日期只能在今天前后 7 天内选择；范围外的日期禁用。",
        "learning": {
            "components": [
                "DatePicker"
            ],
            "props": [
                "label",
                "supportingText",
                "value",
                "renderDisplayString",
                "range",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import DatePicker, { toPickerDateTime } from \"@crab-dev/rc-date-picker\";\nimport { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\n\nconst now = toPickerDateTime(`${new Date().toISOString()}[${Intl.DateTimeFormat().resolvedOptions().timeZone}]`);\n\nconst SizeDemo = () => {\n    const [value, setValue] = useState\u003cTemporal.ZonedDateTime | null>(now);\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                margin-bottom: 2rem;\n            `}\n        >\n            \u003cDatePicker\n                label=\"计划日期\"\n                supportingText=\"只能选择今天前后 7 天内的一个日期。\"\n                value={value}\n                renderDisplayString={date => date?.toPlainDate().toString() ?? \"\"}\n                range={{\n                    start: now.subtract({ days: 7 }),\n                    end: now.add({ days: 7 }),\n                }}\n                onValueChange={setValue}\n            />\n        \u003c/div>\n    )\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FdatePickerRange.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FdatePickerRange.demo.tsx",
        "density": "regular",
        "group": "日期选择"
    },
    {
        "id": "docs/demos/datePickerPanel.demo.tsx",
        "title": "日期面板",
        "description": "基础的日期选择面板组件示例。",
        "learning": {
            "components": [
                "DatePickerPanel"
            ],
            "props": [
                "value",
                "weekStartDay",
                "range"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "// 演示单独展示了内部面板。项目中使用公开选择器，点击输入框打开面板。\nimport { toPickerDateTime, DatePicker } from \"@crab-dev/rc-date-picker\";\n\nconst now = toPickerDateTime(`${new Date().toISOString()}[${Intl.DateTimeFormat().resolvedOptions().timeZone}]`);\n\nconst SizeDemo = () => {\n\n    return (\n        \u003cdiv\n            style={{\n                width: '250px'\n            }}\n        >\n            \u003cDatePicker\n                value={now}\n                weekStartDay={1}\n                range={{\n                    start: now.subtract({ days: 7 }),\n                    end: now.add({ days: 7 }),\n                }}\n            />\n        \u003c/div>\n    )\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FdatePickerPanel.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FdatePickerPanel.demo.tsx",
        "density": "regular",
        "group": "日期选择"
    },
    {
        "id": "docs/demos/rangePicker.demo.tsx",
        "title": "日期区间",
        "description": "分别点击起止日，或用快捷区间选择最近一周。确认后更新统计范围。",
        "learning": {
            "components": [
                "RangePicker"
            ],
            "props": [
                "label",
                "timeZone",
                "supportingText"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { RangePicker } from \"@crab-dev/rc-date-picker\";\n\nexport default function RangePickerDemo() {\n    return \u003cRangePicker label=\"统计区间\" timeZone=\"Asia/Shanghai\"\n        supportingText=\"按上海时间统计，包含开始和结束当天。\" />;\n}\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FrangePicker.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FrangePicker.demo.tsx",
        "density": "regular",
        "group": "区间选择"
    },
    {
        "id": "docs/demos/rangePickerTime.demo.tsx",
        "title": "日期时间区间",
        "description": "为跨年维护窗口选择起止日期和时分。仅可选择排班期内的日期。",
        "learning": {
            "components": [
                "RangePicker"
            ],
            "props": [
                "showTime",
                "timeZone",
                "label",
                "supportingText",
                "value",
                "onValueChange",
                "range",
                "presets"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport { RangePicker, toPickerDateTime, type RangePickerValue } from \"@crab-dev/rc-date-picker\";\n\nconst start = toPickerDateTime('2026-12-31T22:30+08:00[Asia/Shanghai]');\n\nconst overnight: RangePickerValue = [start, start.add({ hours: 4 })];\n\nexport default function RangePickerTimeDemo() {\n    const [period, setPeriod] = useState\u003cRangePickerValue | null>(overnight);\n    return \u003cdiv className={css`width: 100%; max-width: 28rem;`}>\n        \u003cRangePicker\n            showTime\n            timeZone=\"Asia/Shanghai\"\n            label=\"维护时间\"\n            supportingText=\"排班期为 2026 年 12 月 28 日至 2027 年 1 月 5 日。\"\n            value={period}\n            onValueChange={setPeriod}\n            range={{ start: start.subtract({ days: 3 }), end: start.add({ days: 5 }) }}\n            presets={[\n                { label: '跨年维护', value: overnight },\n                { label: '元旦上午', value: [start.add({ hours: 11 }), start.add({ hours: 13 })] },\n            ]}\n        />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FrangePickerTime.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FrangePickerTime.demo.tsx",
        "density": "regular",
        "group": "区间选择"
    },
    {
        "id": "docs/demos/dateTimePicker.demo.tsx",
        "title": "带时间的日期选择器",
        "description": "三种不同规格的带时间的日期选择器示例",
        "learning": {
            "components": [
                "DateTimePicker"
            ],
            "props": [
                "value",
                "size",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useId, useState } from \"@crab-dev/aot-dom\";\nimport { DateTimePicker } from \"@crab-dev/rc-date-picker\";\n\nconst SizeDemo = () => {\n    const controlId = useId();\n    const [value, setValue] = useState\u003cTemporal.ZonedDateTime | null>(null);\n    const [size, setSize] = useState\u003c\"large\" | \"medium\" | \"small\">(\"medium\")\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                margin-bottom: 2rem;\n            `}\n        >\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    align-items: center;\n                    gap: 0.5rem;\n                    margin-bottom: 1rem;\n                `}\n            >\n                \u003clabel htmlFor={controlId}>\n                    请选择大小\n                \u003c/label>\n                \u003cselect\n                    id={controlId}\n                    value={size}\n                    onChange={e => setSize(e.currentTarget.value as \"large\" | \"medium\" | \"small\")}\n                >\n                    \u003coption value=\"large\">Large\u003c/option>\n                    \u003coption value=\"medium\">Medium\u003c/option>\n                    \u003coption value=\"small\">Small\u003c/option>\n                \u003c/select>\n            \u003c/div>\n            \u003cDateTimePicker\n                value={value}\n                size={size}\n                onValueChange={setValue}\n            />\n        \u003c/div>\n    )\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FdateTimePicker.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FdateTimePicker.demo.tsx",
        "density": "regular",
        "group": "日期时间"
    },
    {
        "id": "docs/demos/dateTimePickerPanel.demo.tsx",
        "title": "日期时间面板",
        "description": "基础的日期时间选择面板组件示例。",
        "learning": {
            "components": [
                "DateTimePickerPanel"
            ],
            "props": [
                "value",
                "weekStartDay",
                "range"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "// 演示单独展示了内部面板。项目中使用公开选择器，点击输入框打开面板。\nimport { toPickerDateTime, DateTimePicker } from \"@crab-dev/rc-date-picker\";\n\nconst now = toPickerDateTime(`${new Date().toISOString()}[${Intl.DateTimeFormat().resolvedOptions().timeZone}]`);\n\nconst SizeDemo = () => {\n\n    return (\n        \u003cdiv>\n            \u003cDateTimePicker\n                value={now}\n                weekStartDay={1}\n                range={{\n                    start: now.subtract({ days: 7 }),\n                    end: now.add({ days: 7 }),\n                }}\n            />\n        \u003c/div>\n    )\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FdateTimePickerPanel.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FdateTimePickerPanel.demo.tsx",
        "density": "regular",
        "group": "日期时间"
    },
    {
        "id": "docs/demos/desktop-time.demo.tsx",
        "title": "数字时间输入",
        "description": "使用数字字段编辑时间，空间充足时可切换到表盘。",
        "learning": {
            "components": [
                "TimePicker"
            ],
            "props": [
                "label",
                "panelProps",
                "defaultValue",
                "supportingText"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { TimePicker } from \"@crab-dev/rc-date-picker\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst frame = css`padding: ${token.space['section-gap']}; max-width: 320px;`;\n\nexport default function DesktopTimeDemo() {\n    return \u003cdiv className={frame}>\n        \u003cTimePicker label=\"开始时间\" panelProps={{ defaultMode: \"input\" }} defaultValue={{ hour: 9, minute: 30, second: 0 }} supportingText=\"打开后可用键盘调整小时与分钟。\" />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2Fdesktop-time.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2Fdesktop-time.demo.tsx",
        "density": "regular",
        "group": "时间选择"
    },
    {
        "id": "docs/demos/timePicker.demo.tsx",
        "title": "时间选择与字段尺寸",
        "description": "从字段下方展开时间面板，可切换键盘输入；字段支持 small、medium、large 三档尺寸。",
        "learning": {
            "components": [
                "TimePicker"
            ],
            "props": [
                "label",
                "appearance",
                "size",
                "value",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport semantic from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport { TimePicker, type TimePickerValue } from \"@crab-dev/rc-date-picker\";\n\nfunction SizedTime({ size }: { size: 'small' | 'medium' | 'large' }) {\n    const [value, setValue] = useState\u003cTimePickerValue | null>({ hour: 9, minute: 30, second: 0 });\n    return \u003cTimePicker label={`开始时间 · ${size}`} appearance=\"outlined\" size={size} value={value} onValueChange={setValue} />;\n}\n\nexport default function TimeInputDemo() {\n    return \u003cdiv className={css`display: flex; flex-direction: column; gap: ${semantic.space['section-gap']};`}>\n        \u003cSizedTime size=\"small\" />\n        \u003cSizedTime size=\"medium\" />\n        \u003cSizedTime size=\"large\" />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FtimePicker.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FtimePicker.demo.tsx",
        "density": "regular",
        "group": "时间选择"
    },
    {
        "id": "docs/demos/timePickerDial.demo.tsx",
        "title": "表盘与 12 小时制",
        "description": "先选小时，再选分钟；可切换 AM / PM，或用键盘图标切换到输入模式。",
        "learning": {
            "components": [
                "TimePicker"
            ],
            "props": [
                "label",
                "appearance",
                "value",
                "onValueChange",
                "panelProps"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { TimePicker, type TimePickerValue } from \"@crab-dev/rc-date-picker\";\n\nexport default function TimeDialDemo() {\n    const [value, setValue] = useState\u003cTimePickerValue | null>({ hour: 13, minute: 45, second: 0 });\n    return \u003cTimePicker label=\"提醒时间\" appearance=\"filled\" value={value} onValueChange={setValue} panelProps={{ hourCycle: 12 }} />;\n}\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FtimePickerDial.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FtimePickerDial.demo.tsx",
        "density": "regular",
        "group": "时间选择"
    },
    {
        "id": "docs/demos/timePickerPanel.demo.tsx",
        "title": "时间面板",
        "description": "一个基础的时间选择面板组件",
        "learning": {
            "components": [
                "TimePickerPanel"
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
        "sourceCode": "// 演示单独展示了内部面板。项目中使用公开选择器，点击输入框打开面板。\nimport { useState } from \"@crab-dev/aot-dom\";\nimport { TimePicker, type TimePickerValue } from \"@crab-dev/rc-date-picker\";\n\nconst now = new Date();\n\nconst SizeDemo = () => {\n    const [value, setValue] = useState\u003cTimePickerValue | null>({\n        hour: now.getHours(),\n        minute: now.getMinutes(),\n        second: now.getSeconds()\n    });\n\n    return \u003cTimePicker value={value} onValueChange={setValue} />;\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-date-picker/workbench/?__wake_demo=docs%2Fdemos%2FtimePickerPanel.demo.tsx",
        "workbenchPath": "/components/rc-date-picker/workbench/#/components/docs%2Fdemos%2FtimePickerPanel.demo.tsx",
        "density": "regular",
        "group": "时间选择"
    }
] as const satisfies readonly ComponentDemoRecord[];
