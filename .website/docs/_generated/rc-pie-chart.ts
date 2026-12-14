/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/book-sales.demo.tsx",
        "title": "比较各书架的销量占比",
        "description": "文学类售出 120 本，占当天销量的一半。点击图例可比较其余书架。",
        "learning": {
            "components": [
                "PieChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "data",
                "formatValue"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import PieChart from \"@crab-dev/rc-pie-chart\";\n\nexport default function BookSalesDemo() {\n    return (\n        \u003cPieChart\n            aria-label=\"书店今日各书架售出册数\"\n            width=\"auto\"\n            height={240}\n            data={[\n                { name: '文学', value: 120 },\n                { name: '社科', value: 80 },\n                { name: '少儿', value: 40 },\n            ]}\n            formatValue={value => `${value} 本`}\n        />\n    );\n}\n",
        "previewPath": "/components/rc-pie-chart/workbench/?__wake_demo=docs%2Fdemos%2Fbook-sales.demo.tsx",
        "workbenchPath": "/components/rc-pie-chart/workbench/#/components/docs%2Fdemos%2Fbook-sales.demo.tsx",
        "density": "regular",
        "group": "读取构成"
    },
    {
        "id": "docs/demos/storage.demo.tsx",
        "title": "用圆环查看磁盘空间",
        "description": "内圆半径设为外圆的 60%。隐藏可用空间后，圆环只比较两类已用容量。",
        "learning": {
            "components": [
                "PieChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "innerRadiusRatio",
                "data",
                "formatValue"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import PieChart from \"@crab-dev/rc-pie-chart\";\n\nexport default function StorageDemo() {\n    return (\n        \u003cPieChart\n            aria-label=\"128 GB 磁盘空间分配\"\n            width=\"auto\"\n            height={240}\n            innerRadiusRatio={0.6}\n            data={[\n                { name: '应用', value: 64 },\n                { name: '媒体', value: 48 },\n                { name: '可用', value: 16 },\n            ]}\n            formatValue={value => `${value} GB`}\n        />\n    );\n}\n",
        "previewPath": "/components/rc-pie-chart/workbench/?__wake_demo=docs%2Fdemos%2Fstorage.demo.tsx",
        "workbenchPath": "/components/rc-pie-chart/workbench/#/components/docs%2Fdemos%2Fstorage.demo.tsx",
        "density": "regular",
        "group": "读取构成"
    },
    {
        "id": "docs/demos/requests.demo.tsx",
        "title": "查看工单的负责小组",
        "description": "点击扇区或用键盘激活它，根据原始数据下标读取该类工单的负责小组。",
        "learning": {
            "components": [
                "PieChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "data",
                "formatValue",
                "onSliceClick"
            ],
            "events": [
                "onSliceClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport PieChart from \"@crab-dev/rc-pie-chart\";\n\nconst requests = [\n    { name: '商品咨询', value: 30, team: '商品支持组' },\n    { name: '物流进度', value: 18, team: '配送组' },\n    { name: '售后服务', value: 12, team: '售后组' },\n];\n\nexport default function RequestsDemo() {\n    const [selectedIndex, setSelectedIndex] = useState\u003cnumber | null>(null);\n    const selected = selectedIndex === null ? undefined : requests[selectedIndex];\n    return (\n        \u003cdiv>\n            \u003cPieChart\n                aria-label=\"今日客服工单按问题类型分布\"\n                width=\"auto\"\n                height={240}\n                data={requests}\n                formatValue={value => `${value} 件`}\n                onSliceClick={({ index }) => setSelectedIndex(index)}\n            />\n            \u003cp role=\"status\">\n                {selected ? `${selected.team}负责 ${selected.value} 件“${selected.name}”工单。` : '选择一个类别查看负责小组。'}\n            \u003c/p>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-pie-chart/workbench/?__wake_demo=docs%2Fdemos%2Frequests.demo.tsx",
        "workbenchPath": "/components/rc-pie-chart/workbench/#/components/docs%2Fdemos%2Frequests.demo.tsx",
        "density": "regular",
        "group": "查看分类明细"
    }
] as const satisfies readonly ComponentDemoRecord[];
