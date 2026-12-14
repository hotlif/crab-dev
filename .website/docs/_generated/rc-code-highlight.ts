/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/counter.demo.tsx",
        "title": "计数器源码",
        "description": "阅读状态的初始值和点击事件，切换明暗模式比较配色。",
        "learning": {
            "components": [
                "CodeHighlight"
            ],
            "props": [
                "code",
                "aria-label"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import CodeHighlight from \"@crab-dev/rc-code-highlight\";\n\nconst source = [\n    \"import { useState } from '@crab-dev/aot-dom';\",\n    '',\n    'export function Counter() {',\n    '    const [count, setCount] = useState\u003cnumber>(0);',\n    '    return (',\n    '        \u003cbutton onClick={() => setCount(count + 1)}>',\n    '            已点击 {count} 次',\n    '        \u003c/button>',\n    '    );',\n    '}',\n].join('\\n');\n\nexport default function CounterDemo() {\n    return \u003cCodeHighlight code={source} aria-label=\"计数器源码\" />;\n}\n",
        "previewPath": "/components/rc-code-highlight/workbench/?__wake_demo=docs%2Fdemos%2Fcounter.demo.tsx",
        "workbenchPath": "/components/rc-code-highlight/workbench/#/components/docs%2Fdemos%2Fcounter.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
