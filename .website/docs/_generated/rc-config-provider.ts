/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/nested.demo.tsx",
        "title": "嵌套配置与明暗边界",
        "description": "内层分别覆盖明暗与尺寸，设计、语言和其他未指定配置继续继承父级。",
        "learning": {
            "components": [
                "ConfigProvider"
            ],
            "props": [
                "colorMode",
                "locale",
                "size",
                "density"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { bind } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\n\nconst panelStyle = css`\n    padding: ${token.space['card-padding']};\n    color: ${token.color.text.primary};\n    background: ${token.color.background.surface};\n    border-radius: ${token.radius.md};\n`;\n\nfunction Summary() {\n    const config = useConfig();\n    return \u003cp className={panelStyle} data-resolved-config={bind(() => JSON.stringify(config))}>{() => [config.designSystem, config.colorMode, config.locale, config.size, config.density].join(' / ')}\u003c/p>;\n}\n\nexport default function NestedDemo() {\n    return (\n        \u003cConfigProvider colorMode=\"dark\" locale=\"en-US\" size=\"large\" density=\"compact\">\n            \u003cSummary />\n            \u003cConfigProvider colorMode=\"light\">\u003cSummary />\u003c/ConfigProvider>\n            \u003cConfigProvider size=\"small\">\u003cSummary />\u003c/ConfigProvider>\n            \u003cSummary />\n        \u003c/ConfigProvider>\n    );\n}\n",
        "previewPath": "/components/rc-config-provider/workbench/?__wake_demo=docs%2Fdemos%2Fnested.demo.tsx",
        "workbenchPath": "/components/rc-config-provider/workbench/#/components/docs%2Fdemos%2Fnested.demo.tsx",
        "density": "regular",
        "group": "配置边界"
    },
    {
        "id": "docs/demos/config-documents.demo.tsx",
        "title": "iframe 与 Shadow DOM 配置边界",
        "description": "向目标文档安装真实样式，Portal 延续最近配置；跨文档输入共享草稿。",
        "learning": {
            "components": [
                "ConfigBoundary",
                "ConfigProvider"
            ],
            "props": [
                "role",
                "aria-label",
                "designSystem",
                "colorMode",
                "size",
                "brandColor",
                "locale",
                "direction",
                "nonce"
            ],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { bind, createPortal, useEffect, useRef, useCell } from \"@crab-dev/aot-dom\";\nimport { css, cx } from \"@crab-dev/css\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport ConfigProvider, { ConfigBoundary, useConfig } from \"@crab-dev/rc-config-provider\";\n\nconst frame = css`display: grid; gap: ${token.space['component-gap']}; padding: ${token.space['card-padding']}; color: ${token.color.text.primary}; background: ${token.color.background.surface}; overflow-wrap: anywhere; min-inline-size: 0;`;\n\nconst viewportFrame = css`min-block-size: 100vh; box-sizing: border-box; align-content: start;`;\n\nconst editor = css`box-sizing: border-box; inline-size: 100%; min-inline-size: 0; padding: ${token.space['control-padding-y']} ${token.space['control-padding-x']}; color: ${token.color.text.primary}; background: ${token.color.background.surface}; border: 1px solid ${token.color.border.default}; border-radius: ${token.shape.control}; font: inherit; &:focus-visible { outline: 2px solid ${token.color.focus.ring}; outline-offset: 2px; }`;\n\nconst embedded = css`box-sizing: border-box; inline-size: 100%; block-size: 320px; border: 1px solid ${token.color.border.default}; min-inline-size: 0;`;\n\nfunction installStyles(source: Document, target: Document | ShadowRoot): () => void {\n    const container = target.nodeType === 9 ? (target as Document).head : target;\n    const copies = [...source.head.querySelectorAll('link[rel=\"stylesheet\"], style')].map(sheet => {\n        const copy = sheet.cloneNode(true) as HTMLElement;\n        if (sheet.tagName === 'LINK') (copy as HTMLLinkElement).href = (sheet as HTMLLinkElement).href;\n        container.append(copy);\n        return copy;\n    });\n    return () => { for (const copy of copies) copy.remove(); };\n}\n\nfunction BoundaryContent(props: { name: string; draft: string; onChange: (value: string) => void; fillViewport?: boolean }) {\n    const config = useConfig();\n    const { name, onChange, fillViewport } = props;\n    return \u003cConfigBoundary role=\"region\" aria-label={name} className={cx(frame, fillViewport && viewportFrame)}>\n        \u003cstrong>{name}\u003c/strong>\n        \u003coutput data-resolved-config>{() => JSON.stringify(config)}\u003c/output>\n        \u003clabel>跨文档草稿\u003cinput className={editor} value={bind(() => props.draft)} onInput={event => onChange(event.currentTarget.value)} />\u003c/label>\n    \u003c/ConfigBoundary>;\n}\n\nexport default function ConfigDocumentsDemo() {\n    const config = useConfig();\n    const shadowHost = useRef\u003cHTMLDivElement>(null);\n    const [shadow, setShadow] = useCell\u003cHTMLElement | null>(null);\n    const [documentTarget, setDocumentTarget] = useCell\u003cHTMLElement | null>(null);\n    const [draft, setDraft] = useCell('保留跨文档草稿 · Retained across documents');\n    useEffect(() => {\n        const host = shadowHost.current;\n        if (!host) return;\n        const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' });\n        const removeStyles = installStyles(host.ownerDocument, root);\n        const target = host.ownerDocument.createElement('div');\n        root.append(target); setShadow(target);\n        return () => { target.remove(); removeStyles(); };\n    }, []);\n    const nextDesign = () => Object.keys(designSystemRegistry).find(value => value !== config.designSystem) as typeof config.designSystem;\n    return \u003csection className={frame} role=\"region\" aria-label=\"ConfigProvider document boundaries\">\n        \u003clabel>业务草稿\u003cinput className={editor} value={bind(draft)} onInput={event => setDraft(event.currentTarget.value)} />\u003c/label>\n        \u003cConfigProvider designSystem={bind(nextDesign)} colorMode={bind(() => config.colorMode === 'light' ? 'dark' : 'light')} size=\"small\" brandColor=\"#0e7490\" locale=\"en-US\" direction=\"rtl\" nonce=\"documents-boundary\">\n            \u003ciframe title=\"ConfigProvider iframe\" className={embedded} srcDoc=\"\u003c!doctype html>\u003chtml>\u003chead>\u003cmeta charset='utf-8'>\u003c/head>\u003cbody>\u003c/body>\u003c/html>\" onLoad={event => {\n                const target = event.currentTarget.contentDocument;\n                if (!target || target.body.dataset.initialized) return;\n                target.body.dataset.initialized = 'true';\n                installStyles(event.currentTarget.ownerDocument, target);\n                setDocumentTarget(target.body);\n            }} />\n            \u003cdiv ref={shadowHost} data-document-boundary=\"shadow\" />\n            {bind(() => documentTarget() && createPortal(\u003cBoundaryContent name=\"iframe boundary\" draft={bind(draft)} onChange={setDraft} fillViewport />, documentTarget()!), () => [documentTarget()])}\n            {bind(() => shadow() && createPortal(\u003cBoundaryContent name=\"Shadow boundary\" draft={bind(draft)} onChange={setDraft} />, shadow()!), () => [shadow()])}\n        \u003c/ConfigProvider>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-config-provider/workbench/?__wake_demo=docs%2Fdemos%2Fconfig-documents.demo.tsx",
        "workbenchPath": "/components/rc-config-provider/workbench/#/components/docs%2Fdemos%2Fconfig-documents.demo.tsx",
        "density": "regular",
        "group": "配置边界"
    }
] as const satisfies readonly ComponentDemoRecord[];
