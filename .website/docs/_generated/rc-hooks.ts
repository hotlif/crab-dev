/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/use-controllable-value.demo.tsx",
        "title": "useControllableValue 受控与非受控数量",
        "description": "分别增加两个计数。外部归零只改变交给父级管理的数量。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useControllableValue } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [count, setCount] = useState(0);\n    const [local, setLocal] = useControllableValue({ defaultValue: 0 });\n    const [value, setValue] = useControllableValue({ get value() { return count; }, onValueChange: setCount });\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setLocal(local + 1)}>内部增加\u003c/Button>\n            \u003coutput>内部 {local}\u003c/output>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setValue(value + 1)}>受控增加\u003c/Button>\n            \u003coutput>外部 {value}\u003c/output>\n            \u003cButton type=\"button\" size=\"s\" appearance=\"outlined\" onClick={() => setCount(0)}>外部归零\u003c/Button>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-controllable-value.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-controllable-value.demo.tsx",
        "density": "regular",
        "group": "状态管理"
    },
    {
        "id": "docs/demos/use-controllable-open.demo.tsx",
        "title": "useControllableOpen 展开与收起",
        "description": "切换配送说明，观察展开状态和最近一次操作的来源。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "aria-expanded",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useControllableOpen } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [reason, setReason] = useState('尚未操作');\n    const [open, setOpen] = useControllableOpen({\n        defaultOpen: false,\n        onOpenChange: (_, details) => setReason(details.reason),\n    });\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" aria-expanded={open} onClick={event => setOpen(!open, { reason: 'trigger', event })}>\n                {open ? '收起说明' : '配送说明'}\n            \u003c/Button>\n            \u003coutput>操作来源 {reason}\u003c/output>\n            {open && \u003cp>工作日 16 点前下单，当天发货。\u003c/p>}\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-controllable-open.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-controllable-open.demo.tsx",
        "density": "regular",
        "group": "状态管理"
    },
    {
        "id": "docs/demos/use-previous.demo.tsx",
        "title": "usePrevious 比较前后两次选择",
        "description": "切换配送方式，同时查看当前值和上一次提交的值。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { usePrevious } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [mode, setMode] = useState('快递');\n    const previous = usePrevious(() => mode);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setMode(mode === '快递' ? '自提' : '快递')}>切换方式\u003c/Button>\n            \u003coutput>上次 {previous() ?? '暂无'} · 当前 {mode}\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-previous.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-previous.demo.tsx",
        "density": "regular",
        "group": "状态管理"
    },
    {
        "id": "docs/demos/use-key-down.demo.tsx",
        "title": "useKeyDown 键盘按下与松开",
        "description": "聚焦下方区域后按键，观察按下和松开事件。用 Tab 可以离开。",
        "learning": {
            "components": [],
            "props": [],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { useState, useEffect, useRef } from \"@crab-dev/aot-dom\";\nimport { useKeyDown } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [keyboard] = useKeyDown();\n    const [message, setMessage] = useState('等待按键');\n    const zone = useRef\u003cHTMLDivElement>(null);\n    useEffect(() => {\n        const show = () => {\n            const event = keyboard.current;\n            if (!event || event.target !== zone.current) return;\n            setMessage((event.type === 'keydown' ? '按下 ' : '松开 ') + (event.key === ' ' ? '空格' : event.key));\n        };\n        window.addEventListener('keydown', show);\n        window.addEventListener('keyup', show);\n        return () => {\n            window.removeEventListener('keydown', show);\n            window.removeEventListener('keyup', show);\n        };\n    }, []);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cdiv ref={zone} tabIndex={0} role=\"group\" aria-label=\"键盘测试区\"\n                style={{ padding: '16px', border: '1px dashed currentColor', borderRadius: '8px' }}>\n                在此按键 · \u003coutput>{message}\u003c/output>\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-key-down.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-key-down.demo.tsx",
        "density": "regular",
        "group": "事件处理"
    },
    {
        "id": "docs/demos/use-event-callback.demo.tsx",
        "title": "useEventCallback 稳定事件回调",
        "description": "切换收件人，再调用首次保存的回调。消息会发给当前选中的收件人。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState, useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useEventCallback } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [person, setPerson] = useState('小林');\n    const [receipt, setReceipt] = useState('尚未模拟发送');\n    const send = useEventCallback(() => setReceipt('模拟发送给' + person));\n    const initial = useRef(send);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" appearance=\"outlined\" onClick={() => setPerson(person === '小林' ? '小陆' : '小林')}>收件人 {person}\u003c/Button>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => initial.current?.()}>模拟发送\u003c/Button>\n            \u003coutput>{receipt}\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-event-callback.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-event-callback.demo.tsx",
        "density": "regular",
        "group": "事件处理"
    },
    {
        "id": "docs/demos/use-resize-observer.demo.tsx",
        "title": "useResizeObserver 观察尺寸变化",
        "description": "切换容器宽度，查看浏览器报告的内容宽度和通知次数。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState, useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useResizeObserver } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const frame = useRef\u003cHTMLDivElement>(null);\n    const [wide, setWide] = useState(false);\n    const [report, setReport] = useState({ count: 0, width: 0 });\n    useResizeObserver(frame, entry => {\n        const width = Math.round(entry.contentRect.width);\n        setReport(last => ({ count: last.count + 1, width }));\n    });\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setWide(!wide)}>{wide ? '缩窄预览' : '加宽预览'}\u003c/Button>\n            \u003coutput>收到 {report.count} 次通知 · {report.width} px\u003c/output>\n            \u003cdiv style={{ width: '100%' }}>\n                \u003cdiv ref={frame} style={{ width: wide ? '100%' : '60%', height: '48px', boxSizing: 'border-box',\n                    border: '1px dashed currentColor', borderRadius: '8px', display: 'grid', placeItems: 'center' }}>预览区\u003c/div>\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-resize-observer.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-resize-observer.demo.tsx",
        "density": "regular",
        "group": "尺寸与布局"
    },
    {
        "id": "docs/demos/use-size.demo.tsx",
        "title": "useSize 读取元素尺寸",
        "description": "切换预览宽度或缩放窗口，查看内容区的实际宽高。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState, useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useSize } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const frame = useRef\u003cHTMLDivElement>(null);\n    const [wide, setWide] = useState(false);\n    const size = useSize(frame);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setWide(!wide)}>{wide ? '缩窄预览' : '加宽预览'}\u003c/Button>\n            \u003coutput>{Math.round(size()?.width ?? 0)} × {Math.round(size()?.height ?? 0)} px\u003c/output>\n            \u003cdiv style={{ width: '100%' }}>\n                \u003cdiv ref={frame} style={{ width: wide ? '100%' : '60%', height: '48px', boxSizing: 'border-box',\n                    border: '1px dashed currentColor', borderRadius: '8px', display: 'grid', placeItems: 'center' }}>预览区\u003c/div>\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-size.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-size.demo.tsx",
        "density": "regular",
        "group": "尺寸与布局"
    },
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
        "group": "尺寸与布局"
    },
    {
        "id": "docs/demos/use-timeout.demo.tsx",
        "title": "useTimeout 延时提醒",
        "description": "开始后等待两秒，或在到期前取消。取消后可重新开始。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useTimeout } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [status, setStatus] = useState('待开始');\n    const running = () => status === '等待中';\n    useTimeout(() => setStatus('提醒已触发'), () => running() ? 2000 : null);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setStatus(running() ? '已取消' : '等待中')}>{running() ? '取消提醒' : '两秒后提醒'}\u003c/Button>\n            \u003coutput>{status}\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-timeout.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-timeout.demo.tsx",
        "density": "regular",
        "group": "定时任务"
    },
    {
        "id": "docs/demos/use-interval.demo.tsx",
        "title": "useInterval 周期刷新",
        "description": "开始后每秒更新一次。暂停会停止轮询，继续时保留已有次数。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useInterval } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [running, setRunning] = useState(false);\n    const [count, setCount] = useState(0);\n    useInterval(() => setCount(n => n + 1), () => running ? 1000 : null);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setRunning(!running)}>{running ? '暂停刷新' : '开始刷新'}\u003c/Button>\n            \u003cButton type=\"button\" size=\"s\" appearance=\"outlined\" onClick={() => setCount(0)}>清零\u003c/Button>\n            \u003cspan>已刷新 {count} 次\u003c/span>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-interval.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-interval.demo.tsx",
        "density": "regular",
        "group": "定时任务"
    },
    {
        "id": "docs/demos/use-countdown.demo.tsx",
        "title": "useCountdown 可暂停的倒计时",
        "description": "启动五秒计时，暂停时读取剩余时间。继续会沿用剩余时间，重置会回到五秒。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "disabled",
                "onClick",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useCountdown } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [phase, setPhase] = useState('待开始');\n    const [key, setKey] = useState(0);\n    const remaining = useCountdown(5000, () => phase !== '计时中', () => setPhase('已结束'), () => key);\n    const reset = () => {\n        setPhase('待开始');\n        setKey(key + 1);\n    };\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" disabled={phase === '已结束'} onClick={() => setPhase(phase === '计时中' ? '已暂停' : '计时中')}>\n                {phase === '计时中' ? '暂停' : phase === '已暂停' ? '继续' : '开始'}\n            \u003c/Button>\n            \u003cButton type=\"button\" size=\"s\" appearance=\"outlined\" onClick={reset}>重置\u003c/Button>\n            \u003coutput>{phase}{phase === '已暂停' ? ' · 剩余 ' + remaining() + ' ms' : ''}\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-countdown.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-countdown.demo.tsx",
        "density": "regular",
        "group": "定时任务"
    },
    {
        "id": "docs/demos/use-presence.demo.tsx",
        "title": "usePresence 等待退场完成",
        "description": "隐藏通知后立即重新显示，观察旧退场任务取消。完整退场后才卸载节点。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { usePresence } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [open, setOpen] = useState(true);\n    const [exits, setExits] = useState(0);\n    const presence = usePresence(() => open, () => setExits(n => n + 1));\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setOpen(!open)}>{open ? '隐藏通知' : '显示通知'}\u003c/Button>\n            \u003coutput>完成退场 {exits} 次\u003c/output>\n            \u003cstyle>{`\n                .hooks-presence-note { opacity: 1; transition: opacity 400ms ease-out; }\n                .hooks-presence-note[data-state=\"closed\"] { opacity: 0; }\n                @starting-style { .hooks-presence-note { opacity: 0; } }\n                @media (prefers-reduced-motion: reduce) { .hooks-presence-note { transition: none; } }\n            `}\u003c/style>\n            {presence.present && \u003cdiv ref={presence.ref} className=\"hooks-presence-note\" data-state={presence.state}>草稿已保存\u003c/div>}\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-presence.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-presence.demo.tsx",
        "density": "regular",
        "group": "动画与过渡"
    },
    {
        "id": "docs/demos/use-animated-rows.demo.tsx",
        "title": "useAnimatedRows 列表增删动画",
        "description": "展开或收起任务清单，观察行高变化。退出中的行会保留到动画结束。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "aria-expanded",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState, useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useAnimatedRows } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const root = useRef\u003cHTMLDivElement>(null);\n    const [expanded, setExpanded] = useState(false);\n    const tasks = ['准备素材', '校对内容', '发布预览'];\n    const rows = useAnimatedRows(() => expanded ? tasks : tasks.slice(0, 1), {\n        keyFor: task => task,\n        sizeFor: () => 36,\n        get trigger() { return String(expanded); },\n        rootRef: root,\n        motionProperty: '--hooks-row-motion',\n    });\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? '收起任务' : '展开任务'}\u003c/Button>\n            \u003cdiv ref={root} style={{ '--hooks-row-motion': '360ms ease-out', width: '100%' }}>\n                {() => rows().map(row => (\n                    \u003cdiv key={row.key} aria-hidden={row.exiting} style={{ height: row.size + 'px', overflow: 'hidden', lineHeight: '36px' }}>\n                        {row.item}\n                    \u003c/div>\n                ))}\n            \u003c/div>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-animated-rows.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-animated-rows.demo.tsx",
        "density": "regular",
        "group": "动画与过渡"
    },
    {
        "id": "docs/demos/use-media-query.demo.tsx",
        "title": "useMediaQuery 响应媒体查询",
        "description": "切换宽度断点或调整预览窗口，查看当前预览视口是否匹配。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useMediaQuery } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [limit, setLimit] = useState(640);\n    const matches = useMediaQuery(() => '(max-width: ' + limit + 'px)');\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setLimit(limit === 640 ? 960 : 640)}>切换断点\u003c/Button>\n            \u003coutput>视口宽度 ≤ {limit}px · {matches() ? '匹配' : '未匹配'}\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-media-query.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-media-query.demo.tsx",
        "density": "regular",
        "group": "环境与工具"
    },
    {
        "id": "docs/demos/use-isomorphic-layout-effect.demo.tsx",
        "title": "useIsomorphicLayoutEffect 提交后测量布局",
        "description": "切换标签文字，在浏览器绘制前读取更新后的元素宽度。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState, useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useIsomorphicLayoutEffect } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const label = useRef\u003cHTMLSpanElement>(null);\n    const [full, setFull] = useState(false);\n    const [width, setWidth] = useState(0);\n    useIsomorphicLayoutEffect(() => {\n        setWidth(label.current?.offsetWidth ?? 0);\n    }, () => [full]);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={() => setFull(!full)}>切换标签\u003c/Button>\n            \u003cspan ref={label}>{full ? '等待仓库确认发货' : '待确认'}\u003c/span>\n            \u003coutput>{width} px\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Fuse-isomorphic-layout-effect.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Fuse-isomorphic-layout-effect.demo.tsx",
        "density": "regular",
        "group": "环境与工具"
    },
    {
        "id": "docs/demos/unique-id.demo.tsx",
        "title": "uniqueId 生成临时编号",
        "description": "创建任务并观察递增的编号。编号只在当前运行期间有效，不用于持久化。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "type",
                "size",
                "onClick",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { uniqueId } from \"@crab-dev/rc-hooks\";\n\nexport default function Demo() {\n    const [ids, setIds] = useState\u003cstring[]>([]);\n    const add = () => setIds([...ids.slice(-3), uniqueId('task-')]);\n\n    return (\n        \u003cdiv style={{ display: \"flex\", flexWrap: \"wrap\", gap: \"12px\", alignItems: \"center\" }}>\n            \u003cButton type=\"button\" size=\"s\" onClick={add}>创建任务\u003c/Button>\n            \u003cButton type=\"button\" size=\"s\" appearance=\"outlined\" onClick={() => setIds([])}>清空记录\u003c/Button>\n            \u003coutput>{ids.length ? ids.join(' · ') : '显示最近四个编号'}\u003c/output>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-hooks/workbench/?__wake_demo=docs%2Fdemos%2Funique-id.demo.tsx",
        "workbenchPath": "/components/rc-hooks/workbench/#/components/docs%2Fdemos%2Funique-id.demo.tsx",
        "density": "regular",
        "group": "环境与工具"
    }
] as const satisfies readonly ComponentDemoRecord[];
