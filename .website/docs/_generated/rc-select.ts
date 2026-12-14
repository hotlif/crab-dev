/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "单选模式下的基础选择",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "label",
                "supportingText",
                "appearance",
                "options"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Select from \"@crab-dev/rc-select\";\n\nconst options = Array.from({ length: 1000 }, (_, i) => ({\n    label: `City ${i + 1}`,\n    value: `city-${i + 1}`,\n}));\n\nconst BasicDemo = () => {\n    return \u003cSelect label=\"工作城市\" supportingText=\"用于安排线下办公地点。\" appearance=\"filled\" options={options} />;\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/size.demo.tsx",
        "title": "尺寸",
        "description": "提供 large、medium、small 三种尺寸",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "aria-label",
                "size",
                "options",
                "placeholder"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Select from \"@crab-dev/rc-select\";\n\nconst containerStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 16px;\n    max-width: 320px;\n`;\n\nconst options = [\n    { label: '选项一', value: '1' },\n    { label: '选项二', value: '2' },\n    { label: '选项三', value: '3' },\n];\n\nconst SizeDemo = () => {\n    return (\n        \u003cdiv className={containerStyle}>\n            \u003cSelect aria-label=\"large\" size=\"large\" options={options} placeholder=\"Large\" />\n            \u003cSelect aria-label=\"medium\" size=\"medium\" options={options} placeholder=\"Medium (默认)\" />\n            \u003cSelect aria-label=\"small\" size=\"small\" options={options} placeholder=\"Small\" />\n        \u003c/div>\n    );\n};\n\nexport default SizeDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fsize.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fsize.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/status.demo.tsx",
        "title": "校验状态",
        "description": "设置 status 以展示 error 或 warning 状态",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "label",
                "errorText",
                "options",
                "warningText",
                "appearance",
                "searchable"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Select from \"@crab-dev/rc-select\";\n\nconst containerStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 16px;\n    max-width: 320px;\n`;\n\nconst options = [\n    { label: '选项一', value: '1' },\n    { label: '选项二', value: '2' },\n    { label: '选项三', value: '3' },\n];\n\nconst StatusDemo = () => {\n    return (\n        \u003cdiv className={containerStyle}>\n            \u003cSelect label=\"工作城市\" errorText=\"请选择一个工作城市。\" options={options} />\n            \u003cSelect label=\"备用城市\" warningText=\"建议选择交通便利的城市。\" options={options} />\n            \u003cSelect appearance=\"filled\" label=\"填充城市 · 错误状态\" errorText=\"请选择一个工作城市。\" searchable options={options} />\n            \u003cSelect appearance=\"filled\" label=\"填充城市 · 警告状态\" warningText=\"建议选择交通便利的城市。\" options={options} />\n        \u003c/div>\n    );\n};\n\nexport default StatusDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fstatus.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fstatus.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/disabled.demo.tsx",
        "title": "禁用",
        "description": "设置 disabled 禁用整个选择器，或在选项中设置 disabled 禁用单个选项",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "aria-label",
                "disabled",
                "defaultValue",
                "options",
                "placeholder"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Select from \"@crab-dev/rc-select\";\n\nconst containerStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: 16px;\n    max-width: 320px;\n`;\n\nconst DisabledDemo = () => {\n    return (\n        \u003cdiv className={containerStyle}>\n            \u003cSelect\n                aria-label=\"disabled-all\"\n                disabled\n                defaultValue=\"1\"\n                options={[\n                    { label: '选项一', value: '1' },\n                    { label: '选项二', value: '2' },\n                ]}\n                placeholder=\"整体禁用\"\n            />\n            \u003cSelect\n                aria-label=\"disabled-option\"\n                options={[\n                    { label: '可选', value: '1' },\n                    { label: '禁用选项', value: '2', disabled: true },\n                    { label: '可选', value: '3' },\n                ]}\n                placeholder=\"部分选项禁用\"\n            />\n        \u003c/div>\n    );\n};\n\nexport default DisabledDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fdisabled.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fdisabled.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/loading.demo.tsx",
        "title": "加载中",
        "description": "设置 loading 展示加载状态",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "aria-label",
                "loading",
                "options",
                "onOpenChange",
                "placeholder"
            ],
            "events": [
                "onOpenChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Select, { type SelectOption } from \"@crab-dev/rc-select\";\n\nconst LoadingDemo = () => {\n    const [loading, setLoading] = useState(true);\n    const [options, setOptions] = useState\u003cSelectOption[]>([]);\n\n    const handleOpenChange = (open: boolean) => {\n        if (open && options.length === 0) {\n            setLoading(true);\n            setTimeout(() => {\n                setOptions([\n                    { label: '异步选项一', value: '1' },\n                    { label: '异步选项二', value: '2' },\n                    { label: '异步选项三', value: '3' },\n                ]);\n                setLoading(false);\n            }, 1500);\n        }\n    };\n\n    return (\n        \u003cSelect\n            aria-label=\"loading\"\n            loading={loading}\n            options={options}\n            onOpenChange={handleOpenChange}\n            placeholder=\"点击加载选项\"\n        />\n    );\n};\n\nexport default LoadingDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Floading.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Floading.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/allowClear.demo.tsx",
        "title": "可清除",
        "description": "设置 allowClear 可清空已选值；可切换主题，对比三种尺寸和两种外观",
        "learning": {
            "components": [
                "ConfigProvider",
                "Button",
                "Select"
            ],
            "props": [
                "colorMode",
                "appearance",
                "size",
                "onClick",
                "label",
                "allowClear",
                "defaultValue",
                "options",
                "placeholder"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import Select from \"@crab-dev/rc-select\";\nimport Button from \"@crab-dev/rc-button\";\nimport ConfigProvider from \"@crab-dev/rc-config-provider\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport { useState } from \"@crab-dev/aot-dom\";\n\nconst previewStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: ${token.space['section-gap']};\n    width: calc(${token.size[64]} * 9);\n    max-width: 100%;\n    box-sizing: border-box;\n    padding: ${token.space['section-gap']};\n    background: ${token.color.surface.content};\n    color: ${token.color.text.primary};\n    & > button { align-self: flex-start; }\n`;\n\nconst gridStyle = css`\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(${token.size[64]} * 4)), 1fr));\n    gap: ${token.space['section-gap']};\n`;\n\nconst options = [\n    { label: '北京', value: 'beijing' },\n    { label: '上海', value: 'shanghai' },\n    { label: '广州', value: 'guangzhou' },\n    { label: '深圳', value: 'shenzhen' },\n];\n\nconst AllowClearDemo = () => {\n    const [theme, setTheme] = useState\u003c'light' | 'dark'>('light');\n\n    return (\n        \u003cConfigProvider colorMode={theme} className={previewStyle}>\n            \u003cButton appearance=\"outlined\" size=\"xs\" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>\n                切换为{theme === 'light' ? '深色' : '浅色'}\n            \u003c/Button>\n            \u003cdiv className={gridStyle}>\n                {(['small', 'medium', 'large'] as const).map(size =>\n                    (['outlined', 'filled'] as const).map(appearance => \u003cSelect\n                        key={`${size}-${appearance}`}\n                        label={`${size} · ${appearance === 'outlined' ? '描边' : '填充'}`}\n                        size={size}\n                        appearance={appearance}\n                        allowClear\n                        defaultValue=\"beijing\"\n                        options={options}\n                        placeholder=\"请选择城市\"\n                    />),\n                )}\n            \u003c/div>\n        \u003c/ConfigProvider>\n    );\n};\n\nexport default AllowClearDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2FallowClear.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2FallowClear.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/field-states.demo.tsx",
        "title": "标签与选择状态",
        "description": "检查上置标签、选择面板、错误及禁用状态，当前值与说明保持关联。",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "label",
                "options",
                "placeholder",
                "searchable",
                "allowClear",
                "value",
                "onValueChange",
                "supportingText",
                "appearance",
                "required",
                "errorText",
                "multiple"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Select from \"@crab-dev/rc-select\";\n\nconst layout = css`\n    display: grid;\n    gap: ${token.space['group-gap']};\n    padding: ${token.space['section-gap']};\n`;\n\nconst options = [\n    { label: \"产品设计\", value: \"design\" },\n    { label: \"工程研发\", value: \"engineering\" },\n    { label: \"市场运营\", value: \"marketing\" },\n    { label: \"已归档团队\", value: \"archived\", disabled: true },\n];\n\nexport default function FieldStatesDemo() {\n    const [reviewer, setReviewer] = useState\u003cstring | null>(null);\n    const [team, setTeam] = useState(\"design\");\n    const [participants, setParticipants] = useState([\"design\", \"engineering\"]);\n    return \u003cdiv className={layout}>\n        \u003cSelect label=\"所属团队\" options={options} placeholder=\"选择团队\" searchable allowClear value={team} onValueChange={next => setTeam(typeof next === \"string\" ? next : \"\")} supportingText=\"输入名称可以筛选团队。\" />\n        \u003cSelect label=\"审核团队\" options={options} appearance=\"filled\" required allowClear value={reviewer}\n            onValueChange={next => setReviewer(typeof next === \"string\" ? next : null)}\n            supportingText=\"由该团队负责发布审核。\" errorText={!reviewer ? \"请选择一个审核团队。\" : undefined} />\n        \u003cSelect label=\"参与团队\" options={options} multiple value={participants} onValueChange={next => setParticipants(Array.isArray(next) ? next : [])}\n            warningText={participants.includes(team) ? '已包含所属团队，成员将只收到一次通知。' : undefined} />\n        \u003cSelect label=\"归档团队\" options={options} disabled defaultValue=\"archived\" />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Ffield-states.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Ffield-states.demo.tsx",
        "density": "compact",
        "group": "基础与状态"
    },
    {
        "id": "docs/demos/group.demo.tsx",
        "title": "分组选项",
        "description": "使用 { label, options } 结构对选项进行分组",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "aria-label",
                "options",
                "placeholder"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Select from \"@crab-dev/rc-select\";\n\nconst options = [\n    {\n        label: '水果',\n        options: [\n            { label: '苹果', value: 'apple' },\n            { label: '香蕉', value: 'banana' },\n            { label: '橙子', value: 'orange' },\n        ],\n    },\n    {\n        label: '蔬菜',\n        options: [\n            { label: '胡萝卜', value: 'carrot' },\n            { label: '西兰花', value: 'broccoli' },\n            { label: '菠菜', value: 'spinach' },\n        ],\n    },\n];\n\nconst GroupDemo = () => {\n    return (\n        \u003cSelect\n            aria-label=\"group\"\n            options={options}\n            placeholder=\"请选择食物\"\n        />\n    );\n};\n\nexport default GroupDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fgroup.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fgroup.demo.tsx",
        "density": "compact",
        "group": "数据与搜索"
    },
    {
        "id": "docs/demos/searchable.demo.tsx",
        "title": "搜索城市",
        "description": "设置 searchable 后，输入城市名称就能筛选已有选项。选择后可用清除按钮重新选择。",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "label",
                "placeholder",
                "options",
                "defaultValue",
                "searchable",
                "allowClear"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Select from \"@crab-dev/rc-select\";\n\nconst field = css`width: min(100%, 20rem); margin-inline: auto;`;\n\nconst cities = [\n    { value: \"hz\", label: \"杭州\" },\n    { value: \"sh\", label: \"上海\" },\n    { value: \"sg\", label: \"新加坡\" },\n    { value: \"sz\", label: \"深圳\" },\n    { value: \"gz\", label: \"广州\" },\n];\n\nexport default function SearchableDemo() {\n    return \u003cdiv className={field}>\n        \u003cSelect label=\"工作城市\" placeholder=\"搜索城市\" options={cities}\n            defaultValue=\"sh\" searchable allowClear />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fsearchable.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fsearchable.demo.tsx",
        "density": "compact",
        "group": "数据与搜索"
    },
    {
        "id": "docs/demos/multiple.demo.tsx",
        "title": "多选模式",
        "description": "设置 multiple 启用多选",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "aria-label",
                "multiple",
                "options",
                "placeholder",
                "defaultValue"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Select from \"@crab-dev/rc-select\";\n\nconst options = Array.from({ length: 1000 }, (_, i) => ({\n    label: `Framework ${i + 1}`,\n    value: `framework-${i + 1}`,\n}));\n\nconst MultipleDemo = () => {\n    return (\n        \u003cSelect\n            aria-label=\"framework\"\n            multiple\n            options={options}\n            placeholder=\"请选择框架\"\n            defaultValue={[\"framework-1\", \"framework-2\"]}\n        />\n    );\n};\n\nexport default MultipleDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2Fmultiple.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2Fmultiple.demo.tsx",
        "density": "compact",
        "group": "多选能力"
    },
    {
        "id": "docs/demos/maxTagCount.demo.tsx",
        "title": "标签数量限制",
        "description": "多选模式下设置 maxTagCount 限制展示的标签数量",
        "learning": {
            "components": [
                "Select"
            ],
            "props": [
                "aria-label",
                "multiple",
                "maxTagCount",
                "defaultValue",
                "options",
                "placeholder"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Select from \"@crab-dev/rc-select\";\n\nconst options = Array.from({ length: 20 }, (_, i) => ({\n    label: `Tag ${i + 1}`,\n    value: `tag-${i + 1}`,\n}));\n\nconst MaxTagCountDemo = () => {\n    return (\n        \u003cSelect\n            aria-label=\"max-tag\"\n            multiple\n            maxTagCount={3}\n            defaultValue={['tag-1', 'tag-2', 'tag-3', 'tag-4', 'tag-5']}\n            options={options}\n            placeholder=\"请选择标签\"\n        />\n    );\n};\n\nexport default MaxTagCountDemo;\n",
        "previewPath": "/components/rc-select/workbench/?__wake_demo=docs%2Fdemos%2FmaxTagCount.demo.tsx",
        "workbenchPath": "/components/rc-select/workbench/#/components/docs%2Fdemos%2FmaxTagCount.demo.tsx",
        "density": "compact",
        "group": "多选能力"
    }
] as const satisfies readonly ComponentDemoRecord[];
