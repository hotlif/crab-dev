/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "门店通讯录 · 按需加载与远程搜索",
        "description": "先搜索「沈清」或分机「6218」，无需展开门店。清空搜索后可逐层展开，或直接定位值班经理。示例用内存模拟服务端，下面显示实际请求次数。",
        "learning": {
            "components": [
                "TreePro",
                "Button"
            ],
            "props": [
                "tree",
                "dataSource",
                "searchPlaceholder",
                "showLine",
                "height",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from \"@crab-dev/rc-tree-pro\";\n\nconst directory: TreeRecord[] = [\n    { id: 'east', title: '华东运营中心', hasChildren: true },\n    { id: 'south', title: '华南运营中心', hasChildren: true },\n    { id: 'hz', parentId: 'east', title: '杭州滨江店', hasChildren: true },\n    { id: 'nb', parentId: 'east', title: '宁波东部新城店', hasChildren: true },\n    { id: 'sz', parentId: 'south', title: '深圳南山店', hasChildren: true },\n    { id: 316, parentId: 'hz', title: '沈清 · 值班经理 · 6218' },\n    { id: 511, parentId: 'hz', title: '唐玥 · 收货主管 · 6202' },\n    { id: 221, parentId: 'nb', title: '陈颂 · 店长 · 6530' },\n    { id: 642, parentId: 'sz', title: '林健 · 运营主管 · 7712' },\n];\n\nexport default function Demo() {\n    const tree = useTreePro();\n    const [reads, count] = useCell(0);\n    const [queries, searchCount] = useCell(0);\n    const dataSource = useTreeDataSource\u003cTreeRecord>({\n        async query(parentId, signal) {\n            count(n => n + 1);\n            await new Promise(resolve => setTimeout(resolve, 300));\n            signal.throwIfAborted();\n            return directory.filter(row => (row.parentId ?? null) === parentId);\n        },\n        async search(keyword, signal) {\n            searchCount(n => n + 1);\n            await new Promise(resolve => setTimeout(resolve, 200));\n            signal.throwIfAborted();\n            const ids = new Set(directory.filter(row => row.title.includes(keyword)).map(row => row.id));\n            for (const id of ids) {\n                const parent = directory.find(row => row.id === id)?.parentId;\n                if (parent != null) ids.add(parent);\n            }\n            return directory.filter(row => ids.has(row.id));\n        },\n    });\n    return \u003csection>\n        \u003cTreePro tree={tree} dataSource={dataSource} searchPlaceholder=\"姓名、分机或门店\" showLine height={224} />\n        \u003coutput>{() => dataSource.searching ? '正在查询通讯录…' : dataSource.keyword && !dataSource.nodes.length\n            ? '未找到相关门店或员工' : '目录请求 ' + reads() + ' 次 · 搜索 ' + queries() + ' 次'}\u003c/output>\n        \u003cdiv>\u003cButton onClick={() => void tree.locate(['east', 'hz', 316])}>定位值班经理\u003c/Button>\u003c/div>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-tree-pro/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-tree-pro/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/editor.demo.tsx",
        "title": "项目资料 · 新增、改名与删除",
        "description": "双击名称进入编辑，回车保存，Esc 取消。选中草稿可以删除，归档资料只读。操作仅影响当前示例。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TreePro"
            ],
            "props": [
                "types",
                "onClick",
                "disabled",
                "tree",
                "dataSource",
                "editable",
                "height"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from \"@crab-dev/rc-tree-pro\";\n\nexport default function Demo() {\n    const tree = useTreePro();\n    const source = useTreeDataSource\u003cTreeRecord>([\n        { id: 'archive', title: '消防验收回执.pdf', disabled: true },\n        { id: 1, title: '滨江店开业清单', dataType: 'draft' },\n        { id: 2, title: '夜间施工安排', dataType: 'draft' },\n    ]);\n    let next = 3;\n    return \u003cDataType types={[{ name: 'draft', editor: LineEdit, extensions: {\n        tree: { render: row => \u003cspan>{row.title} · 草稿\u003c/span> },\n    } }]}>\n        \u003csection>\n            \u003cButton onClick={async () => {\n                const id = next++;\n                if (await source.insert({ id, title: '交接记录 ' + id, dataType: 'draft' })) tree.select([id]);\n            }}>新增交接记录\u003c/Button>\n            \u003cButton disabled={!tree.selectedKeys.length} onClick={async () => {\n                if (await source.remove(tree.selectedKeys[0])) tree.select([]);\n            }}>删除草稿\u003c/Button>\n            \u003cTreePro tree={tree} dataSource={source} editable height={200} />\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-tree-pro/workbench/?__wake_demo=docs%2Fdemos%2Feditor.demo.tsx",
        "workbenchPath": "/components/rc-tree-pro/workbench/#/components/docs%2Fdemos%2Feditor.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/permissions.demo.tsx",
        "title": "仓库权限 · 勾选与回填",
        "description": "按岗位预填收货员权限，再手动调整。已锁定的财务权限无法勾选。这里一次加载整份权限配置。",
        "learning": {
            "components": [
                "Button",
                "TreePro"
            ],
            "props": [
                "onClick",
                "tree",
                "dataSource",
                "checkable",
                "height"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from \"@crab-dev/rc-tree-pro\";\n\nexport default function Demo() {\n    const tree = useTreePro();\n    const source = useTreeDataSource\u003cTreeRecord>(async () => [\n        { id: 'in', title: '入库作业' },\n        { id: 'check', parentId: 'in', title: '核对送货单' },\n        { id: 'stock', parentId: 'in', title: '登记实收数量' },\n        { id: 'return', parentId: 'in', title: '审批退货' },\n        { id: 'finance', title: '供应商结算', disabled: true },\n    ]);\n    return \u003csection>\n        \u003cButton onClick={async () => {\n            await tree.expand('in');\n            tree.check(['check', 'stock']);\n        }}>套用收货员权限\u003c/Button>\n        \u003cButton onClick={() => tree.check([])}>清空\u003c/Button>\n        \u003cTreePro tree={tree} dataSource={source} checkable height={200} />\n        \u003coutput>{() => tree.checkedKeys.map(id => tree.getNode(id)?.title).join('、') || '暂未分配权限'}\u003c/output>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-tree-pro/workbench/?__wake_demo=docs%2Fdemos%2Fpermissions.demo.tsx",
        "workbenchPath": "/components/rc-tree-pro/workbench/#/components/docs%2Fdemos%2Fpermissions.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/sort.demo.tsx",
        "title": "商城导航 · 拖拽排序与保存",
        "description": "用手柄调整频道顺序，拖到目录中央可移入子层。也可以聚焦手柄，按空格、方向键、回车。模拟保存失败后再次拖动，确认原顺序仍在。",
        "learning": {
            "components": [
                "TreePro",
                "Button"
            ],
            "props": [
                "dataSource",
                "draggable",
                "showLine",
                "height",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport TreePro, { useTreeDataSource, type TreeRecord } from \"@crab-dev/rc-tree-pro\";\n\nexport default function Demo() {\n    let channels: TreeRecord[] = [\n        { id: 'fresh', title: '当季鲜果', hasChildren: true },\n        { id: 'bakery', title: '烘焙早餐', hasChildren: true },\n        { id: 'drink', title: '咖啡与茶饮', hasChildren: true },\n        { id: 'sale', title: '临期折扣' },\n        { id: 'peach', title: '阳山水蜜桃', parentId: 'fresh' },\n        { id: 'grape', title: '阳光玫瑰', parentId: 'fresh' },\n        { id: 'toast', title: '全麦吐司', parentId: 'bakery' },\n        { id: 'tea', title: '冷泡茶', parentId: 'drink' },\n    ];\n    const [reject, setReject] = useCell(false);\n    const [message, setMessage] = useCell('拖动后自动保存到本次演示');\n    const source = useTreeDataSource\u003cTreeRecord>({\n        query: async parent => channels.filter(row => (row.parentId ?? null) === parent),\n        async move({ id, targetId, position, parentId }) {\n            await new Promise(resolve => setTimeout(resolve, 350));\n            if (reject()) {\n                setReject(false);\n                throw new Error('发布窗口已关闭，排序未保存');\n            }\n            const item = channels.find(row => row.id === id)!;\n            channels = channels.filter(row => row.id !== id);\n            const at = position === 'inside' ? channels.length : channels.findIndex(row => row.id === targetId) + Number(position === 'after');\n            channels.splice(at, 0, { ...item, parentId });\n            setMessage('已保存「' + item.title + '」的新位置');\n        },\n    });\n    return \u003csection>\n        \u003cTreePro dataSource={source} draggable showLine height={240} />\n        \u003coutput>{() => source.saving ? '正在保存…' : reject() ? '下次排序将被拒绝' : source.error ? '保留原顺序' : message()}\u003c/output>\n        \u003cdiv>\u003cButton onClick={() => setReject(true)}>模拟保存失败\u003c/Button>\n            \u003cButton onClick={() => void source.reload()}>重新读取\u003c/Button>\u003c/div>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-tree-pro/workbench/?__wake_demo=docs%2Fdemos%2Fsort.demo.tsx",
        "workbenchPath": "/components/rc-tree-pro/workbench/#/components/docs%2Fdemos%2Fsort.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/virtual.demo.tsx",
        "title": "档案库 · 百万份凭证按需定位",
        "description": "按 1,000 个档案箱、每箱 1,000 份凭证模拟档案索引。跳到末箱最后一份时，只读取箱目录和该箱清单。可输入完整凭证号，例如 P-0482-0396。",
        "learning": {
            "components": [
                "Button",
                "TreePro"
            ],
            "props": [
                "onClick",
                "tree",
                "dataSource",
                "height",
                "searchPlaceholder"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from \"@crab-dev/rc-tree-pro\";\n\nconst number = (value: number) => String(value).padStart(4, '0');\n\nconst box = (id: number) => ({ id, title: '财务档案箱 ' + number(id), hasChildren: true });\n\nfunction receipt(parentId: number, sequence: number) {\n    const id = 'P-' + number(parentId) + '-' + number(sequence);\n    return { id, parentId, title: '记账凭证 ' + id };\n}\n\nexport default function Demo() {\n    const tree = useTreePro();\n    const source = useTreeDataSource\u003cTreeRecord>({\n        query: async parent => Array.from({ length: 1000 }, (_, i) =>\n            parent == null ? box(i + 1) : receipt(Number(parent), i + 1)),\n        async search(term) {\n            const match = /^P-(\\d{4})-(\\d{4})$/i.exec(term);\n            if (!match) return [];\n            const parent = Number(match[1]);\n            const sequence = Number(match[2]);\n            if (!parent || !sequence || parent > 1000 || sequence > 1000) return [];\n            return [box(parent), receipt(parent, sequence)];\n        },\n    });\n    return \u003csection>\n        \u003cButton onClick={() => void tree.locate([1000, 'P-1000-1000'])}>定位末份凭证\u003c/Button>\n        \u003cButton onClick={() => void tree.locate([482, 'P-0482-0396'])}>抽查第 482 箱\u003c/Button>\n        \u003cButton onClick={() => void tree.locate([1])}>返回首箱\u003c/Button>\n        \u003cTreePro tree={tree} dataSource={source} height={288} searchPlaceholder=\"完整凭证号\" />\n        \u003coutput>{() => source.keyword && !source.nodes.length ? '未找到凭证' : '当前数据集 ' + source.nodes.length + ' 条'}\u003c/output>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-tree-pro/workbench/?__wake_demo=docs%2Fdemos%2Fvirtual.demo.tsx",
        "workbenchPath": "/components/rc-tree-pro/workbench/#/components/docs%2Fdemos%2Fvirtual.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
