/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/base.demo.tsx",
        "title": "滑块基础用法",
        "description": "将受控滑块与原生数字输入同步，演示 onValueChange 与原生 onChange 事件的适配。",
        "learning": {
            "components": [
                "Slider"
            ],
            "props": [
                "aria-labelledby",
                "min",
                "max",
                "step",
                "value",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useId, useState } from \"@crab-dev/aot-dom\";\nimport Slider from \"@crab-dev/rc-slider\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst rootStyle = css`\n    display: flex;\n    flex-direction: column;\n    align-items: stretch;\n    inline-size: calc(${token.size['136']} + ${token.size['136']});\n    max-inline-size: 100%;\n    gap: ${token.space['stack-gap']};\n`;\n\nconst nativeFieldStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: ${token.space['inline-gap']};\n    margin-block-start: ${token.space['component-gap']};\n`;\n\nconst nativeEditorStyle = css`\n    box-sizing: border-box;\n    inline-size: 100%;\n    min-inline-size: 0;\n    min-block-size: ${token.size['32']};\n    padding: ${token.space['control-padding-y']} ${token.space['control-padding-x']};\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.control};\n    color: ${token.color.text.primary};\n    background: ${token.color.surface.content};\n    font: inherit;\n    &:focus-visible { outline: 2px solid ${token.color.focus.ring}; outline-offset: 2px; }\n    @media (pointer: coarse) { min-block-size: ${token.size['touch-target']}; }\n`;\n\nconst BaseDemo = () => {\n    const [value, setValue] = useState(20);\n    const sliderLabelId = useId();\n    const numberId = useId();\n    return (\n        \u003cdiv className={rootStyle}>\n            \u003cspan id={sliderLabelId}>滑块角度\u003c/span>\n            \u003cSlider\n                aria-labelledby={sliderLabelId}\n                min={0}\n                max={360}\n                step={1}\n                value={value}\n                onValueChange={setValue}\n            />\n\n            \u003cdiv className={nativeFieldStyle}>\n                \u003clabel htmlFor={numberId}>角度数值\u003c/label>\n                \u003cinput\n                    className={nativeEditorStyle}\n                    id={numberId}\n                    type=\"number\"\n                    min={0}\n                    max={360}\n                    step={1}\n                    value={value}\n                    onInput={event => {\n                        const next = event.currentTarget.valueAsNumber;\n                        if (Number.isFinite(next)) setValue(Math.min(360, Math.max(0, next)));\n                    }}\n                />\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default BaseDemo;\n",
        "previewPath": "/components/rc-slider/workbench/?__wake_demo=docs%2Fdemos%2Fbase.demo.tsx",
        "workbenchPath": "/components/rc-slider/workbench/#/components/docs%2Fdemos%2Fbase.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/designs.demo.tsx",
        "title": "当前主题的交互状态",
        "description": "观察当前主题下的选中、禁用和焦点反馈；示例继承文档配置，可直接操作。",
        "learning": {
            "components": [
                "ConfigProvider",
                "Slider"
            ],
            "props": [
                "designSystem",
                "value",
                "onValueChange",
                "aria-labelledby",
                "aria-valuetext",
                "disabled",
                "dir",
                "aria-invalid",
                "aria-describedby"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useId, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport Slider from \"@crab-dev/rc-slider\";\n\nconst panel = css`\n    display: grid;\n    gap: ${token.space['component-gap']};\n    padding: ${token.space['section-gap']};\n    color: ${token.color.text.primary};\n    background: ${token.color.surface.content};\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.radius.md};\n`;\n\nconst stack = css`\n    display: grid;\n    gap: ${token.space['stack-gap']};\n    width: min(calc(${token.size['64']} * 5), calc(100vw - 2 * ${token.space['section-gap']}));\n    max-width: 100%;\n    min-width: 0;\n`;\n\nconst row = css`display: grid; gap: ${token.space['stack-gap']}; min-width: 0;`;\n\nexport default function DesignsDemo() {\n    const { designSystem: design } = useConfig();\n    const [value, setValue] = useState(40);\n    const errorId = useId();\n    return \u003cdiv className={stack}>\n        \u003cConfigProvider designSystem={design}>\n            \u003csection className={panel} aria-label={`${design} 滑块`}>\n                \u003cstrong>{designSystemRegistry[design].label} · {value}%\u003c/strong>\n                \u003cdiv className={row}>\n                    \u003cspan id={`${errorId}-${design}-brightness`}>亮度\u003c/span>\n                    \u003cSlider value={value} onValueChange={setValue} aria-labelledby={`${errorId}-${design}-brightness`} aria-valuetext={`${value}%`} />\n                \u003c/div>\n                \u003cdiv className={row}>\n                    \u003cspan id={`${errorId}-${design}-disabled`}>不可用亮度\u003c/span>\n                    \u003cSlider value={65} disabled aria-labelledby={`${errorId}-${design}-disabled`} />\n                \u003c/div>\n                \u003cdiv className={row}>\n                    \u003cspan id={`${errorId}-${design}-rtl`}>从右到左的亮度\u003c/span>\n                    \u003cSlider value={value} onValueChange={setValue} dir=\"rtl\" aria-labelledby={`${errorId}-${design}-rtl`} />\n                \u003c/div>\n                \u003cdiv className={row}>\n                    \u003cspan id={`${errorId}-${design}-sync`}>同步亮度\u003c/span>\n                    \u003cSlider value={value} onValueChange={setValue} aria-labelledby={`${errorId}-${design}-sync`} aria-invalid=\"true\" aria-describedby={`${errorId}-${design}`} />\n                \u003c/div>\n                \u003csmall id={`${errorId}-${design}`}>设备未连接，当前值尚未同步。\u003c/small>\n            \u003c/section>\n        \u003c/ConfigProvider>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-slider/workbench/?__wake_demo=docs%2Fdemos%2Fdesigns.demo.tsx",
        "workbenchPath": "/components/rc-slider/workbench/#/components/docs%2Fdemos%2Fdesigns.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/expressive.demo.tsx",
        "title": "五档尺寸",
        "description": "比较当前主题的五档滑块尺寸，操作手柄并使用键盘微调当前值。",
        "learning": {
            "components": [
                "Slider"
            ],
            "props": [
                "size",
                "value",
                "onValueChange",
                "aria-label"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Slider from \"@crab-dev/rc-slider\";\n\nconst stack = css`\n    display: grid;\n    gap: ${token.space['section-gap']};\n    width: min(calc(${token.size['64']} * 5), calc(100vw - 2 * ${token.space['section-gap']}));\n    max-width: 100%;\n`;\n\nexport default function Example() {\n    const [value, setValue] = useState(40);\n    return \u003cdiv className={stack}>{(['xs','s','m','l','xl'] as const).map(size => \u003cdiv key={size}>\n        \u003cspan>{size.toUpperCase()} · {value}\u003c/span>\n        \u003cSlider size={size} value={value} onValueChange={setValue} aria-label={`${size} 滑块`} />\n    \u003c/div>)}\u003c/div>;\n}\n",
        "previewPath": "/components/rc-slider/workbench/?__wake_demo=docs%2Fdemos%2Fexpressive.demo.tsx",
        "workbenchPath": "/components/rc-slider/workbench/#/components/docs%2Fdemos%2Fexpressive.demo.tsx",
        "density": "compact",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
