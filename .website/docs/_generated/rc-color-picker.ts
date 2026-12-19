/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/colorPicker.demo.tsx",
        "title": "颜色选择器",
        "description": "拖动色板预览主题色，比较原色，确认后保存。",
        "learning": {
            "components": [
                "ColorPicker"
            ],
            "props": [
                "aria-label",
                "triggerMode",
                "value",
                "onValueChange",
                "allowReset",
                "presets",
                "defaultValue",
                "size",
                "allowAlpha",
                "defaultFormat",
                "disabled"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport ColorPicker, { type ColorPreset, type OKLCHValue } from \"@crab-dev/rc-color-picker\";\n\nconst rowStyle = css`\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n    > span:first-child {\n        width: 12rem;\n        font-size: ${token.typography.body.medium['font-size']};\n        color: ${token.color.text.secondary};\n    }\n`;\n\nconst sizesStyle = css`\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n`;\n\nconst presets: ColorPreset[] = [\n    {\n        label: '品牌色',\n        colors: [\n            { lightness: 0.62, chroma: 0.19, hue: 255, name: '海蓝', description: '主要操作' },\n            { lightness: 0.7, chroma: 0.16, hue: 145 },\n            { lightness: 0.68, chroma: 0.2, hue: 25 },\n        ],\n    },\n    {\n        label: '中性色',\n        colors: [\n            { lightness: 0.2, chroma: 0, hue: 0 },\n            { lightness: 0.5, chroma: 0, hue: 0 },\n            { lightness: 0.85, chroma: 0, hue: 0 },\n        ],\n    },\n];\n\nconst ColorPickerDemo = () => {\n    const [value, setValue] = useState\u003cOKLCHValue>({\n        lightness: 0.62,\n        chroma: 0.19,\n        hue: 255,\n        alpha: 1,\n    });\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: ${token.space['group-gap']};\n                margin-bottom: ${token.space['section-gap']};\n            `}\n        >\n            \u003cdiv className={rowStyle}>\n                \u003cspan>主题色\u003c/span>\n                \u003cColorPicker\n                    aria-label=\"主题色\"\n                    triggerMode=\"dropdown\"\n                    value={value}\n                    onValueChange={setValue}\n                    allowReset\n                    presets={presets}\n                />\n            \u003c/div>\n\n            \u003cdiv className={rowStyle}>\n                \u003cspan>不同尺寸\u003c/span>\n                \u003cdiv className={sizesStyle}>\n                    \u003cColorPicker\n                        aria-label=\"小号色块\"\n                        defaultValue={{ lightness: 0.7, chroma: 0.16, hue: 145 }}\n                        size=\"small\"\n                    />\n                    \u003cColorPicker aria-label=\"中号色块\" defaultValue={value} size=\"medium\" />\n                    \u003cColorPicker\n                        aria-label=\"大号色块\"\n                        defaultValue={{ lightness: 0.68, chroma: 0.2, hue: 25 }}\n                        size=\"large\"\n                    />\n                \u003c/div>\n            \u003c/div>\n\n            \u003cdiv className={rowStyle}>\n                \u003cspan>无透明度 + RGB 格式\u003c/span>\n                \u003cColorPicker\n                    defaultValue={{ lightness: 0.7, chroma: 0.1, hue: 200 }}\n                    aria-label=\"不透明背景色\"\n                    allowAlpha={false}\n                    triggerMode=\"text\"\n                    defaultFormat=\"rgb\"\n                />\n            \u003c/div>\n\n            \u003cdiv className={rowStyle}>\n                \u003cspan>禁用\u003c/span>\n                \u003cColorPicker aria-label=\"禁用的主题色\" value={value} disabled />\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default ColorPickerDemo;\n",
        "previewPath": "/components/rc-color-picker/workbench/?__wake_demo=docs%2Fdemos%2FcolorPicker.demo.tsx",
        "workbenchPath": "/components/rc-color-picker/workbench/#/components/docs%2Fdemos%2FcolorPicker.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/validation.demo.tsx",
        "title": "颜色草稿与校验",
        "description": "打开颜色面板，输入无效的颜色。改正或选择预设后，再应用到巡检标记。",
        "learning": {
            "components": [
                "ColorPicker",
                "Button"
            ],
            "props": [
                "aria-label",
                "value",
                "onPreviewChange",
                "onValueChange",
                "presets",
                "allowReset",
                "clearValue",
                "showEyeDropper",
                "appearance",
                "onClick"
            ],
            "events": [
                "onPreviewChange",
                "onValueChange",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport ColorPicker, { formatColor, type OKLCHValue } from \"@crab-dev/rc-color-picker\";\n\nconst scene = css`\n    display: grid;\n    gap: 0.75rem;\n    inline-size: min(100%, 20rem);\n`;\n\nconst initial: OKLCHValue = { lightness: 0.62, chroma: 0.19, hue: 255, alpha: 1 };\n\nconst presets = [{ lightness: 0.7, chroma: 0.16, hue: 145, alpha: 1 }];\n\nexport default function ColorValidation() {\n    const [value, setValue] = useState(initial);\n    const [preview, setPreview] = useState(initial);\n    return (\n        \u003csection className={scene} aria-label=\"巡检标记\">\n            \u003cColorPicker\n                aria-label=\"标记颜色\"\n                value={value}\n                onPreviewChange={setPreview}\n                onValueChange={(next) => {\n                    setValue(next);\n                    setPreview(next);\n                }}\n                presets={presets}\n                allowReset\n                clearValue={{ ...initial, alpha: 0 }}\n                showEyeDropper={false}\n            />\n            \u003coutput aria-label=\"预览颜色\">预览 {formatColor(preview, 'hex')}\u003c/output>\n            \u003coutput aria-label=\"已应用颜色\">已应用 {formatColor(value, 'hex')}\u003c/output>\n            \u003cButton\n                appearance=\"text\"\n                onClick={() => {\n                    setValue(initial);\n                    setPreview(initial);\n                }}\n            >\n                恢复标记颜色\n            \u003c/Button>\n        \u003c/section>\n    );\n}\n",
        "previewPath": "/components/rc-color-picker/workbench/?__wake_demo=docs%2Fdemos%2Fvalidation.demo.tsx",
        "workbenchPath": "/components/rc-color-picker/workbench/#/components/docs%2Fdemos%2Fvalidation.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/colorPickerPanel.demo.tsx",
        "title": "颜色面板",
        "description": "在二维色板上选择颜色，使用滑块或文本输入微调，点击原色恢复。",
        "learning": {
            "components": [
                "ColorPickerPanel"
            ],
            "props": [
                "value",
                "onValueChange",
                "presets"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport { ColorPickerPanel, type OKLCHValue } from \"@crab-dev/rc-color-picker\";\n\nconst presets: OKLCHValue[] = [\n    { lightness: 0.5, chroma: 0.2, hue: 0 },\n    { lightness: 0.7, chroma: 0.18, hue: 145 },\n    { lightness: 0.62, chroma: 0.19, hue: 255 },\n    { lightness: 0.8, chroma: 0.15, hue: 90 },\n];\n\nconst ColorPickerPanelDemo = () => {\n    const [value, setValue] = useState\u003cOKLCHValue>({\n        lightness: 0.6,\n        chroma: 0.12,\n        hue: 200,\n        alpha: 0.8,\n    });\n\n    return (\n        \u003cdiv\n            className={css`\n                width: min(100%, 320px);\n                margin-bottom: 2rem;\n            `}\n        >\n            \u003cColorPickerPanel value={value} onValueChange={setValue} presets={presets} />\n        \u003c/div>\n    );\n};\n\nexport default ColorPickerPanelDemo;\n",
        "previewPath": "/components/rc-color-picker/workbench/?__wake_demo=docs%2Fdemos%2FcolorPickerPanel.demo.tsx",
        "workbenchPath": "/components/rc-color-picker/workbench/#/components/docs%2Fdemos%2FcolorPickerPanel.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    }
] as const satisfies readonly ComponentDemoRecord[];
