/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "嵌套路由",
        "description": "使用独立的 iframe History 演示嵌套页面、动态参数、搜索参数与后退导航",
        "learning": {
            "components": [
                "NavLink",
                "Outlet",
                "Router"
            ],
            "props": [
                "to",
                "end",
                "context",
                "routes",
                "window"
            ],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Router, { NavLink, Outlet, useNavigate, useLocation, useParams, useSearchParams, type RouteObject } from \"@crab-dev/rc-router\";\n\nfunction Layout() {\n    const navigate = useNavigate();\n    const location = useLocation();\n    return (\n        \u003csection>\n            \u003cnav aria-label=\"示例导航\">\n                \u003cNavLink to=\"/\" end>\n                    首页\n                \u003c/NavLink>{' '}\n                \u003cNavLink to=\"/users/42\">用户\u003c/NavLink>{' '}\n                \u003cNavLink to=\"/search\">搜索参数\u003c/NavLink>\n            \u003c/nav>\n            \u003cbutton type=\"button\" disabled={location.key === 'default'} onClick={() => navigate(-1)}>\n                后退\n            \u003c/button>\n            \u003cOutlet context=\"来自布局的上下文\" />\n        \u003c/section>\n    );\n}\n\nfunction UserPage() {\n    const { id } = useParams\u003c'id'>();\n    return \u003cp>当前用户：{id}\u003c/p>;\n}\n\nfunction SearchPage() {\n    const [params, setParams] = useSearchParams({ tab: 'overview' });\n    return (\n        \u003cp>\n            当前标签：{params.get('tab') ?? 'overview'}{' '}\n            \u003cbutton type=\"button\" onClick={() => setParams({ tab: 'activity' })}>\n                切换到活动\n            \u003c/button>\n        \u003c/p>\n    );\n}\n\nconst routes: RouteObject[] = [\n    {\n        path: '/',\n        Component: Layout,\n        children: [\n            { index: true, element: \u003cp>请选择一个示例页面。\u003c/p> },\n            { path: 'users/:id', Component: UserPage },\n            { path: 'search', Component: SearchPage },\n            { path: '*', element: \u003cp>页面不存在，返回首页。\u003c/p> },\n        ],\n    },\n];\n\nfunction BasicDemo() {\n    const [routerWindow, setRouterWindow] = useState\u003cWindow | null>(null);\n\n    return (\n        \u003c>\n            \u003ciframe\n                hidden\n                title=\"Router 示例的独立 History\"\n                src=\"./history-frame.html\"\n                onLoad={(event) => {\n                    const target = event.currentTarget.contentWindow;\n                    if (!target) return;\n                    // Wake copies public/history-frame.html into the workbench.\n                    // A loaded same-origin HTTP document preserves same-document\n                    // history traversal; about:blank and document.open do not.\n                    target.history.replaceState(null, '', '/');\n                    setRouterWindow(target);\n                }}\n            />\n            {routerWindow === null ? null : (\n                \u003cRouter routes={routes} window={routerWindow} />\n            )}\n        \u003c/>\n    );\n}\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-router/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-router/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/workflow.demo.tsx",
        "title": "工作区离开确认与错误恢复",
        "description": "父布局读取页面元数据，保存失败保留草稿，错误页面不影响导航",
        "learning": {
            "components": [
                "Link",
                "Outlet",
                "LineEdit",
                "Button",
                "Router"
            ],
            "props": [
                "to",
                "aria-label",
                "value",
                "onValueChange",
                "disabled",
                "onClick",
                "routes",
                "window"
            ],
            "events": [
                "onValueChange",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Router, { Link, Outlet, useBlocker, useMatches, useSearchParams, type RouteErrorBoundaryProps, type RouteObject } from \"@crab-dev/rc-router\";\n\ninterface PageHandle { title: string }\n\nfunction Layout() {\n    const matches = useMatches\u003cPageHandle>();\n    return \u003csection>\n        \u003ch3>{matches.at(-1)?.handle?.title ?? '工作区'}\u003c/h3>\n        \u003cnav aria-label=\"工作区导航\">\u003cLink to=\"/\">概览\u003c/Link>{' '}\u003cLink to=\"/edit?workspace=demo\">编辑草稿\u003c/Link>{' '}\u003cLink to=\"/broken\">失败页面\u003c/Link>\u003c/nav>\n        \u003cOutlet />\n    \u003c/section>;\n}\n\nfunction Editor() {\n    const [draft, setDraft] = useState('初始草稿');\n    const [saved, setSaved] = useState('初始草稿');\n    const [error, setError] = useState('');\n    const [saving, setSaving] = useState(false);\n    const [params] = useSearchParams();\n    const blocker = useBlocker(({ currentLocation, nextLocation }) =>\n        draft !== saved && currentLocation.pathname !== nextLocation.pathname,\n    );\n    async function saveAndLeave(fail: boolean) {\n        setSaving(true);\n        setError('');\n        try {\n            // This self-contained demo simulates a save; replace with the app API.\n            await Promise.resolve();\n            if (fail) throw new Error('保存失败，草稿仍保留，可重试或取消离开。');\n            setSaved(draft);\n            if (blocker.state === 'blocked') blocker.proceed();\n        } catch (reason) {\n            setError(reason instanceof Error ? reason.message : '保存失败');\n        } finally {\n            setSaving(false);\n        }\n    }\n    return \u003csection>\n        \u003cp>工作区：{params.get('workspace')}。修改草稿后点击概览，检查离开确认。\u003c/p>\n        \u003cLineEdit aria-label=\"工作区草稿\" value={draft} onValueChange={setDraft} />\n        {error && \u003cp role=\"alert\">{error}\u003c/p>}\n        {blocker.state === 'blocked' && \u003csection aria-label=\"未保存草稿\" aria-live=\"polite\">\n            \u003cp>草稿未保存，即将前往 {blocker.location.pathname}。\u003c/p>\n            \u003cButton disabled={saving} onClick={blocker.reset}>继续编辑\u003c/Button>{' '}\n            \u003cButton disabled={saving} onClick={() => saveAndLeave(true)}>模拟保存失败\u003c/Button>{' '}\n            \u003cButton disabled={saving} onClick={() => saveAndLeave(false)}>保存并离开\u003c/Button>\n        \u003c/section>}\n    \u003c/section>;\n}\n\nfunction BrokenPage(): never { throw new Error('示例页面发生渲染错误。'); }\n\nfunction PageError({ error }: RouteErrorBoundaryProps) {\n    return \u003csection role=\"alert\">\u003cp>{error instanceof Error ? error.message : '页面失败'}\u003c/p>\n        \u003cp>导航仍可使用，返回概览后可继续编辑。\u003c/p>\u003cLink to=\"/\">返回概览\u003c/Link>\u003c/section>;\n}\n\nconst routes: RouteObject\u003cPageHandle>[] = [{\n    id: 'workspace', Component: Layout, children: [\n        { id: 'home', path: '/', handle: { title: '工作区概览' }, element: \u003cp>编辑草稿演示导航阻断；失败页面演示局部错误恢复。\u003c/p> },\n        { id: 'editor', path: '/edit', handle: { title: '编辑器' }, Component: Editor },\n        { id: 'broken', path: '/broken', handle: { title: '错误隔离' }, Component: BrokenPage, ErrorBoundary: PageError },\n    ],\n}];\n\nexport default function WorkflowDemo() {\n    const [routerWindow, setRouterWindow] = useState\u003cWindow | null>(null);\n    return \u003c>\n        \u003ciframe hidden title=\"工作区示例的独立 History\" src=\"./history-frame.html\" onLoad={event => {\n            const target = event.currentTarget.contentWindow;\n            if (!target) return;\n            target.history.replaceState(null, '', '/');\n            setRouterWindow(target);\n        }} />\n        {routerWindow && \u003cRouter routes={routes} window={routerWindow} />}\n    \u003c/>;\n}\n",
        "previewPath": "/components/rc-router/workbench/?__wake_demo=docs%2Fdemos%2Fworkflow.demo.tsx",
        "workbenchPath": "/components/rc-router/workbench/#/components/docs%2Fdemos%2Fworkflow.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
