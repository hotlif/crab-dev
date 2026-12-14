/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/routes.demo.tsx",
        "title": "比较两条配送线路",
        "description": "横轴为配送里程，纵轴为配送用时。点击图例切换线路，检查相近里程下的单次配送记录。",
        "learning": {
            "components": [
                "ScatterChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "labels",
                "formatX",
                "formatY",
                "series"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import ScatterChart from \"@crab-dev/rc-scatter-chart\";\n\nexport default function RoutesDemo() {\n    return (\n        \u003cScatterChart\n            aria-label=\"城区线和滨河线的配送里程与用时\"\n            width=\"auto\"\n            height={285}\n            labels={{ x: '里程', y: '用时' }}\n            formatX={value => `${value} km`}\n            formatY={value => `${value} 分`}\n            series={[\n                { name: '城区线', data: [\n                    { x: 1.4, y: 12 }, { x: 2.1, y: 19 }, { x: 2.8, y: 16 },\n                    { x: 3.5, y: 25 }, { x: 4.2, y: 22 }, { x: 4.8, y: 30 },\n                    { x: 5.3, y: 36 }, { x: 5.7, y: 28 }, { x: 6.8, y: 39 },\n                    { x: 7.5, y: 35 }, { x: 8.1, y: 46 }, { x: 9.2, y: 44 },\n                ] },\n                { name: '滨河线', data: [\n                    { x: 1.7, y: 9 }, { x: 2.3, y: 12 }, { x: 3.1, y: 13 },\n                    { x: 3.9, y: 18 }, { x: 4.4, y: 15 }, { x: 4.9, y: 22 },\n                    { x: 5.5, y: 20 }, { x: 6.3, y: 27 }, { x: 6.7, y: 23 },\n                    { x: 7.2, y: 30 }, { x: 8.4, y: 29 }, { x: 9.1, y: 34 },\n                ] },\n            ]}\n        />\n    );\n}\n",
        "previewPath": "/components/rc-scatter-chart/workbench/?__wake_demo=docs%2Fdemos%2Froutes.demo.tsx",
        "workbenchPath": "/components/rc-scatter-chart/workbench/#/components/docs%2Fdemos%2Froutes.demo.tsx",
        "density": "regular",
        "group": "读数与分组"
    },
    {
        "id": "docs/demos/sampling.demo.tsx",
        "title": "保留不规则采样间隔",
        "description": "按实际经过的分钟定位水温样本，前两分钟的三次观测与后段的稀疏观测共享同一数值轴。",
        "learning": {
            "components": [
                "ScatterChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "labels",
                "formatX",
                "formatY",
                "series"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import ScatterChart from \"@crab-dev/rc-scatter-chart\";\n\nexport default function SamplingDemo() {\n    return (\n        \u003cScatterChart\n            aria-label=\"关闭加热后经过的时间与水温\"\n            width=\"auto\"\n            height={245}\n            labels={{ x: '经过时间', y: '水温' }}\n            formatX={value => `${value} 分`}\n            formatY={value => `${value} °C`}\n            series={[{ name: '水温', data: [\n                { x: 0, y: 84, label: '停止加热' },\n                { x: 1, y: 80, label: '首次复测' },\n                { x: 2, y: 76, label: '二次复测' },\n                { x: 8, y: 59, label: '八分钟复测' },\n                { x: 17, y: 41, label: '最终复测' },\n            ] }]}\n        />\n    );\n}\n",
        "previewPath": "/components/rc-scatter-chart/workbench/?__wake_demo=docs%2Fdemos%2Fsampling.demo.tsx",
        "workbenchPath": "/components/rc-scatter-chart/workbench/#/components/docs%2Fdemos%2Fsampling.demo.tsx",
        "density": "regular",
        "group": "读数与分组"
    },
    {
        "id": "docs/demos/selection.demo.tsx",
        "title": "选择包裹查看处理记录",
        "description": "读取包裹重量与分拣耗时，点击数据点或用键盘激活样本，在图下显示所选记录。",
        "learning": {
            "components": [
                "ScatterChart"
            ],
            "props": [
                "aria-label",
                "width",
                "height",
                "labels",
                "formatX",
                "formatY",
                "series",
                "onPointClick"
            ],
            "events": [
                "onPointClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport ScatterChart, { type ScatterChartPoint } from \"@crab-dev/rc-scatter-chart\";\n\nexport default function SelectionDemo() {\n    const [parcel, setParcel] = useState\u003cScatterChartPoint | null>(null);\n    return (\n        \u003cdiv>\n            \u003cScatterChart\n                aria-label=\"包裹重量与分拣耗时\"\n                width=\"auto\"\n                height={245}\n                labels={{ x: '重量', y: '分拣耗时' }}\n                formatX={value => `${value} kg`}\n                formatY={value => `${value} 秒`}\n                series={[{ name: '包裹', data: [\n                    { x: 0.6, y: 11, label: 'A01' }, { x: 1.4, y: 18, label: 'A02' },\n                    { x: 2.2, y: 42, label: 'A03' }, { x: 3.5, y: 26, label: 'A04' },\n                ] }]}\n                onPointClick={({ point }) => setParcel(point)}\n            />\n            \u003cp role=\"status\">\n                {parcel ? `${parcel.label} 重 ${parcel.x} kg，分拣耗时 ${parcel.y} 秒。` : '选择一个包裹查看分拣记录。'}\n            \u003c/p>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-scatter-chart/workbench/?__wake_demo=docs%2Fdemos%2Fselection.demo.tsx",
        "workbenchPath": "/components/rc-scatter-chart/workbench/#/components/docs%2Fdemos%2Fselection.demo.tsx",
        "density": "regular",
        "group": "查看样本"
    }
] as const satisfies readonly ComponentDemoRecord[];
