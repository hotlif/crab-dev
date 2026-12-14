/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "基础用法",
        "description": "基础的垂直菜单，支持展开/收起子菜单和选中菜单项",
        "learning": {
            "components": [
                "RcMenu"
            ],
            "props": [
                "mode",
                "selectedKeys",
                "onSelectedKeysChange",
                "openKeys",
                "onOpenKeysChange",
                "items"
            ],
            "events": [
                "onSelectedKeysChange",
                "onOpenKeysChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { type Key, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport RcMenu, { MenuItemType } from \"@crab-dev/rc-menu\";\n\nconst BasicDemo = () => {\n    const [selectKeys, setSelectKeys] = useState\u003cKey[]>([]);\n    const [openKeys, setOpenKeys] = useState\u003cKey[]>([1]);\n\n    return (\n        \u003cdiv\n            className={css`\n                display: flex;\n                gap: 1rem;\n            `}\n        >\n            \u003cRcMenu\n                style={{ width: '250px' }}\n                mode=\"vertical\"\n                selectedKeys={selectKeys}\n                onSelectedKeysChange={(selectedKeys) => {\n                    setSelectKeys(selectedKeys);\n                }}\n                openKeys={openKeys}\n                onOpenKeysChange={setOpenKeys}\n                items={[\n                    {\n                        type: MenuItemType.Item,\n                        key: 1,\n                        title: \"人员信息\",\n                        children: [\n                            {\n                                type: MenuItemType.Item,\n                                key: 21,\n                                title: \"用户调整\",\n                            },\n                            {\n                                type: MenuItemType.Item,\n                                key: 22,\n                                title: \"用户删除\",\n                            },\n                        ],\n                    },\n                    {\n                        type: MenuItemType.Item,\n                        key: 11,\n                        title: \"系统管理\",\n                        children: [\n                            {\n                                type: MenuItemType.Item,\n                                key: 12,\n                                title: \"菜单维护\",\n                            },\n                            {\n                                type: MenuItemType.Item,\n                                key: 13,\n                                title: \"数据字典维护\",\n                            },\n                        ],\n                    },\n                ]}\n            />\n        \u003c/div>\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-menu/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-menu/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/commands.demo.tsx",
        "title": "设备命令与二级菜单",
        "description": "打开设备操作，用方向键进入导出命令。归档命令因权限不足不可执行。",
        "learning": {
            "components": [
                "CommandMenu",
                "Button"
            ],
            "props": [
                "label",
                "groups",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport { CommandMenu } from \"@crab-dev/rc-menu\";\n\nconst demo = css`display: grid; gap: 0.5rem; justify-items: start; inline-size: min(100%, 22rem);`;\n\nexport default function CommandMenuDemo() {\n    const [output, setOutput] = useState('准备操作');\n    return \u003cdiv className={demo}>\n        \u003cCommandMenu label=\"设备操作\" groups={[\n            { label: '巡检', items: [\n                { id: 'details', label: '查看状态', onSelect: () => setOutput('设备运行正常') },\n                { id: 'export', label: '导出记录', items: [\n                    { id: 'csv', label: '下载 CSV', onSelect: () => setOutput('已生成 CSV') },\n                    { id: 'pdf', label: '下载 PDF', onSelect: () => setOutput('已生成 PDF') },\n                ] },\n            ] },\n            { label: '管理', items: [\n                { id: 'archive', label: '归档设备', disabled: true, onSelect: () => setOutput('已归档') },\n            ] },\n        ]} />\n        \u003cButton appearance=\"text\" onClick={() => setOutput('准备操作')}>重置结果\u003c/Button>\n        \u003coutput>{output}\u003c/output>\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-menu/workbench/?__wake_demo=docs%2Fdemos%2Fcommands.demo.tsx",
        "workbenchPath": "/components/rc-menu/workbench/#/components/docs%2Fdemos%2Fcommands.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/group.demo.tsx",
        "title": "分组菜单",
        "description": "使用 `ItemGroup` 类型对菜单项进行分组",
        "learning": {
            "components": [
                "RcMenu"
            ],
            "props": [
                "mode",
                "selectedKeys",
                "onSelectedKeysChange",
                "openKeys",
                "onOpenKeysChange",
                "items"
            ],
            "events": [
                "onSelectedKeysChange",
                "onOpenKeysChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { type Key, useState } from \"@crab-dev/aot-dom\";\nimport RcMenu, { MenuItemType } from \"@crab-dev/rc-menu\";\n\nconst GroupDemo = () => {\n    const [selectKeys, setSelectKeys] = useState\u003cKey[]>([]);\n    const [openKeys, setOpenKeys] = useState\u003cKey[]>([1, 11]);\n\n    return (\n        \u003cRcMenu\n            style={{ width: '250px' }}\n            mode=\"vertical\"\n            selectedKeys={selectKeys}\n            onSelectedKeysChange={(selectedKeys) => {\n                setSelectKeys(selectedKeys);\n            }}\n            openKeys={openKeys}\n            onOpenKeysChange={setOpenKeys}\n            items={[\n                {\n                    type: MenuItemType.Item,\n                    key: 1,\n                    title: \"人员信息\",\n                    children: [\n                        {\n                            type: MenuItemType.ItemGroup,\n                            key: 2,\n                            title: \"用户管理\",\n                            children: [\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 21,\n                                    title: \"用户调整\",\n                                },\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 22,\n                                    title: \"用户删除\",\n                                },\n                            ],\n                        },\n                        {\n                            type: MenuItemType.ItemGroup,\n                            key: 3,\n                            title: \"角色管理\",\n                            children: [\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 31,\n                                    title: \"人员角色\",\n                                },\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 32,\n                                    title: \"系统角色\",\n                                },\n                            ],\n                        },\n                    ],\n                },\n                {\n                    type: MenuItemType.Item,\n                    key: 11,\n                    title: \"系统管理\",\n                    children: [\n                        {\n                            type: MenuItemType.Item,\n                            key: 12,\n                            title: \"菜单维护\",\n                            children: [\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 121,\n                                    title: \"菜单新增\",\n                                },\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 122,\n                                    title: \"菜单编辑\",\n                                },\n                                {\n                                    type: MenuItemType.Item,\n                                    key: 123,\n                                    title: \"菜单删除\",\n                                },\n                            ],\n                        },\n                        {\n                            type: MenuItemType.Item,\n                            key: 13,\n                            title: \"数据字典维护\",\n                        },\n                    ],\n                },\n            ]}\n        />\n    );\n};\n\nexport default GroupDemo;\n",
        "previewPath": "/components/rc-menu/workbench/?__wake_demo=docs%2Fdemos%2Fgroup.demo.tsx",
        "workbenchPath": "/components/rc-menu/workbench/#/components/docs%2Fdemos%2Fgroup.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/horizontal.demo.tsx",
        "title": "水平模式",
        "description": "水平菜单支持图标与子菜单分组；切换方向后，图标间距与分组缩进跟随文字起点。",
        "learning": {
            "components": [
                "RcMenu"
            ],
            "props": [
                "mode",
                "selectedKeys",
                "onSelectedKeysChange",
                "openKeys",
                "onOpenKeysChange",
                "items"
            ],
            "events": [
                "onSelectedKeysChange",
                "onOpenKeysChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { type Key, useState } from \"@crab-dev/aot-dom\";\nimport RcMenu, { MenuItemType } from \"@crab-dev/rc-menu\";\n\nconst NavigationIcon = () => (\n    \u003csvg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"1.5\" aria-hidden=\"true\">\n        \u003crect x=\"4\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\" />\n        \u003crect x=\"14\" y=\"4\" width=\"6\" height=\"6\" rx=\"1\" />\n        \u003crect x=\"4\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\" />\n        \u003crect x=\"14\" y=\"14\" width=\"6\" height=\"6\" rx=\"1\" />\n    \u003c/svg>\n);\n\nconst HorizontalDemo = () => {\n    const [selectKeys, setSelectKeys] = useState\u003cKey[]>([]);\n    const [openKeys, setOpenKeys] = useState\u003cKey[]>([]);\n\n    return (\n        \u003cRcMenu\n            mode=\"horizontal\"\n            selectedKeys={selectKeys}\n            onSelectedKeysChange={(selectedKeys) => {\n                setSelectKeys(selectedKeys);\n            }}\n            openKeys={openKeys}\n            onOpenKeysChange={setOpenKeys}\n            items={[\n                {\n                    type: MenuItemType.Item,\n                    key: 1,\n                    title: \"首页\",\n                    icon: \u003cNavigationIcon />,\n                },\n                {\n                    type: MenuItemType.Item,\n                    key: 2,\n                    title: \"用户管理\",\n                    icon: \u003cNavigationIcon />,\n                    children: [\n                        {\n                            type: MenuItemType.ItemGroup,\n                            key: 'accounts',\n                            title: \"账户管理\",\n                            icon: \u003cNavigationIcon />,\n                            children: [\n                                { type: MenuItemType.Item, key: 21, title: \"用户列表\", icon: \u003cNavigationIcon /> },\n                                { type: MenuItemType.Item, key: 22, title: \"角色管理\", icon: \u003cNavigationIcon /> },\n                            ],\n                        },\n                    ],\n                },\n                {\n                    type: MenuItemType.Item,\n                    key: 3,\n                    title: \"系统设置\",\n                    icon: \u003cNavigationIcon />,\n                    children: [\n                        {\n                            type: MenuItemType.Item,\n                            key: 31,\n                            title: \"菜单维护\",\n                        },\n                        {\n                            type: MenuItemType.Item,\n                            key: 32,\n                            title: \"数据字典\",\n                        },\n                    ],\n                },\n            ]}\n        />\n    );\n};\n\nexport default HorizontalDemo;\n",
        "previewPath": "/components/rc-menu/workbench/?__wake_demo=docs%2Fdemos%2Fhorizontal.demo.tsx",
        "workbenchPath": "/components/rc-menu/workbench/#/components/docs%2Fdemos%2Fhorizontal.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    },
    {
        "id": "docs/demos/collapsed.demo.tsx",
        "title": "收起内嵌菜单",
        "description": "通过 inlineCollapsed 收起为图标栏，分别保存内联展开记忆与临时浮层状态；切换模式关闭浮层，展开时恢复原有分支。",
        "learning": {
            "components": [
                "Button",
                "RcMenu"
            ],
            "props": [
                "onClick",
                "aria-pressed",
                "mode",
                "inlineCollapsed",
                "selectedKeys",
                "onSelectedKeysChange",
                "openKeys",
                "onOpenKeysChange",
                "items"
            ],
            "events": [
                "onClick",
                "onSelectedKeysChange",
                "onOpenKeysChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { type Key, useState } from \"@crab-dev/aot-dom\";\nimport { css, cx } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport RcMenu, { MenuItemType } from \"@crab-dev/rc-menu\";\n\nconst containerStyle = css`\n    display: flex;\n    flex-direction: column;\n    gap: ${token.space[\"stack-gap\"]};\n    align-items: flex-start;\n`;\n\nconst menuShellStyle = css`\n    border: 1px solid ${token.color.border.subtle};\n    border-radius: ${token.shape.card};\n    background: ${token.color.surface.content};\n    padding: ${token.space[\"inline-gap\"]};\n    box-sizing: border-box;\n    width: calc(${token.size[\"touch-target\"]} * 5);\n    max-width: 100%;\n    transition: width ${token.motion.interaction};\n    @media (prefers-reduced-motion: reduce) { transition: none; }\n`;\n\nconst collapsedShellStyle = css`width: calc(${token.size[\"touch-target\"]} + ${token.size.icon});`;\n\nconst Dot = () => (\n    \u003cspan\n        aria-hidden\n        className={css`\n            display: inline-block;\n            width: ${token.size.icon};\n            height: ${token.size.icon};\n            border-radius: ${token.shape.full};\n            background: currentColor;\n        `}\n    />\n);\n\nconst CollapsedDemo = () => {\n    const [collapsed, setCollapsed] = useState(false);\n    const [selectKeys, setSelectKeys] = useState\u003cKey[]>([21]);\n    const [inlineOpenKeys, setInlineOpenKeys] = useState\u003cKey[]>([1]);\n    const [popupOpenKeys, setPopupOpenKeys] = useState\u003cKey[]>([]);\n\n    return (\n        \u003cdiv className={containerStyle}>\n            \u003cButton\n                onClick={() => {\n                    setPopupOpenKeys([]);\n                    setCollapsed((v) => !v);\n                }}\n                aria-pressed={collapsed}\n            >\n                {collapsed ? \"展开菜单\" : \"收起菜单\"}\n            \u003c/Button>\n\n            \u003cdiv\n                className={cx(menuShellStyle, collapsed && collapsedShellStyle)}\n            >\n                \u003cRcMenu\n                    mode=\"vertical\"\n                    inlineCollapsed={collapsed}\n                    selectedKeys={selectKeys}\n                    onSelectedKeysChange={(selectedKeys) => setSelectKeys(selectedKeys)}\n                    openKeys={collapsed ? popupOpenKeys : inlineOpenKeys}\n                    onOpenKeysChange={collapsed ? setPopupOpenKeys : setInlineOpenKeys}\n                    items={[\n                        {\n                            type: MenuItemType.Item,\n                            key: 1,\n                            title: \"人员信息\",\n                            icon: \u003cDot />,\n                            children: [\n                                { type: MenuItemType.Item, key: 21, title: \"用户调整\" },\n                                { type: MenuItemType.Item, key: 22, title: \"用户删除\" },\n                            ],\n                        },\n                        {\n                            type: MenuItemType.Item,\n                            key: 11,\n                            title: \"系统管理\",\n                            icon: \u003cDot />,\n                            children: [\n                                { type: MenuItemType.Item, key: 12, title: \"菜单维护\" },\n                                { type: MenuItemType.Item, key: 13, title: \"数据字典维护\" },\n                            ],\n                        },\n                        {\n                            type: MenuItemType.Item,\n                            key: 30,\n                            title: \"工作台\",\n                            icon: \u003cDot />,\n                        },\n                        {\n                            type: MenuItemType.Item,\n                            key: 31,\n                            title: \"消息中心\",\n                            icon: \u003cDot />,\n                        },\n                    ]}\n                />\n            \u003c/div>\n        \u003c/div>\n    );\n};\n\nexport default CollapsedDemo;\n",
        "previewPath": "/components/rc-menu/workbench/?__wake_demo=docs%2Fdemos%2Fcollapsed.demo.tsx",
        "workbenchPath": "/components/rc-menu/workbench/#/components/docs%2Fdemos%2Fcollapsed.demo.tsx",
        "density": "regular",
        "group": "功能演示"
    }
] as const satisfies readonly ComponentDemoRecord[];
