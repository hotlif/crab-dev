/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/base.demo.tsx",
        "title": "基本",
        "description": "选择通知的出现位置，预览一条项目更新。",
        "learning": {
            "components": [
                "Select",
                "Button"
            ],
            "props": [
                "label",
                "value",
                "options",
                "onValueChange",
                "onClick"
            ],
            "events": [
                "onValueChange",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { type Direction, useNotification } from \"@crab-dev/rc-notification\";\nimport { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport Select from \"@crab-dev/rc-select\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst directionOptions: Array\u003c{ label: string; value: Direction }> = [\n    { label: \"顶部居中\", value: \"top\" },\n    { label: \"左上角\", value: \"topLeft\" },\n    { label: \"右上角\", value: \"topRight\" },\n    { label: \"底部居中\", value: \"bottom\" },\n    { label: \"左下角\", value: \"bottomLeft\" },\n    { label: \"右下角\", value: \"bottomRight\" },\n];\n\nconst layoutStyle = css`\n    display: grid;\n    gap: ${token.space[\"section-gap\"]};\n    width: 100%;\n    max-width: calc(${token.size[64]} * 5);\n    margin-bottom: ${token.space[\"section-gap\"]};\n`;\n\nconst SizeDemo = () => {\n    const [direction, setDirection] = useState\u003cDirection>(\"topRight\")\n    const [notification, contextHolder] = useNotification();\n    return (\n        \u003cdiv className={layoutStyle}>\n            \u003cSelect\n                label=\"通知位置\"\n                value={direction}\n                options={directionOptions}\n                onValueChange={value => {\n                    const option = directionOptions.find(item => item.value === value);\n                    if (option) setDirection(option.value);\n                }}\n            />\n\n            \u003cButton\n                onClick={() => {\n                    notification.open({\n                        title: \"周报已生成\",\n                        description: \"本周完成 12 项任务，可在项目动态中查看。\",\n                        direction: direction,\n                        duration: 3000\n                    })\n                }}\n            >\n                发送通知\n            \u003c/Button>\n            {contextHolder}\n        \u003c/div>\n    )\n}\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-notification/workbench/?__wake_demo=docs%2Fdemos%2Fbase.demo.tsx",
        "workbenchPath": "/components/rc-notification/workbench/#/components/docs%2Fdemos%2Fbase.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/customContent.demo.tsx",
        "title": "自定义内容",
        "description": "在通知中编辑备注，每条通知独立维护输入内容；此示例需手动关闭。",
        "learning": {
            "components": [
                "TextEdit",
                "Button"
            ],
            "props": [
                "label",
                "supportingText",
                "rows",
                "value",
                "onValueChange",
                "onClick"
            ],
            "events": [
                "onValueChange",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useNotification } from \"@crab-dev/rc-notification\";\n\nconst layoutStyle = css`\n    margin-bottom: ${token.space[\"section-gap\"]};\n`;\n\nconst contentStyle = css`\n    padding-block-start: ${token.space[\"component-gap\"]};\n`;\n\nconst NotificationContent = () => {\n    const [value, setValue] = useState(\"\");\n\n    return (\n        \u003cdiv className={contentStyle}>\n            \u003cTextEdit\n                label=\"通知备注\"\n                supportingText=\"备注仅保留在当前通知中，关闭后清除。\"\n                rows={3}\n                value={value}\n                onValueChange={setValue}\n            />\n        \u003c/div>\n    );\n};\n\nconst CustomContentDemo = () => {\n    const [notification, contextHolder] = useNotification();\n\n    return (\n        \u003cdiv className={layoutStyle}>\n            \u003cButton\n                onClick={() => {\n                    notification.open({\n                        title: \"自定义内容\",\n                        description: \u003cNotificationContent />,\n                        direction: \"bottomRight\",\n                        duration: 0,\n                    });\n                }}\n            >\n                发送通知\n            \u003c/Button>\n            {contextHolder}\n        \u003c/div>\n    );\n};\n\nexport default CustomContentDemo;\n",
        "previewPath": "/components/rc-notification/workbench/?__wake_demo=docs%2Fdemos%2FcustomContent.demo.tsx",
        "workbenchPath": "/components/rc-notification/workbench/#/components/docs%2Fdemos%2FcustomContent.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/stack.demo.tsx",
        "title": "多条通知层叠",
        "description": "连续发送通知，观察缩放、表面色和阴影的层级。点击前层的关闭按钮，后层会平滑接替；此示例需手动关闭。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "aria-pressed",
                "onClick",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useRef, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useNotification, type Direction } from \"@crab-dev/rc-notification\";\n\nconst layout = css`\n    display: grid;\n    gap: ${token.space[\"section-gap\"]};\n`;\n\nconst row = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space[\"component-gap\"]};\n`;\n\nconst directions: { value: Direction; label: string }[] = [\n    { value: \"topLeft\", label: \"左上方\" },\n    { value: \"top\", label: \"顶部居中\" },\n    { value: \"topRight\", label: \"右上方\" },\n    { value: \"bottomLeft\", label: \"左下方\" },\n    { value: \"bottom\", label: \"底部居中\" },\n    { value: \"bottomRight\", label: \"右下方\" },\n];\n\nexport default function StackDemo() {\n    const [direction, setDirection] = useState\u003cDirection>(\"topRight\");\n    const [notification, holder] = useNotification();\n    // Instance state: number notifications from event handlers without rendering.\n    const sequence = useRef(0);\n    const send = (count: number) => {\n        for (let index = 0; index \u003c count; index += 1) {\n            sequence.current += 1;\n            notification.open({\n                title: `任务完成 · ${sequence.current}`,\n                description: sequence.current % 2 === 0\n                    ? \"报表已生成，相关文件已经保存。关闭这条通知后，可以继续查看之前完成的任务。\"\n                    : \"项目数据已同步，可以继续处理下一项任务。\",\n                direction,\n                duration: 0,\n            });\n        }\n    };\n    return (\n        \u003cdiv className={layout}>\n            \u003cdiv className={row} role=\"group\" aria-label=\"通知显示位置\">\n                {directions.map(item => (\n                    \u003cButton key={item.value} aria-pressed={direction === item.value}\n                        onClick={() => setDirection(item.value)}>{item.label}\u003c/Button>\n                ))}\n            \u003c/div>\n            \u003cdiv className={row}>\n                \u003cButton appearance=\"primary\" onClick={() => send(3)}>连续发送 3 条\u003c/Button>\n                \u003cButton onClick={() => send(1)}>再添加 1 条\u003c/Button>\n            \u003c/div>\n            {holder}\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-notification/workbench/?__wake_demo=docs%2Fdemos%2Fstack.demo.tsx",
        "workbenchPath": "/components/rc-notification/workbench/#/components/docs%2Fdemos%2Fstack.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/tasks.demo.tsx",
        "title": "后台任务与焦点",
        "description": "启动后台任务，保留当前任务的焦点，也可在列表中切换、重试或查看结果。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "size",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useEffect, useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useNotification } from \"@crab-dev/rc-notification\";\n\nconst actions = css`display: flex; flex-wrap: wrap; gap: 0.5rem;`;\n\nconst names = ['索引同步', '导出清单', '仪表刷新', '巡检日志'];\n\nexport default function TaskNotifications() {\n    const [notice, holder] = useNotification({ mode: 'tasks' });\n    const delayed = useRef\u003cReturnType\u003ctypeof setTimeout> | undefined>(undefined);\n    useEffect(() => () => clearTimeout(delayed.current), []);\n    const open = (index: number, complete = false) => notice.open({\n        taskKey: String(index),\n        title: names[index],\n        direction: 'bottomRight',\n        description: complete ? '任务已完成' : \u003cButton size=\"s\" appearance=\"text\"\n            onClick={() => { open(index, true); }}>{index === 0 ? '重试同步' : '查看结果'}\u003c/Button>,\n    });\n    return \u003cdiv className={actions}>\n        \u003cButton onClick={() => { open(0); }}>启动索引同步\u003c/Button>\n        \u003cButton appearance=\"outlined\" onClick={() => {\n            clearTimeout(delayed.current);\n            delayed.current = setTimeout(() => { open(1); open(2); open(3); }, 500);\n        }}>加载其他任务\u003c/Button>\n        {holder}\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-notification/workbench/?__wake_demo=docs%2Fdemos%2Ftasks.demo.tsx",
        "workbenchPath": "/components/rc-notification/workbench/#/components/docs%2Fdemos%2Ftasks.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
