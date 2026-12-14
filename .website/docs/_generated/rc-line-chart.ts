/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/daily-range.demo.tsx",
        "title": "比较一周的最高与最低气温",
        "description": "悬停同一天读取两条曲线的温度，点击图例可单独观察其中一个系列。",
        "learning": {
            "components": [
                "LineChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "categories",
                "series",
                "formatValue"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import LineChart from \"@crab-dev/rc-line-chart\";\n\nexport default function DailyRangeDemo() {\n    return (\n        \u003cLineChart\n            aria-label=\"一周最高与最低气温\"\n            width=\"auto\"\n            height={260}\n            categories={['周一', '周二', '周三', '周四', '周五', '周六', '周日']}\n            series={[\n                { name: '最高气温', data: [16, 18, 21, 20, 17, 19, 22] },\n                { name: '最低气温', data: [8, 10, 12, 11, 9, 10, 12] },\n            ]}\n            formatValue={value => `${value} °C`}\n        />\n    );\n}\n",
        "previewPath": "/components/rc-line-chart/workbench/?__wake_demo=docs%2Fdemos%2Fdaily-range.demo.tsx",
        "workbenchPath": "/components/rc-line-chart/workbench/#/components/docs%2Fdemos%2Fdaily-range.demo.tsx",
        "density": "regular",
        "group": "读取趋势"
    },
    {
        "id": "docs/demos/missing-data.demo.tsx",
        "title": "区分零值和缺测",
        "description": "凌晨四点测得零度，六点缺测。零度保留数据点，六点处断开连线。",
        "learning": {
            "components": [
                "LineChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "categories",
                "series",
                "formatValue"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import LineChart from \"@crab-dev/rc-line-chart\";\n\nexport default function MissingDataDemo() {\n    return (\n        \u003cLineChart\n            aria-label=\"山顶气象站两小时采样气温\"\n            width=\"auto\"\n            height={240}\n            categories={['00:00', '02:00', '04:00', '06:00', '08:00', '10:00']}\n            series={[{ name: '气温', data: [-3, -2, 0, null, 3, 7] }]}\n            formatValue={value => `${value} °C`}\n        />\n    );\n}\n",
        "previewPath": "/components/rc-line-chart/workbench/?__wake_demo=docs%2Fdemos%2Fmissing-data.demo.tsx",
        "workbenchPath": "/components/rc-line-chart/workbench/#/components/docs%2Fdemos%2Fmissing-data.demo.tsx",
        "density": "regular",
        "group": "读取趋势"
    },
    {
        "id": "docs/demos/reference-line.demo.tsx",
        "title": "检查超过目标的采样点",
        "description": "以 200 ms 为延迟目标，点击数据点或用键盘激活后，在图外读取采样记录。",
        "learning": {
            "components": [
                "LineChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "categories",
                "series",
                "referenceLines",
                "formatValue",
                "onPointClick"
            ],
            "events": [
                "onPointClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport LineChart, { type PointClickInfo } from \"@crab-dev/rc-line-chart\";\n\nexport default function ReferenceLineDemo() {\n    const [sample, setSample] = useState\u003cPointClickInfo | null>(null);\n    return (\n        \u003cdiv>\n            \u003cLineChart\n                aria-label=\"上午六次请求延迟采样\"\n                width=\"auto\"\n                height={240}\n                categories={['09:00', '09:10', '09:20', '09:30', '09:40', '09:50']}\n                series={[{ name: '请求延迟', data: [145, 170, 225, 180, 135, 155] }]}\n                referenceLines={[{ value: 200, label: '目标 200 ms' }]}\n                formatValue={value => `${value} ms`}\n                onPointClick={setSample}\n            />\n            \u003cp role=\"status\">\n                {sample ? `${sample.category} 的请求延迟为 ${sample.value} ms。` : '选择一个采样点查看延迟。'}\n            \u003c/p>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-line-chart/workbench/?__wake_demo=docs%2Fdemos%2Freference-line.demo.tsx",
        "workbenchPath": "/components/rc-line-chart/workbench/#/components/docs%2Fdemos%2Freference-line.demo.tsx",
        "density": "regular",
        "group": "阈值与明细"
    }
] as const satisfies readonly ComponentDemoRecord[];
