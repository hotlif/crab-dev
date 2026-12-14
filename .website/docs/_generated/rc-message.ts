/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "通过 `useMessage` Hook 创建消息实例，支持五种类型的消息提示",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useMessage } from \"@crab-dev/rc-message\";\n\nconst BasicDemo = () => {\n    const [message, contextHolder] = useMessage();\n\n    return (\n        \u003cdiv>\n            {contextHolder}\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    gap: ${token.space[\"component-gap\"]};\n                    flex-wrap: wrap;\n                `}\n            >\n                \u003cButton onClick={() => { message.success(\"修改已保存\"); }}>\n                    保存成功\n                \u003c/Button>\n                \u003cButton onClick={() => { message.error(\"同步失败，请检查网络后重试\"); }}>\n                    同步失败\n                \u003c/Button>\n                \u003cButton onClick={() => { message.warning(\"空间不足，请先清理文件\"); }}>\n                    空间不足\n                \u003c/Button>\n                \u003cButton onClick={() => { message.info(\"已切换到只读模式\"); }}>\n                    只读提示\n                \u003c/Button>\n                \u003cButton onClick={() => { message.loading(\"正在生成预览…\", 1800); }}>\n                    加载预览\n                \u003c/Button>\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-message/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-message/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/custom.demo.tsx",
        "title": "自定义图标与持续时间",
        "description": "通过 `icon` 自定义图标，通过 `duration` 设置持续时间，设为 0 则不自动关闭",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useMessage } from \"@crab-dev/rc-message\";\n\nconst CustomDemo = () => {\n    const [message, contextHolder] = useMessage();\n\n    return (\n        \u003cdiv>\n            {contextHolder}\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    gap: ${token.space[\"component-gap\"]};\n                    flex-wrap: wrap;\n                `}\n            >\n                \u003cButton\n                    onClick={() => {\n                        message.open({\n                            type: \"success\",\n                            content: \"自定义图标消息\",\n                            icon: \u003cspan>🎉\u003c/span>,\n                        });\n                    }}\n                >\n                    自定义图标\n                \u003c/Button>\n                \u003cButton\n                    onClick={() => {\n                        message.open({\n                            type: \"info\",\n                            content: \"10 秒后关闭\",\n                            duration: 10000,\n                        });\n                    }}\n                >\n                    10 秒持续时间\n                \u003c/Button>\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default CustomDemo;\n",
        "previewPath": "/components/rc-message/workbench/?__wake_demo=docs%2Fdemos%2Fcustom.demo.tsx",
        "workbenchPath": "/components/rc-message/workbench/#/components/docs%2Fdemos%2Fcustom.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/long-content.demo.tsx",
        "title": "长连续文本",
        "description": "长链接与标识符在窄屏中换行，保留完整信息。",
        "learning": {
            "components": [
                "Message"
            ],
            "props": [
                "content",
                "duration",
                "showProgress"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Message from \"@crab-dev/rc-message\";\n\nconst LongContentDemo = () => (\n    \u003cMessage\n        content=\"文件已保存：https://example.com/projects/material-design-component-library/documents/2026-10-22/release-notes-with-a-long-continuous-identifier-0123456789abcdef\"\n        duration={0}\n        showProgress={false}\n    />\n);\n\nexport default LongContentDemo;\n",
        "previewPath": "/components/rc-message/workbench/?__wake_demo=docs%2Fdemos%2Flong-content.demo.tsx",
        "workbenchPath": "/components/rc-message/workbench/#/components/docs%2Fdemos%2Flong-content.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/queue.demo.tsx",
        "title": "顺序队列与合并反馈",
        "description": "先保存，接着复制，再保存。重复保存合并次数，复制反馈等保存关闭后显示。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "onClick",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useMessage } from \"@crab-dev/rc-message\";\n\nconst actions = css`display: flex; flex-wrap: wrap; gap: 0.5rem; padding-block-start: 5rem;`;\n\nexport default function MessageQueueDemo() {\n    const [message, holder] = useMessage({ mode: 'queue' });\n    return \u003cdiv className={actions}>\n        \u003cButton onClick={() => { message.open({ type: 'success', content: '巡检记录已保存', duration: 4500, mergeKey: 'save' }); }}>保存巡检记录\u003c/Button>\n        \u003cButton appearance=\"outlined\" onClick={() => { message.info('记录编号已复制', 2400); }}>复制编号\u003c/Button>\n        {holder}\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-message/workbench/?__wake_demo=docs%2Fdemos%2Fqueue.demo.tsx",
        "workbenchPath": "/components/rc-message/workbench/#/components/docs%2Fdemos%2Fqueue.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/stack.demo.tsx",
        "title": "消息堆叠",
        "description": "当消息数量超过 3 条时，旧消息会自动折叠。最新的一条在最前面，后面的消息缩小并淡出",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useMessage } from \"@crab-dev/rc-message\";\n\nlet count = 0;\n\nconst StackDemo = () => {\n    const [message, contextHolder] = useMessage();\n\n    const handleBatch = () => {\n        const types = ['success', 'info', 'warning', 'error', 'loading'] as const;\n        for (let i = 0; i \u003c 5; i++) {\n            count += 1;\n            const type = types[i % types.length];\n            message.open({\n                type,\n                content: `第 ${count} 条消息 — ${type}`,\n                duration: 5000,\n            });\n        }\n    };\n\n    return (\n        \u003cdiv>\n            {contextHolder}\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    gap: ${token.space[\"component-gap\"]};\n                    flex-wrap: wrap;\n                `}\n            >\n                \u003cButton onClick={handleBatch}>\n                    一次发送 5 条消息\n                \u003c/Button>\n                \u003cButton onClick={() => { count += 1; message.info(`单条消息 #${count}`, 8000); }}>\n                    发送单条（8s）\n                \u003c/Button>\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default StackDemo;\n",
        "previewPath": "/components/rc-message/workbench/?__wake_demo=docs%2Fdemos%2Fstack.demo.tsx",
        "workbenchPath": "/components/rc-message/workbench/#/components/docs%2Fdemos%2Fstack.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
