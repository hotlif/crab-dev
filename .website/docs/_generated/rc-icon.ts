/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "操作与状态",
        "description": "图标跟随相邻文字的大小和颜色。单独表达状态时用 label 描述含义。",
        "learning": {
            "components": [
                "SearchIcon",
                "CalendarIcon",
                "DownloadIcon",
                "SuccessIcon",
                "WarningIcon",
                "ErrorIcon"
            ],
            "props": [
                "size",
                "color",
                "label"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { SearchIcon, CalendarIcon, DownloadIcon, SuccessIcon, WarningIcon, ErrorIcon } from \"@crab-dev/rc-icon\";\n\nconst row = css`\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: ${token.space['section-gap']};\n    & > span {\n        display: inline-flex;\n        align-items: center;\n        gap: ${token.space['inline-gap']};\n    }\n`;\n\nexport default function Basic() {\n    return (\n        \u003cdiv className={row}>\n            \u003cspan>\u003cSearchIcon /> 查找\u003c/span>\n            \u003cspan>\u003cCalendarIcon /> 日期\u003c/span>\n            \u003cspan>\u003cDownloadIcon /> 下载\u003c/span>\n            \u003cspan>\n                \u003cSuccessIcon size={20} color={token.color.feedback.success.icon} label=\"成功\" />\n                \u003cWarningIcon size={20} color={token.color.feedback.warning.icon} label=\"警告\" />\n                \u003cErrorIcon size={20} color={token.color.feedback.error.icon} label=\"错误\" />\n            \u003c/span>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-icon/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-icon/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/custom.demo.tsx",
        "title": "自定义图形",
        "description": "同一条 SVG 路径可以描边或填充。改变边长不会改变图形的宽高比。",
        "learning": {
            "components": [
                "Icon"
            ],
            "props": [
                "path",
                "size",
                "strokeWidth",
                "filled"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Icon from \"@crab-dev/rc-icon\";\n\nconst compass = 'M12 2 22 12 12 22 2 12Z M12 8l4 4-4 4-4-4Z';\n\nexport default function Custom() {\n    return (\n        \u003cdiv className={css`\n            display: flex;\n            gap: ${token.space['section-gap']};\n            align-items: center;\n            flex-wrap: wrap;\n            color: ${token.color.brand.primary};\n        `}>\n            \u003cIcon path={compass} size={16} />\n            \u003cIcon path={compass} size={24} strokeWidth={2.25} />\n            \u003cIcon path={compass} size={32} filled />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-icon/workbench/?__wake_demo=docs%2Fdemos%2Fcustom.demo.tsx",
        "workbenchPath": "/components/rc-icon/workbench/#/components/docs%2Fdemos%2Fcustom.demo.tsx",
        "density": "compact",
        "group": null
    },
    {
        "id": "docs/demos/gallery.demo.tsx",
        "title": "图标库",
        "description": "输入中文用途或英文名称，找到可以直接导入的组件名。",
        "learning": {
            "components": [
                "LineEdit"
            ],
            "props": [
                "aria-label",
                "placeholder",
                "prefix",
                "allowClear",
                "onValueChange"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport * as icons from \"@crab-dev/rc-icon\";\n\nconst labels = {\n    SearchIcon: '搜索',\n    UploadIcon: '上传',\n    DownloadIcon: '下载',\n    FileIcon: '文件',\n    FolderIcon: '文件夹',\n    ImageIcon: '图片',\n    TrashIcon: '删除',\n    EyeIcon: '查看',\n    CopyIcon: '复制',\n    EditIcon: '编辑',\n    CalendarIcon: '日历',\n    ClockIcon: '时间',\n    PlayIcon: '播放继续',\n    PauseIcon: '暂停',\n    RetryIcon: '重试',\n    CheckIcon: '勾选完成',\n    CloseIcon: '关闭',\n    PlusIcon: '添加',\n    MinusIcon: '减少',\n    ArrowUpIcon: '向上',\n    ArrowRightIcon: '向右',\n    ArrowDownIcon: '向下',\n    ArrowLeftIcon: '向左',\n    ChevronUpIcon: '收起',\n    ChevronRightIcon: '下一项',\n    ChevronDownIcon: '展开',\n    ChevronLeftIcon: '上一项',\n    HomeIcon: '首页',\n    MenuIcon: '菜单',\n    MoreIcon: '更多',\n    UserIcon: '用户',\n    FilterIcon: '筛选',\n    SortIcon: '排序',\n    LinkIcon: '链接',\n    SettingsIcon: '设置',\n    StarIcon: '收藏',\n    SuccessIcon: '成功',\n    InfoIcon: '信息',\n    WarningIcon: '警告',\n    ErrorIcon: '错误',\n};\n\nconst catalog = (Object.keys(labels) as (keyof typeof labels)[]).map(name => ({\n    name,\n    Glyph: icons[name],\n    search: name.toLowerCase() + ' ' + labels[name],\n}));\n\nconst grid = css`\n    margin: 0;\n    padding: 0;\n    list-style: none;\n    display: grid;\n    grid-template-columns: repeat(auto-fill, minmax(min(100%, 8rem), 1fr));\n    gap: ${token.space['component-gap']};\n    & > li:not([hidden]) {\n        display: grid;\n        place-items: center;\n        gap: ${token.space['component-gap']};\n        padding: ${token.space['stack-gap']} ${token.space['inline-gap']};\n        border-radius: ${token.shape.card};\n        background: ${token.color.surface.container};\n    }\n    & code {\n        font-size: ${token.typography.caption['font-size']};\n        color: ${token.color.text.secondary};\n        overflow-wrap: anywhere;\n        user-select: all;\n    }\n`;\n\nexport default function Gallery() {\n    const [query, setQuery] = useState('');\n    const status = () => {\n        const count = catalog.reduce((total, item) => total + Number(item.search.includes(query)), 0);\n        return count ? `共 ${count} 个图标` : '没有匹配的图标，请更换关键词。';\n    };\n\n    return (\n        \u003cdiv className={css`\n            display: grid;\n            width: 100%;\n            min-width: 0;\n            gap: ${token.space['stack-gap']};\n        `}>\n            \u003cLineEdit aria-label=\"筛选图标\" placeholder=\"查找，如上传或 Search\"\n                prefix={\u003cicons.SearchIcon />} allowClear onValueChange={value => setQuery(value.trim().toLowerCase())} />\n            \u003cspan role=\"status\" className={css`color:${token.color.text.secondary};`}>\n                {status}\n            \u003c/span>\n            \u003cul className={grid}>\n                {catalog.map(({ name, Glyph, search }) => (\n                    \u003cli key={name} hidden={!search.includes(query)}>\n                        \u003cGlyph size={24} />\n                        \u003ccode>{name}\u003c/code>\n                    \u003c/li>\n                ))}\n            \u003c/ul>\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-icon/workbench/?__wake_demo=docs%2Fdemos%2Fgallery.demo.tsx",
        "workbenchPath": "/components/rc-icon/workbench/#/components/docs%2Fdemos%2Fgallery.demo.tsx",
        "density": "compact",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
