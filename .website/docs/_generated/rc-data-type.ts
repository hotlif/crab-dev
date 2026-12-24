/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "读取注册项",
        "description": "在子组件中按类型名称查找已注册的编辑器。",
        "learning": {
            "components": [
                "DataType"
            ],
            "props": [
                "types"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import DataType, { useDataTypes } from \"@crab-dev/rc-data-type\";\n\nfunction TextEditor() {\n    return \u003cspan>文本编辑器\u003c/span>;\n}\n\nfunction Field({ name, label }: { name: string; label: string }) {\n    const types = useDataTypes();\n    return \u003coutput>{types.get(name)?.editor === TextEditor ? '已注册' : '未注册'}{label}\u003c/output>;\n}\n\nexport default function Example() {\n    return \u003cDataType types={[{ name: 'text', editor: TextEditor }]}>\n        \u003cp>\u003cField name=\"text\" label=\"文本编辑器\" />\u003c/p>\n        \u003cp>\u003cField name=\"date\" label=\"日期编辑器\" />\u003c/p>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-data-type/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-data-type/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
