/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "默认 `size=base`，包含标题、段落、链接、粗体等基础排版元素",
        "learning": {
            "components": [
                "Prose"
            ],
            "props": [
                "as"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Prose from \"@crab-dev/rc-prose\";\n\nconst BasicDemo = () => {\n    return (\n        \u003cProse as=\"article\">\n            \u003ch1>Prose 排版组件\u003c/h1>\n            \u003cp className=\"lead\">\n                零运行时 Markdown 排版容器，基于 Crab CSS 编译为静态 CSS，不引入额外 JS 开销。\n            \u003c/p>\n\n            \u003ch2>基本元素\u003c/h2>\n            \u003cp>\n                正文段落。支持 \u003cstrong>粗体\u003c/strong>、\u003cem>斜体\u003c/em>，以及\n                \u003ca href=\"#\">链接\u003c/a>，悬停时颜色自动切换。\n            \u003c/p>\n\n            \u003ch3>引用\u003c/h3>\n            \u003cblockquote>\n                \u003cp>好的排版应当是隐形的。 —— Beatrice Warde\u003c/p>\n            \u003c/blockquote>\n\n            \u003ch3>列表\u003c/h3>\n            \u003cul>\n                \u003cli>无序列表项 1\u003c/li>\n                \u003cli>无序列表项 2\u003c/li>\n                \u003cli>无序列表项 3\u003c/li>\n            \u003c/ul>\n            \u003col>\n                \u003cli>有序列表项 1\u003c/li>\n                \u003cli>有序列表项 2\u003c/li>\n                \u003cli>有序列表项 3\u003c/li>\n            \u003c/ol>\n\n            \u003chr />\n\n            \u003ch3>代码\u003c/h3>\n            \u003cp>\n                行内代码：\u003ccode>const x = 1\u003c/code>，代码块如下：\n            \u003c/p>\n            \u003cpre>\n                \u003ccode>{`import Prose from '@crab-dev/rc-prose';\n\nfunction App() {\n    return (\n        \u003cProse as=\"article\">\n            {content}\n        \u003c/Prose>\n    );\n}`}\u003c/code>\n            \u003c/pre>\n        \u003c/Prose>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-prose/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-prose/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "spacious",
        "group": "文章与排版"
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "尺寸变体",
        "description": "通过 `size` 属性设置排版尺寸：`sm`、`base`（默认）、`lg`、`xl`",
        "learning": {
            "components": [
                "Prose"
            ],
            "props": [
                "size"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Prose from \"@crab-dev/rc-prose\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 2rem;\n`;\n\nconst labelStyle = css`\n    margin-bottom: 0.5rem;\n    font-size: 0.75rem;\n    text-transform: uppercase;\n    letter-spacing: 0.1em;\n    color: ${token.color.text.secondary};\n`;\n\nconst content = (\n    \u003c>\n        \u003ch2>标题\u003c/h2>\n        \u003cp>\n            正文段落。支持 \u003cstrong>粗体\u003c/strong>、\u003ca href=\"#\">链接\u003c/a>，以及 \u003ccode>行内代码\u003c/code>。\n        \u003c/p>\n        \u003cul>\n            \u003cli>列表项 1\u003c/li>\n            \u003cli>列表项 2\u003c/li>\n        \u003c/ul>\n    \u003c/>\n);\n\nconst sizes = ['sm', 'base', 'lg', 'xl'] as const;\n\nconst SizeDemo = () => {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            {sizes.map((size) => (\n                \u003csection key={size}>\n                    \u003cdiv className={labelStyle}>size={size}\u003c/div>\n                    \u003cProse size={size}>{content}\u003c/Prose>\n                \u003c/section>\n            ))}\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-prose/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-prose/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "spacious",
        "group": "文章与排版"
    },
    {
        "id": "docs/demos/semantic-tag.demo.tsx",
        "title": "语义标签",
        "description": "通过 `as` 属性指定根元素标签：`div`（默认）、`article`、`section`、`main`",
        "learning": {
            "components": [
                "Prose"
            ],
            "props": [
                "as"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Prose from \"@crab-dev/rc-prose\";\n\nconst wrapperStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 1.5rem;\n`;\n\nconst labelStyle = css`\n    margin-bottom: 0.25rem;\n    font-size: 0.75rem;\n    font-family: monospace;\n    color: ${token.color.text.secondary};\n`;\n\nconst tags = ['div', 'article', 'section', 'main'] as const;\n\nconst SemanticTagDemo = () => {\n    return (\n        \u003cdiv className={wrapperStyle}>\n            {tags.map((tag) => (\n                \u003cdiv key={tag}>\n                    \u003cdiv className={labelStyle}>&lt;{tag}&gt;\u003c/div>\n                    \u003cProse as={tag}>\n                        \u003cp>\n                            使用 \u003ccode>as=&quot;{tag}&quot;\u003c/code> 渲染为语义化的{' '}\n                            \u003ccode>&lt;{tag}&gt;\u003c/code> 元素。\n                        \u003c/p>\n                    \u003c/Prose>\n                \u003c/div>\n            ))}\n        \u003c/div>\n    );\n};\n\nexport default SemanticTagDemo;\n",
        "previewPath": "/components/rc-prose/workbench/?__wake_demo=docs%2Fdemos%2Fsemantic-tag.demo.tsx",
        "workbenchPath": "/components/rc-prose/workbench/#/components/docs%2Fdemos%2Fsemantic-tag.demo.tsx",
        "density": "spacious",
        "group": "文章与排版"
    },
    {
        "id": "docs/demos/table.demo.tsx",
        "title": "表格与定义列表",
        "description": "展示表格与定义列表的排版效果",
        "learning": {
            "components": [
                "Prose"
            ],
            "props": [],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Prose from \"@crab-dev/rc-prose\";\n\nconst TableDemo = () => {\n    return (\n        \u003cProse>\n            \u003ch3>表格\u003c/h3>\n            \u003ctable>\n                \u003cthead>\n                    \u003ctr>\n                        \u003cth>项目\u003c/th>\n                        \u003cth>负责人\u003c/th>\n                        \u003cth>进度\u003c/th>\n                    \u003c/tr>\n                \u003c/thead>\n                \u003ctbody>\n                    \u003ctr>\n                        \u003ctd>产品说明\u003c/td>\n                        \u003ctd>陈晓\u003c/td>\n                        \u003ctd>已完成\u003c/td>\n                    \u003c/tr>\n                    \u003ctr>\n                        \u003ctd>交互评审\u003c/td>\n                        \u003ctd>林宁\u003c/td>\n                        \u003ctd>进行中\u003c/td>\n                    \u003c/tr>\n                    \u003ctr>\n                        \u003ctd>数据整理\u003c/td>\n                        \u003ctd>李明\u003c/td>\n                        \u003ctd>待开始\u003c/td>\n                    \u003c/tr>\n                    \u003ctr>\n                        \u003ctd>发布记录\u003c/td>\n                        \u003ctd>周晨\u003c/td>\n                        \u003ctd>待评审\u003c/td>\n                    \u003c/tr>\n                \u003c/tbody>\n            \u003c/table>\n\n            \u003ch3>定义列表\u003c/h3>\n            \u003cdl>\n                \u003cdt>Prose\u003c/dt>\n                \u003cdd>Markdown 排版容器组件，提供完整的富文本排版样式。\u003c/dd>\n\n                \u003cdt>Crab CSS\u003c/dt>\n                \u003cdd>零运行时 CSS-in-JS 方案，编译时提取静态 CSS。\u003c/dd>\n\n                \u003cdt>Design Token\u003c/dt>\n                \u003cdd>三层架构（全局 → 语义 → 组件），支持主题覆写。\u003c/dd>\n            \u003c/dl>\n        \u003c/Prose>\n    );\n};\n\nexport default TableDemo;\n",
        "previewPath": "/components/rc-prose/workbench/?__wake_demo=docs%2Fdemos%2Ftable.demo.tsx",
        "workbenchPath": "/components/rc-prose/workbench/#/components/docs%2Fdemos%2Ftable.demo.tsx",
        "density": "spacious",
        "group": "文章与排版"
    },
    {
        "id": "docs/demos/scroll-region.demo.tsx",
        "title": "宽表与代码局部滚动",
        "description": "在窄容器中按 Tab 聚焦表格或代码，使用方向键查看剩余内容。",
        "learning": {
            "components": [
                "Prose",
                "ProseScrollRegion"
            ],
            "props": [
                "as",
                "aria-labelledby"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport { useId } from \"@crab-dev/aot-dom\";\nimport Prose, { ProseScrollRegion } from \"@crab-dev/rc-prose\";\n\nconst tableWidth = css`min-inline-size: 36rem;`;\n\nconst articleWidth = css`inline-size: min(100%, 36rem);`;\n\nconst record = 'const recordId = \"NORTH-INTAKE-PUMP-P104-INSPECTION-2026-11-24\";';\n\nexport default function ScrollRegionDemo() {\n    const id = useId();\n    return \u003cProse as=\"article\" className={articleWidth}>\n        \u003ch3 id={`${id}-readings`}>采样检查表\u003c/h3>\n        \u003cProseScrollRegion aria-labelledby={`${id}-readings`}>\n            \u003ctable className={tableWidth}>\n                \u003ccaption>北区泵站当班采样数据\u003c/caption>\n                \u003cthead>\n                    \u003ctr>\u003cth scope=\"col\">设备\u003c/th>\u003cth scope=\"col\">位置\u003c/th>\u003cth scope=\"col\">入口压差\u003c/th>\u003cth scope=\"col\">复核状态\u003c/th>\u003c/tr>\n                \u003c/thead>\n                \u003ctbody>\n                    \u003ctr>\u003cth scope=\"row\">输水泵 P-104\u003c/th>\u003ctd>北区进水口\u003c/td>\u003ctd>0.62 MPa\u003c/td>\u003ctd>需要下一班复测\u003c/td>\u003c/tr>\n                    \u003ctr>\u003cth scope=\"row\">回流管 F-026\u003c/th>\u003ctd>回水机房\u003c/td>\u003ctd>0.34 MPa\u003c/td>\u003ctd>已复核\u003c/td>\u003c/tr>\n                \u003c/tbody>\n            \u003c/table>\n        \u003c/ProseScrollRegion>\n        \u003ch3 id={`${id}-code`}>巡检记录标识\u003c/h3>\n        \u003cProseScrollRegion aria-labelledby={`${id}-code`}>\n            \u003cpre>\u003ccode>{record}\u003c/code>\u003c/pre>\n        \u003c/ProseScrollRegion>\n        \u003cp>复测后，把读数和巡检记录一并交接给下一班。\u003c/p>\n    \u003c/Prose>;\n}\n",
        "previewPath": "/components/rc-prose/workbench/?__wake_demo=docs%2Fdemos%2Fscroll-region.demo.tsx",
        "workbenchPath": "/components/rc-prose/workbench/#/components/docs%2Fdemos%2Fscroll-region.demo.tsx",
        "density": "spacious",
        "group": "文章与排版"
    },
    {
        "id": "docs/demos/scoped-content.demo.tsx",
        "title": "嵌入独立内容",
        "description": "not-prose 排除区域自身及后代的直接排版规则；字体和颜色仍会正常继承，独立区域可定义自己的外观。",
        "learning": {
            "components": [
                "Prose"
            ],
            "props": [
                "as"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css, cx } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Prose from \"@crab-dev/rc-prose\";\n\nconst noteStyle = css`\n    padding: ${token.space['card-padding']};\n    border: 1px solid ${token.color.border.default};\n    border-radius: ${token.shape.card};\n    background: ${token.color.workspace.sidebar};\n    color: ${token.color.text.secondary};\n    font-size: ${token.typography.body.small['font-size']};\n    line-height: ${token.typography.body.small['line-height']};\n\n    & h3 { margin: 0 0 ${token.space['component-gap']}; font: inherit; font-weight: ${token.font.weight.strong}; }\n    & p { margin: 0; }\n`;\n\nexport default function ScopedContentDemo() {\n    return \u003cProse as=\"article\">\n        \u003ch2>项目说明\u003c/h2>\n        \u003cp>正文、\u003ca href=\"#scoped-content-end\">相关链接\u003c/a>和 \u003ckbd>Enter\u003c/kbd> 提示使用文章排版。\u003c/p>\n        \u003caside className={cx('not-prose', noteStyle)} aria-label=\"独立提示\">\n            \u003ch3>提示内容\u003c/h3>\n            \u003cp>这个区域保留自身的字号、间距和表面，后面的文章继续使用 Prose。\u003c/p>\n        \u003c/aside>\n        \u003cp id=\"scoped-content-end\">文章内容继续。代码块中的字体不会被行内代码尺寸再次缩小。\u003c/p>\n        \u003cpre>\u003ccode>{'const ready = true;'}\u003c/code>\u003c/pre>\n    \u003c/Prose>;\n}\n",
        "previewPath": "/components/rc-prose/workbench/?__wake_demo=docs%2Fdemos%2Fscoped-content.demo.tsx",
        "workbenchPath": "/components/rc-prose/workbench/#/components/docs%2Fdemos%2Fscoped-content.demo.tsx",
        "density": "spacious",
        "group": "主题与内容边界"
    }
] as const satisfies readonly ComponentDemoRecord[];
