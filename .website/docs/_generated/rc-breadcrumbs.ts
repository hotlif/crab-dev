/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "通过 items 快速配置基础面包屑",
        "learning": {
            "components": [
                "Breadcrumbs"
            ],
            "props": [
                "items"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Breadcrumbs from \"@crab-dev/rc-breadcrumbs\";\n\nconst BasicDemo = () => {\n    return (\n        \u003cBreadcrumbs\n            items={[\n                { title: '首页', href: '/' },\n                { title: '组件', href: '/components' },\n                { title: '面包屑' },\n            ]}\n        />\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-breadcrumbs/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-breadcrumbs/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": "使用示例"
    },
    {
        "id": "docs/demos/action.demo.tsx",
        "title": "按钮式路径操作",
        "description": "不提供 href 时，上级路径使用原生按钮语义，支持键盘激活。",
        "learning": {
            "components": [
                "Breadcrumbs"
            ],
            "props": [
                "items"
            ],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Breadcrumbs from \"@crab-dev/rc-breadcrumbs\";\n\nexport default function ActionDemo() {\n    const [count, setCount] = useState(0);\n    return (\n        \u003cdiv>\n            \u003cBreadcrumbs items={[\n                { title: '返回项目', onClick: () => setCount(count + 1) },\n                { title: '不可用路径', disabled: true, onClick: () => setCount(count + 1) },\n                { title: '当前页面' },\n            ]} />\n            \u003cp role=\"status\">返回次数：{count}\u003c/p>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-breadcrumbs/workbench/?__wake_demo=docs%2Fdemos%2Faction.demo.tsx",
        "workbenchPath": "/components/rc-breadcrumbs/workbench/#/components/docs%2Fdemos%2Faction.demo.tsx",
        "density": "regular",
        "group": "使用示例"
    },
    {
        "id": "docs/demos/custom-separator.demo.tsx",
        "title": "自定义分隔符",
        "description": "通过 separator 属性替换默认斜杠分隔",
        "learning": {
            "components": [
                "Breadcrumbs"
            ],
            "props": [
                "separator",
                "items"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Breadcrumbs from \"@crab-dev/rc-breadcrumbs\";\n\nconst CustomSeparatorDemo = () => {\n    return (\n        \u003cBreadcrumbs\n            separator=\"→\"\n            items={[\n                { title: '组件', href: '/learn/components' },\n                { title: '导航', href: '/components/rc-menu' },\n                { title: 'Breadcrumbs' },\n            ]}\n        />\n    );\n};\n\nexport default CustomSeparatorDemo;\n",
        "previewPath": "/components/rc-breadcrumbs/workbench/?__wake_demo=docs%2Fdemos%2Fcustom-separator.demo.tsx",
        "workbenchPath": "/components/rc-breadcrumbs/workbench/#/components/docs%2Fdemos%2Fcustom-separator.demo.tsx",
        "density": "regular",
        "group": "使用示例"
    },
    {
        "id": "docs/demos/max-count.demo.tsx",
        "title": "路径折叠",
        "description": "使用 maxCount 折叠中间层级，保持界面简洁",
        "learning": {
            "components": [
                "Breadcrumbs"
            ],
            "props": [
                "maxCount",
                "items"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Breadcrumbs from \"@crab-dev/rc-breadcrumbs\";\n\nconst MaxCountDemo = () => {\n    return (\n        \u003cBreadcrumbs\n            maxCount={4}\n            items={[\n                { title: 'Home', href: '/' },\n                { title: 'Design', href: '/design' },\n                { title: 'Navigation', href: '/navigation' },\n                { title: 'Breadcrumbs', href: '/breadcrumbs' },\n                { title: 'Examples', href: '/examples' },\n                { title: 'Current Page' },\n            ]}\n        />\n    );\n};\n\nexport default MaxCountDemo;\n",
        "previewPath": "/components/rc-breadcrumbs/workbench/?__wake_demo=docs%2Fdemos%2Fmax-count.demo.tsx",
        "workbenchPath": "/components/rc-breadcrumbs/workbench/#/components/docs%2Fdemos%2Fmax-count.demo.tsx",
        "density": "regular",
        "group": "使用示例"
    },
    {
        "id": "docs/demos/collapsed-path.demo.tsx",
        "title": "展开折叠路径",
        "description": "在只保留两个位置时，通过省略项访问其他层级。用键盘试试展开、选择和返回。",
        "learning": {
            "components": [
                "Breadcrumbs"
            ],
            "props": [
                "aria-label",
                "separator",
                "ellipsis",
                "maxCount",
                "expandCollapsed",
                "items"
            ],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Breadcrumbs, { type BreadcrumbsItem } from \"@crab-dev/rc-breadcrumbs\";\n\nconst paths = ['工程目录', '北区泵站', '进水系统', '长路径连续设备记录分组P104监测与交接', '巡检记录'];\n\nexport default function CollapsedPathDemo() {\n    const [selected, setSelected] = useState(paths.at(-1));\n    const items: BreadcrumbsItem[] = paths.map((title, index) => ({\n        title,\n        disabled: index === 2,\n        ...(index === 0 ? { href: '#project' } : {}),\n        onClick: event => {\n            if (index === 0) event.preventDefault();\n            setSelected(title);\n        },\n    }));\n    return \u003c>\n        \u003cBreadcrumbs aria-label=\"巡检路径\" separator=\"/\" ellipsis=\"…\" maxCount={2} expandCollapsed items={items} />\n        \u003cp role=\"status\">已访问 {selected}\u003c/p>\n        \u003cbutton type=\"button\" onClick={() => setSelected(paths.at(-1))}>重置访问记录\u003c/button>\n    \u003c/>;\n}\n",
        "previewPath": "/components/rc-breadcrumbs/workbench/?__wake_demo=docs%2Fdemos%2Fcollapsed-path.demo.tsx",
        "workbenchPath": "/components/rc-breadcrumbs/workbench/#/components/docs%2Fdemos%2Fcollapsed-path.demo.tsx",
        "density": "regular",
        "group": "使用示例"
    }
] as const satisfies readonly ComponentDemoRecord[];
