/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/light-dark.demo.tsx",
        "title": "当前主题的浅色与深色",
        "description": "同一设计提供浅色与深色配对，局部明暗边界中的表面、文字和强调色保持清晰。",
        "learning": {
            "components": [
                "ThemePanel"
            ],
            "props": [],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token, { defaultDesignSystem, designSystemRegistry, type DesignSystem } from \"@crab-dev/rc-token-semantic\";\nimport { useSyncExternalStore } from \"@crab-dev/aot-dom\";\n\nfunction subscribeDesign(notify: () => void) {\n    const observer = new MutationObserver(notify);\n    observer.observe(document.documentElement, { attributes: true, attributeFilter: [\"data-crab-design\"] });\n    return () => observer.disconnect();\n}\n\nfunction readDesign(): DesignSystem {\n    const value = document.documentElement.dataset.crabDesign;\n    return Object.keys(designSystemRegistry).find(design => design === value) as DesignSystem | undefined ?? defaultDesignSystem;\n}\n\nconst layoutClass = css`\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: ${token.space[\"component-gap\"]};\n\n    @media (max-width: 40rem) {\n        grid-template-columns: 1fr;\n    }\n`;\n\nconst panelClass = css`\n    display: grid;\n    gap: ${token.space[\"stack-gap\"]};\n    padding: ${token.space[\"card-padding\"]};\n    color: ${token.color.text.primary};\n    background-color: ${token.color.background.surface};\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.radius.lg};\n`;\n\nconst secondaryClass = css`\n    margin: 0;\n    color: ${token.color.text.secondary};\n`;\n\nconst accentClass = css`\n    width: fit-content;\n    padding: ${token.space[\"control-padding-y\"]} ${token.space[\"control-padding-x\"]};\n    color: ${token.color.text[\"on-brand\"]};\n    background-color: ${token.color.brand.primary};\n    border: 1px solid ${token.color.brand.primary};\n    border-radius: ${token.radius.md};\n\n    @media (forced-colors: active) {\n        /* This noninteractive label uses the user Canvas pair. A HighlightText\n           foreground on the UA Canvas text backplate can erase the label.\n           Keep the exception inside this example; do not restore brand colors. */\n        color: CanvasText;\n        background-color: Canvas;\n        border-color: CanvasText;\n    }\n`;\n\nfunction ThemePanel({ designSystem, mode }: { designSystem: DesignSystem; mode: \"light\" | \"dark\" }) {\n    return (\n        \u003csection className={panelClass} data-crab-design={designSystem} data-theme={mode} aria-label={`${designSystemRegistry[designSystem].label} ${mode} theme preview`}>\n            \u003cstrong>{designSystemRegistry[designSystem].label} · {mode === \"light\" ? \"Light\" : \"Dark\"}\u003c/strong>\n            \u003cp className={secondaryClass}>背景、文本、边框与操作色均来自 Layer 2。\u003c/p>\n            \u003cspan className={accentClass}>Brand color\u003c/span>\n        \u003c/section>\n    );\n}\n\nexport default function LightDarkDemo() {\n    const designSystem = useSyncExternalStore(subscribeDesign, readDesign);\n    return (\n        \u003cdiv className={layoutClass}>\n            \u003cThemePanel designSystem={designSystem} mode=\"light\" />\n            \u003cThemePanel designSystem={designSystem} mode=\"dark\" />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-theme/workbench/?__wake_demo=docs%2Fdemos%2Flight-dark.demo.tsx",
        "workbenchPath": "/components/rc-theme/workbench/#/components/docs%2Fdemos%2Flight-dark.demo.tsx",
        "density": "regular",
        "group": "切换明暗"
    }
] as const satisfies readonly ComponentDemoRecord[];
