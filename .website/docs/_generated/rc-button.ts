/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础配置",
        "description": "在属性控件中组合文字、外观、尺寸与常用状态",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "isSelected"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst containerStyle = css`width: 100%; max-width: calc(${token.size[40]} * 9);`;\n\ninterface BasicDemoProps {\n    /** 按钮内显示的操作名称。 */\n    children: string;\n    /** 按钮的视觉层级与操作语义。 */\n    appearance?: 'elevated' | 'primary' | 'tonal' | 'outlined' | 'text';\n    /** 危险操作语义。 */\n    danger?: boolean;\n    /** 按钮尺寸。 */\n    size?: 'xs' | 's' | 'm' | 'l' | 'xl';\n    /** 按钮形状，省略时跟随统一设计风格。 */\n    shape?: 'round' | 'square';\n    /** 是否显示加载状态。 */\n    loading?: boolean;\n    /** 是否禁用当前操作。 */\n    disabled?: boolean;\n    /** 是否显示为选中状态。 */\n    isSelected?: boolean;\n    /** 启用可切换按钮，Text 外观不支持。 */\n    toggle?: boolean;\n    /** 是否撑满预览容器。 */\n    shouldFitContainer?: boolean;\n}\n\nexport default function BasicDemo({ children, toggle, isSelected, ...props }: BasicDemoProps) {\n    return (\n        \u003cdiv className={containerStyle}>\n            \u003cButton {...props} isSelected={toggle && props.appearance !== 'text' ? isSelected : undefined}>{children}\u003c/Button>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/appearance.demo.tsx",
        "title": "五种按钮外观",
        "description": "比较主操作、辅助操作和低强调入口。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button from \"@crab-dev/rc-button\";\n\nconst containerStyle = css`display: grid; gap: ${token.space['section-gap']}; min-width: 0; text-align: center;`;\n\nconst noteStyle = css`margin: 0; color: ${token.color.text.secondary}; font-size: ${token.typography.body.medium['font-size']}; line-height: ${token.typography.body.medium['line-height']};`;\n\nconst actionsStyle = css`display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: ${token.space['section-gap']};`;\n\nexport default function Example() {\n    const [message, setMessage] = useState('点击按钮，了解各操作适用的场景。');\n    return (\n        \u003csection className={containerStyle} aria-label=\"按钮操作层级\">\n            \u003cdiv className={actionsStyle}>\n                \u003cButton appearance=\"primary\" onClick={() => setMessage('主按钮 primary，用于提交当前表单，保持一个清晰的行动目标。')}>保存更改\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => setMessage('描边按钮 outlined，适合与保存相邻的取消操作。')}>取消\u003c/Button>\n                \u003cButton appearance=\"tonal\" onClick={() => setMessage('浅色按钮 tonal，适合预览等可选操作。')}>预览\u003c/Button>\n                \u003cButton appearance=\"elevated\" onClick={() => setMessage('悬浮按钮 elevated，适合叠放在图片或画布上。')}>打开画布\u003c/Button>\n                \u003cButton appearance=\"text\" onClick={() => setMessage('文字按钮 text，提供帮助或展开补充信息。')}>查看说明\u003c/Button>\n            \u003c/div>\n            \u003coutput className={noteStyle} aria-live=\"polite\">{message}\u003c/output>\n        \u003c/section>\n    );\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fappearance.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fappearance.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/circle.demo.tsx",
        "title": "圆形按钮",
        "description": "`shape=\\\"circle\\\"` 搭配纯图标（无 children）适用于工具栏操作图标",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "appearance",
                "shape",
                "aria-label",
                "icon",
                "size",
                "isSelected",
                "danger",
                "disabled"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\n\nfunction icon(d: string) {\n    return function DemoIcon() {\n        return \u003csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n            fill=\"none\" stroke=\"currentColor\" strokeWidth={2} strokeLinecap=\"round\" strokeLinejoin=\"round\" aria-hidden=\"true\">\n            \u003cpath d={d} />\n        \u003c/svg>;\n    };\n}\n\nconst Plus = icon('M12 4v16M4 12h16');\n\nconst Pencil = icon('M4 16 16 4l4 4L8 20H4zM13 7l4 4');\n\nconst Trash2 = icon('M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7');\n\nconst Search = icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6');\n\nconst Settings = icon('M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0zM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z');\n\nconst CircleDemo = ({ isSelected }: { isSelected?: boolean }) => {\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: 1.5rem;\n            `}\n        >\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    align-items: center;\n                    gap: 0.75rem;\n                `}\n            >\n                \u003cButton appearance=\"primary\" shape=\"circle\" aria-label=\"新增\" icon={\u003cPlus />} size=\"m\" isSelected={isSelected} />\n                \u003cButton appearance=\"primary\" shape=\"circle\" aria-label=\"新增\" icon={\u003cPlus />} isSelected={isSelected} />\n                \u003cButton appearance=\"primary\" shape=\"circle\" aria-label=\"新增\" icon={\u003cPlus />} size=\"xs\" isSelected={isSelected} />\n            \u003c/div>\n\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    align-items: center;\n                    gap: 0.75rem;\n                `}\n            >\n                \u003cButton shape=\"circle\" aria-label=\"搜索\" icon={\u003cSearch />} />\n                \u003cButton shape=\"circle\" aria-label=\"编辑\" icon={\u003cPencil />} />\n                \u003cButton shape=\"circle\" aria-label=\"设置\" icon={\u003cSettings />} />\n                \u003cButton appearance=\"primary\" danger shape=\"circle\" aria-label=\"删除\" icon={\u003cTrash2 />} />\n                \u003cButton shape=\"circle\" aria-label=\"删除\" icon={\u003cTrash2 />} disabled />\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default CircleDemo;\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fcircle.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fcircle.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/danger.demo.tsx",
        "title": "危险操作",
        "description": "用 danger 定制错误色角色，保留五种按钮各自的视觉层级。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "appearance",
                "danger",
                "disabled",
                "loading"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst rowStyle = css`display: flex; align-items: center; gap: ${token.space['component-gap']}; flex-wrap: wrap;`;\n\nexport default function DangerDemo() {\n    return \u003cdiv className={rowStyle}>\n        \u003cButton appearance=\"primary\" danger>删除项目\u003c/Button>\n        \u003cButton appearance=\"tonal\" danger>移至回收站\u003c/Button>\n        \u003cButton appearance=\"elevated\" danger>移除附件\u003c/Button>\n        \u003cButton danger>移除成员\u003c/Button>\n        \u003cButton appearance=\"text\" danger>清空筛选\u003c/Button>\n        \u003cButton appearance=\"primary\" danger disabled>不可删除\u003c/Button>\n        \u003cButton appearance=\"primary\" danger loading>正在删除\u003c/Button>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fdanger.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fdanger.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/icon.demo.tsx",
        "title": "图标按钮",
        "description": "通过 icon 设置按钮图标，使用切换按钮对照正常与加载状态。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "isSelected",
                "onClick",
                "loading",
                "icon",
                "appearance"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\n\nfunction icon(d: string) {\n    return function DemoIcon() {\n        return \u003csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n            fill=\"none\" stroke=\"currentColor\" strokeWidth={2} strokeLinecap=\"round\" strokeLinejoin=\"round\" aria-hidden=\"true\">\n            \u003cpath d={d} />\n        \u003c/svg>;\n    };\n}\n\nconst Lollipop = icon('M21 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM3 21l6-6m5-5c-3-3 4-5 4 0s-8 6-9 0');\n\nconst IconDemo = () => {\n    const [isLoading, setIsLoading] = useState(false);\n    return (\n        \u003cdiv>\n            \u003cdiv\n                className={css`\n                    margin-bottom: ${token.space[\"section-gap\"]};\n                `}\n            >\n                \u003cButton isSelected={isLoading} onClick={() => setIsLoading(loading => !loading)}>显示加载状态\u003c/Button>\n            \u003c/div>\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    flex-wrap: wrap;\n                    align-items: center;\n                    gap: ${token.space[\"section-gap\"]};\n                    margin-bottom: calc(${token.space[\"section-gap\"]} * 2);\n                `}\n            >\n                \n                \u003cButton\n                    loading={isLoading}\n                    icon={\u003cLollipop />}\n                    appearance=\"primary\"\n                >\n                    primary\n                \u003c/Button>\n                \u003cButton\n                    loading={isLoading}\n                    icon={\u003cLollipop />}\n                    appearance=\"outlined\"\n                >\n                    Outlined\n                \u003c/Button>\n                \u003cButton\n                    loading={isLoading}\n                    icon={\u003cLollipop />}\n                    appearance=\"text\"\n                >\n                    text\n                \u003c/Button>\n            \u003c/div>\n        \u003c/div>\n    )\n}\n\nexport default IconDemo;\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Ficon.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Ficon.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/icon-after.demo.tsx",
        "title": "图标位置",
        "description": "M3 推荐单个前置图标；iconAfter 保留为 Material Web 支持的后置图标扩展。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "icon",
                "iconAfter",
                "appearance"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\n\nfunction icon(d: string) {\n    return function DemoIcon() {\n        return \u003csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n            fill=\"none\" stroke=\"currentColor\" strokeWidth={2} strokeLinecap=\"round\" strokeLinejoin=\"round\" aria-hidden=\"true\">\n            \u003cpath d={d} />\n        \u003c/svg>;\n    };\n}\n\nconst ArrowRight = icon('M4 12h16m-7-7 7 7-7 7');\n\nconst ChevronDown = icon('M5 9l7 7 7-7');\n\nconst Download = icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4');\n\nconst Search = icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6');\n\nconst IconAfterDemo = () => {\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                align-items: center;\n                gap: 1rem;\n                flex-wrap: wrap;\n            `}\n        >\n            \u003cButton icon={\u003cSearch />}>搜索\u003c/Button>\n            \u003cButton iconAfter={\u003cArrowRight />}>下一步\u003c/Button>\n            \u003cButton iconAfter={\u003cChevronDown />}>更多选项\u003c/Button>\n            \u003cButton appearance=\"primary\" iconAfter={\u003cDownload />}>下载\u003c/Button>\n        \u003c/div>\n    );\n};\n\nexport default IconAfterDemo;\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Ficon-after.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Ficon-after.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/link-button.demo.tsx",
        "title": "链接按钮",
        "description": "传入 `href` 时渲染为 `\u003ca>` 元素，保留所有 Button 样式与交互",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "appearance",
                "href",
                "target",
                "rel",
                "iconAfter",
                "disabled"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\n\nfunction icon(d: string) {\n    return function DemoIcon() {\n        return \u003csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n            fill=\"none\" stroke=\"currentColor\" strokeWidth={2} strokeLinecap=\"round\" strokeLinejoin=\"round\" aria-hidden=\"true\">\n            \u003cpath d={d} />\n        \u003c/svg>;\n    };\n}\n\nconst ExternalLink = icon('M13 4h7v7M20 4 10 14m-1-9H4v15h15v-5');\n\nconst LinkButtonDemo = () => {\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                align-items: center;\n                gap: 1rem;\n                flex-wrap: wrap;\n            `}\n        >\n            \u003cButton appearance=\"primary\" href=\"https://example.com\" target=\"_blank\" rel=\"noopener noreferrer\">\n                主要链接\n            \u003c/Button>\n            \u003cButton appearance=\"outlined\" href=\"https://example.com\" target=\"_blank\" rel=\"noopener noreferrer\">\n                次级链接\n            \u003c/Button>\n            \u003cButton\n                appearance=\"text\"\n                href=\"https://example.com\"\n                target=\"_blank\"\n                rel=\"noopener noreferrer\"\n                iconAfter={\u003cExternalLink />}\n            >\n                外部链接\n            \u003c/Button>\n            \u003cButton\n                appearance=\"outlined\"\n                href=\"https://example.com\"\n                disabled\n            >\n                禁用链接\n            \u003c/Button>\n        \u003c/div>\n    );\n};\n\nexport default LinkButtonDemo;\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Flink-button.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Flink-button.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "按钮尺寸",
        "description": "五档尺寸与五种外观共 25 种组合，展示当前环境下的实际高度与适用场景。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "size",
                "appearance",
                "ref",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button, { type ButtonProps } from \"@crab-dev/rc-button\";\n\nconst stackStyle = css`display: grid; gap: ${token.space[\"group-gap\"]}; min-width: 0;`;\n\nconst sectionStyle = css`\n    display: grid;\n    gap: ${token.space[\"component-gap\"]};\n    padding-bottom: ${token.space[\"section-gap\"]};\n    border-bottom: 1px solid ${token.color.border.subtle};\n`;\n\nconst rowStyle = css`display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space[\"component-gap\"]};`;\n\nconst noteStyle = css`margin: 0; color: ${token.color.text.secondary}; font-size: ${token.font.size.body};`;\n\nconst sizes = [\n    { value: \"xs\", description: \"紧凑工具栏、表格内操作。\" },\n    { value: \"s\", description: \"普通表单和页面操作。\" },\n    { value: \"m\", description: \"需要更醒目的独立操作。\" },\n    { value: \"l\", description: \"页面主要操作与强调区域。\" },\n    { value: \"xl\", description: \"少量关键操作与大屏突出内容。\" },\n] satisfies Array\u003c{ value: NonNullable\u003cButtonProps[\"size\"]>; description: string }>;\n\nconst appearances = [\"elevated\", \"primary\", \"tonal\", \"outlined\", \"text\"] satisfies Array\u003cNonNullable\u003cButtonProps[\"appearance\"]>>;\n\ntype SizeOption = (typeof sizes)[number];\n\nfunction SizeRow({ size, report }: { size: SizeOption; report: (message: string) => void }) {\n    const [height, setHeight] = useState(0);\n    function measure(button: HTMLButtonElement | null) {\n        if (!button) return;\n        const observer = new ResizeObserver(() => setHeight(Math.round(button.getBoundingClientRect().height)));\n        observer.observe(button, { box: \"border-box\" });\n        return () => observer.disconnect();\n    }\n\n    return \u003csection className={sectionStyle} aria-label={`${size.value} 尺寸对照`}>\n        \u003cstrong>\u003ccode>{size.value}\u003c/code>{height > 0 && ` · ${height}px`}\u003c/strong>\n        \u003cp className={noteStyle}>{size.description}\u003c/p>\n        \u003cdiv className={rowStyle}>\n            {appearances.map((appearance, index) => (\n                \u003cButton key={appearance} size={size.value} appearance={appearance}\n                    ref={index === 0 ? measure : undefined}\n                    onClick={() => report(`当前体验 size=\"${size.value}\"，appearance=\"${appearance}\"。`)}>\n                    {appearance}\n                \u003c/Button>\n            ))}\n        \u003c/div>\n    \u003c/section>;\n}\n\nexport default function Example() {\n    const [message, setMessage] = useState(\"横向比较外观，纵向比较尺寸。\");\n    return \u003cdiv className={stackStyle}>\n        \u003cp className={noteStyle}>高度取自每行首个按钮的实际边界，包含触屏设备为点击保留的空间。\u003c/p>\n        {sizes.map(size => \u003cSizeRow key={size.value} size={size} report={setMessage} />)}\n        \u003coutput className={noteStyle} aria-live=\"polite\">{message}\u003c/output>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "compact",
        "group": "基础与外观"
    },
    {
        "id": "docs/demos/disabled.demo.tsx",
        "title": "禁用状态",
        "description": "对照五种按钮外观的禁用状态。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "disabled",
                "appearance"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button from \"@crab-dev/rc-button\";\n\nconst rowStyle = css`display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['section-gap']};`;\n\nexport default function Example() {\n    return (\n        \u003cdiv className={rowStyle}>\n            \u003cButton disabled appearance=\"elevated\">Elevated\u003c/Button>\n            \u003cButton disabled appearance=\"primary\">Filled\u003c/Button>\n            \u003cButton disabled appearance=\"tonal\">Tonal\u003c/Button>\n            \u003cButton disabled appearance=\"outlined\">Outlined\u003c/Button>\n            \u003cButton disabled appearance=\"text\">Text\u003c/Button>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fdisabled.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fdisabled.demo.tsx",
        "density": "compact",
        "group": "状态与反馈"
    },
    {
        "id": "docs/demos/loading.demo.tsx",
        "title": "加载中",
        "description": "对照五种按钮外观的加载状态。",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "loading",
                "appearance"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button from \"@crab-dev/rc-button\";\n\nconst rowStyle = css`display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['section-gap']};`;\n\nexport default function Example() {\n    return (\n        \u003cdiv className={rowStyle}>\n            \u003cButton loading appearance=\"elevated\">Elevated\u003c/Button>\n            \u003cButton loading appearance=\"primary\">Filled\u003c/Button>\n            \u003cButton loading appearance=\"tonal\">Tonal\u003c/Button>\n            \u003cButton loading appearance=\"outlined\">Outlined\u003c/Button>\n            \u003cButton loading appearance=\"text\">Text\u003c/Button>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Floading.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Floading.demo.tsx",
        "density": "compact",
        "group": "状态与反馈"
    },
    {
        "id": "docs/demos/selected.demo.tsx",
        "title": "选中状态",
        "description": "`isSelected` 用于工具栏过滤器、视图切换等 toggle 场景",
        "learning": {
            "components": [
                "Button"
            ],
            "props": [
                "appearance",
                "icon",
                "aria-label",
                "isSelected",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\n\nfunction icon(d: string) {\n    return function DemoIcon() {\n        return \u003csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n            fill=\"none\" stroke=\"currentColor\" strokeWidth={2} strokeLinecap=\"round\" strokeLinejoin=\"round\" aria-hidden=\"true\">\n            \u003cpath d={d} />\n        \u003c/svg>;\n    };\n}\n\nconst AlignLeft = icon('M4 5h16M4 10h11M4 15h16M4 20h8');\n\nconst AlignCenter = icon('M4 5h16M7 10h10M4 15h16M8 20h8');\n\nconst AlignRight = icon('M4 5h16M9 10h11M4 15h16M12 20h8');\n\ntype Align = 'left' | 'center' | 'right';\n\nconst SelectedDemo = () => {\n    const [align, setAlign] = useState\u003cAlign>('left');\n    const [view, setView] = useState\u003c'table' | 'card'>('table');\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: 1.5rem;\n            `}\n        >\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    align-items: center;\n                    gap: 0.5rem;\n                `}\n            >\n                \u003cButton\n                    appearance=\"outlined\"\n                    icon={\u003cAlignLeft />}\n                    aria-label=\"左对齐\"\n                    isSelected={align === 'left'}\n                    onClick={() => setAlign('left')}\n                />\n                \u003cButton\n                    appearance=\"outlined\"\n                    icon={\u003cAlignCenter />}\n                    aria-label=\"居中对齐\"\n                    isSelected={align === 'center'}\n                    onClick={() => setAlign('center')}\n                />\n                \u003cButton\n                    appearance=\"outlined\"\n                    icon={\u003cAlignRight />}\n                    aria-label=\"右对齐\"\n                    isSelected={align === 'right'}\n                    onClick={() => setAlign('right')}\n                />\n            \u003c/div>\n\n            \u003cdiv\n                className={css`\n                    display: flex;\n                    align-items: center;\n                    gap: 0.5rem;\n                `}\n            >\n                \u003cButton\n                    appearance=\"outlined\"\n                    isSelected={view === 'table'}\n                    onClick={() => setView('table')}\n                >\n                    列表视图\n                \u003c/Button>\n                \u003cButton\n                    appearance=\"outlined\"\n                    isSelected={view === 'card'}\n                    onClick={() => setView('card')}\n                >\n                    卡片视图\n                \u003c/Button>\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default SelectedDemo;\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fselected.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fselected.demo.tsx",
        "density": "compact",
        "group": "状态与反馈"
    },
    {
        "id": "docs/demos/designs.demo.tsx",
        "title": "当前主题的交互状态",
        "description": "观察当前主题下的选中、禁用和焦点反馈；示例继承文档配置，可直接操作。",
        "learning": {
            "components": [
                "ConfigProvider",
                "Button"
            ],
            "props": [
                "designSystem",
                "colorMode",
                "role",
                "aria-label",
                "appearance",
                "disabled"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport ConfigProvider, { useConfig } from \"@crab-dev/rc-config-provider\";\nimport token, { designSystemRegistry } from \"@crab-dev/rc-token-semantic\";\nimport Button from \"@crab-dev/rc-button\";\n\nconst grid = css`display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: ${token.space['stack-gap']};`;\n\nconst panel = css`display: grid; gap: ${token.space['stack-gap']}; padding: ${token.space['card-padding']}; border: 1px solid ${token.color.border.subtle}; border-radius: ${token.shape.card}; color: ${token.color.text.primary}; background: ${token.color.background.surface}; min-width: 0;`;\n\nconst actions = css`display: flex; flex-wrap: wrap; align-items: center; gap: ${token.space['component-gap']};`;\n\nexport default function DesignsDemo() {\n    const { designSystem: design } = useConfig();\n    return (\n        \u003cdiv className={grid}>\n            {(['light', 'dark'] as const).map(mode => (\n                \u003cConfigProvider key={mode} designSystem={design} colorMode={mode} className={panel} role=\"region\" aria-label={`${designSystemRegistry[design].fullName} ${mode === 'light' ? '浅色' : '深色'}`}>\n                    \u003cstrong>{designSystemRegistry[design].fullName} · {mode === 'light' ? '浅色' : '深色'}\u003c/strong>\n                    \u003cdiv className={actions}>\n                        \u003cButton appearance=\"primary\">保存\u003c/Button>\n                        \u003cButton>取消\u003c/Button>\n                        \u003cButton appearance=\"text\">帮助\u003c/Button>\n                        \u003cButton disabled>不可用\u003c/Button>\n                    \u003c/div>\n                \u003c/ConfigProvider>\n            ))}\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fdesigns.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fdesigns.demo.tsx",
        "density": "compact",
        "group": "状态与反馈"
    },
    {
        "id": "docs/demos/button-group.demo.tsx",
        "title": "按钮组",
        "description": "`ButtonGroup` 统一管理子按钮的 `size` 和 `appearance`，适用于工具栏场景",
        "learning": {
            "components": [
                "ButtonGroup",
                "Button"
            ],
            "props": [
                "appearance",
                "danger",
                "size",
                "isSelected",
                "icon",
                "aria-label",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import Button, { ButtonGroup } from \"@crab-dev/rc-button\";\nimport { css } from \"@crab-dev/css\";\nimport { useState } from \"@crab-dev/aot-dom\";\n\nfunction icon(d: string) {\n    return function DemoIcon() {\n        return \u003csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n            fill=\"none\" stroke=\"currentColor\" strokeWidth={2} strokeLinecap=\"round\" strokeLinejoin=\"round\" aria-hidden=\"true\">\n            \u003cpath d={d} />\n        \u003c/svg>;\n    };\n}\n\nconst Bold = icon('M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z');\n\nconst Italic = icon('M10 4h9M5 20h9M14.5 4l-5 16');\n\nconst Underline = icon('M6 3v8a6 6 0 0 0 12 0V3M4 21h16');\n\nconst ButtonGroupDemo = () => {\n    const [formats, setFormats] = useState\u003cSet\u003cstring>>(new Set());\n\n    const toggle = (key: string) => {\n        setFormats((prev) => {\n            const next = new Set(prev);\n            if (next.has(key)) { next.delete(key); } else { next.add(key); }\n            return next;\n        });\n    };\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                flex-direction: column;\n                gap: 1.5rem;\n            `}\n        >\n            \u003cButtonGroup>\n                \u003cButton appearance=\"primary\">创建\u003c/Button>\n                \u003cButton>编辑\u003c/Button>\n                \u003cButton appearance=\"primary\" danger>删除\u003c/Button>\n            \u003c/ButtonGroup>\n\n            \u003cButtonGroup size=\"xs\">\n                \u003cButton>上一页\u003c/Button>\n                \u003cButton>1\u003c/Button>\n                \u003cButton isSelected>2\u003c/Button>\n                \u003cButton>3\u003c/Button>\n                \u003cButton>下一页\u003c/Button>\n            \u003c/ButtonGroup>\n\n            \u003cButtonGroup appearance=\"outlined\">\n                \u003cButton\n                    icon={\u003cBold />}\n                    aria-label=\"粗体\"\n                    isSelected={formats.has('bold')}\n                    onClick={() => toggle('bold')}\n                />\n                \u003cButton\n                    icon={\u003cItalic />}\n                    aria-label=\"斜体\"\n                    isSelected={formats.has('italic')}\n                    onClick={() => toggle('italic')}\n                />\n                \u003cButton\n                    icon={\u003cUnderline />}\n                    aria-label=\"下划线\"\n                    isSelected={formats.has('underline')}\n                    onClick={() => toggle('underline')}\n                />\n            \u003c/ButtonGroup>\n        \u003c/div>\n    );\n};\n\nexport default ButtonGroupDemo;\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fbutton-group.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fbutton-group.demo.tsx",
        "density": "compact",
        "group": "组合"
    },
    {
        "id": "docs/demos/expressive.demo.tsx",
        "title": "形状与连接式按钮组",
        "description": "按压和选中时保持 Round、Square 和组内按钮的轮廓，通过填色观察选中状态。",
        "learning": {
            "components": [
                "Button",
                "ButtonGroup"
            ],
            "props": [
                "appearance",
                "shape",
                "isSelected",
                "onClick",
                "variant"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button, { ButtonGroup } from \"@crab-dev/rc-button\";\n\nconst stack = css`display: grid; gap: ${token.space['section-gap']};`;\n\nconst row = css`display: flex; flex-wrap: wrap; gap: ${token.space['component-gap']};`;\n\nexport default function Example() {\n    const [round, setRound] = useState(false);\n    const [square, setSquare] = useState(false);\n    const [view, setView] = useState('列表');\n    return \u003cdiv className={stack}>\n        \u003cdiv className={row}>\n            \u003cButton appearance=\"tonal\" shape=\"round\" isSelected={round} onClick={() => setRound(!round)}>Round\u003c/Button>\n            \u003cButton appearance=\"tonal\" shape=\"square\" isSelected={square} onClick={() => setSquare(!square)}>Square\u003c/Button>\n        \u003c/div>\n        \u003cButtonGroup appearance=\"tonal\" variant=\"connected\">\n            {['列表', '卡片', '看板'].map(label => \u003cButton key={label} isSelected={view === label} onClick={() => setView(label)}>{label}\u003c/Button>)}\n        \u003c/ButtonGroup>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fexpressive.demo.tsx",
        "workbenchPath": "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fexpressive.demo.tsx",
        "density": "compact",
        "group": "组合"
    }
] as const satisfies readonly ComponentDemoRecord[];
