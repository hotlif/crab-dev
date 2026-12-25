/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "静态列与异步加载 · 员工花名册",
        "description": "用 columns 声明固定工号列，useTableDataSource 异步加载 10,000 份员工档案。横向滚动核对部门、职位和入职日期。",
        "learning": {
            "components": [
                "TablePro"
            ],
            "props": [
                "columns",
                "dataSource"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\nfunction employeeAt(index: number) {\n    const teams = [\n        ['研发中心', '前端工程师', '杭州'], ['供应链', '采购专员', '苏州'],\n        ['客户服务', '客户经理', '成都'], ['财务部', '总账会计', '上海'],\n        ['质量部', '测试工程师', '杭州'], ['物流部', '调度专员', '南京'],\n    ];\n    const [department, jobTitle, city] = teams[(index * 5 + Math.floor(index / 17)) % teams.length];\n    const years = (index * 7) % 13;\n    const last = '王李陈张杨赵吴何周孙林顾宋徐刘郑许钱沈陆';\n    const first = ['欣怡', '明哲', '晓彤', '航', '子涵', '雨晴', '宁', '博文', '思远', '静', '天宇', '晨曦', '凯'];\n    return {\n        id: String(index + 1),\n        dataRef: {\n            employeeNo: 'EMP-' + String(index + 1).padStart(6, '0'),\n            name: last[index % last.length] + first[(index * 3) % first.length],\n            department, jobTitle, city,\n            age: 22 + years + index % 11,\n            salary: 8500 + years * 1200 + (index * 31 % 43) * 100,\n            hireDate: new Date(Date.UTC(2025 - years, index % 12, index % 28 + 1)).toISOString().slice(0, 10),\n        },\n    };\n}\n\ninterface EmployeeRow extends Row {\n    dataRef: {\n        employeeNo: string;\n        name: string;\n        department: string;\n        jobTitle: string;\n        city: string;\n        age: number;\n        salary: number;\n        hireDate: string;\n    };\n}\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.employeeNo\", title: \"工号\",    dataType: \"text\",   width: 140, fixed: \"left\" },\n    { name: \"$.name\",       title: \"姓名\",    dataType: \"text\",   width: 120 },\n    { name: \"$.department\", title: \"部门\",    dataType: \"text\",   width: 140 },\n    { name: \"$.jobTitle\",   title: \"职位\",    dataType: \"text\",   width: 180 },\n    { name: \"$.city\",       title: \"城市\",    dataType: \"text\",   width: 120 },\n    { name: \"$.age\",        title: \"年龄\",    dataType: \"number\", width: 80,  align: \"right\" },\n    { name: \"$.salary\",     title: \"月薪（元）\", dataType: \"number\", width: 140, align: \"right\" },\n    { name: \"$.hireDate\",   title: \"入职日期\", dataType: \"text\",   width: 140 },\n];\n\nconst ROWS: EmployeeRow[] = Array.from({ length: 10_000 }, (_, i) => employeeAt(i));\n\nconst loadRows = (): Promise\u003cEmployeeRow[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(ROWS), 400));\n\nconst containerStyle = css`\n    width: 100%;\n    height: 360px;\n`;\n\nconst BasicDemo = () => {\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cTablePro\u003cEmployeeRow>\n            className={containerStyle}\n            columns={COLUMNS}\n            dataSource={dataSource}\n        />\n    );\n};\n\nexport default BasicDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": "数据加载与后端列配置"
    },
    {
        "id": "docs/demos/schema.demo.tsx",
        "title": "异步列 · 发货与对账",
        "description": "同一批 10,000 张订单，仓库核对收件人，财务核对到账金额。切换视图时只替换列加载函数。展开下方的 JSON 查看服务端返回的原始列定义。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "onClick",
                "columns",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\n\nconst order = { name: 'no', title: '订单号', dataType: 'text', width: 152 };\n\nconst shipping: ProtocolColumnType[] = [\n    order,\n    { name: 'delivery.name', title: '收件人', dataType: 'text', width: 112 },\n    { name: 'delivery.station', title: '自提点', dataType: 'text', width: 182 },\n];\n\nconst billing: ProtocolColumnType[] = [\n    order,\n    { name: 'payment', title: '收款明细', children: [\n        { name: 'paid', title: '实收金额（元）', dataType: 'number', align: 'right', width: 160 },\n        { name: 'channel', title: '入账渠道', dataType: 'text', width: 140 },\n    ] },\n];\n\nconst loadShipping = async () => structuredClone(shipping);\n\nconst loadBilling = async () => structuredClone(billing);\n\nexport default function Demo() {\n    const [finance, switchView] = useCell(false);\n    const source = useTableDataSource([\n        { id: 21, dataRef: { no: 'SO-0621-17', delivery: { name: '程女士', station: '江南大道店' }, paid: 368, channel: '微信支付' } },\n        { id: 22, dataRef: { no: 'SO-0621-19', delivery: { name: '徐先生', station: '滨盛路店' }, paid: 1590, channel: '企业转账' } },\n        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 23 + i, dataRef: {\n            no: 'SO-0621-' + (20 + i),\n            delivery: { name: ['范女士', '赵先生', '胡女士', '郑先生'][i % 4],\n                station: ['东信大道店', '文一路店', '庆春路店'][i % 3] },\n            paid: (1 + i % 9) * [69, 128, 256, 89, 395][i % 5],\n            channel: i % 3 ? '微信支付' : '企业转账',\n        } })),\n    ]);\n    return \u003csection style={{ minWidth: 0, width: '100%' }}>\n        \u003cButton onClick={() => switchView(!finance())}>{() => finance() ? '切换为发货视图' : '切换为财务视图'}\u003c/Button>\n        \u003cTablePro columns={finance() ? loadBilling : loadShipping} dataSource={source}\n            style={{ width: '100%', height: '340px', marginBlock: '12px' }} />\n        \u003cdetails>\u003csummary>查看列 JSON\u003c/summary>\n            \u003cpre style={{ overflow: 'auto' }}>{() => JSON.stringify(finance() ? billing : shipping, null, 2)}\u003c/pre>\n        \u003c/details>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fschema.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fschema.demo.tsx",
        "density": "regular",
        "group": "数据加载与后端列配置"
    },
    {
        "id": "docs/demos/data-type.demo.tsx",
        "title": "DataType 自定义渲染 · 万笔订阅订单",
        "description": "通过 DataType 为不同 dataType 注入自定义渲染器，实现状态标签、金额格式化和日期格式化等效果。",
        "learning": {
            "components": [
                "Tag",
                "DataType",
                "TablePro"
            ],
            "props": [
                "size",
                "color",
                "types",
                "columns",
                "dataSource"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { css } from \"@crab-dev/css\";\nimport Tag from \"@crab-dev/rc-tag\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\ninterface OrderRow extends Row {\n    dataRef: {\n        orderNo:     string;\n        customer:    string;\n        product:     string;\n        amount:      number;\n        status:      string;\n        createdAt:   string;\n    };\n}\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.orderNo\",   title: \"订单编号\", dataType: \"text\",     width: 160, fixed: \"left\" },\n    { name: \"$.customer\",  title: \"客户名称\", dataType: \"text\",     width: 160 },\n    { name: \"$.product\",   title: \"产品\",    dataType: \"text\",     width: 200 },\n    { name: \"$.amount\",    title: \"金额\",    dataType: \"currency\", width: 140, align: \"right\" },\n    { name: \"$.status\",    title: \"状态\",    dataType: \"status\",   width: 110, align: \"center\" },\n    { name: \"$.createdAt\", title: \"下单日期\", dataType: \"date\",     width: 140 },\n];\n\nconst STATUSES = [\"待确认\", \"处理中\", \"已完成\", \"已取消\"];\n\nconst PRODUCTS = [\"企业版 SaaS\", \"数据分析平台\", \"云存储套餐\", \"API 调用包\", \"技术支持服务\"];\n\nconst CUSTOMERS = [\"北京科技有限公司\", \"上海信息系统公司\", \"广州数字科技\", \"深圳创新集团\", \"杭州互联网有限公司\"];\n\nconst ROWS: OrderRow[] = Array.from({ length: 10_000 }, (_, index) => ({\n    id: String(index + 1),\n    dataRef: {\n        orderNo:   `ORD-2024-${String(index + 1).padStart(5, \"0\")}`,\n        customer:  CUSTOMERS[Math.floor(index / 7) % CUSTOMERS.length],\n        product:   PRODUCTS[index % PRODUCTS.length],\n        amount:    [3600, 12500, 680, 1200, 2600][index % PRODUCTS.length] * (1 + index % 12),\n        status:    STATUSES[index % STATUSES.length],\n        createdAt: `2024-${String((index % 12) + 1).padStart(2, \"0\")}-${String((index % 28) + 1).padStart(2, \"0\")}`,\n    },\n}));\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));\n\nconst loadRows = (): Promise\u003cOrderRow[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(ROWS), 300));\n\nconst STATUS_COLOR_MAP: Record\u003cstring, string> = {\n    \"待确认\": 'warning',\n    \"处理中\": 'primary',\n    \"已完成\": 'success',\n    \"已取消\": 'error',\n};\n\nconst dataTypes: DataTypeItem\u003cOrderRow>[] = [\n    {\n        name: \"status\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => {\n                    const status = (row as OrderRow).dataRef.status;\n                    return \u003cTag size=\"small\" color={STATUS_COLOR_MAP[status] ?? 'default'}>{status}\u003c/Tag>;\n                },\n            },\n        },\n    },\n    {\n        name: \"currency\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => {\n                    const value: number = (row as OrderRow).dataRef.amount;\n                    return (\n                        \u003cspan>\n                            {value.toLocaleString(\"zh-CN\", { style: \"currency\", currency: \"CNY\", minimumFractionDigits: 2 })}\n                        \u003c/span>\n                    );\n                },\n            },\n        },\n    },\n    {\n        name: \"date\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => {\n                    const value: string = (row as OrderRow).dataRef.createdAt;\n                    const date = new Date(value);\n                    return (\n                        \u003cspan>\n                            {date.toLocaleDateString(\"zh-CN\", { year: \"numeric\", month: \"2-digit\", day: \"2-digit\" })}\n                        \u003c/span>\n                    );\n                },\n            },\n        },\n    },\n];\n\nconst containerStyle = css`\n    width: 100%;\n    height: 360px;\n`;\n\nconst DataTypeDemo = () => {\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cDataType types={dataTypes}>\n            \u003cTablePro\u003cOrderRow>\n                className={containerStyle}\n                columns={loadColumns}\n                dataSource={dataSource}\n            />\n        \u003c/DataType>\n    );\n};\n\nexport default DataTypeDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fdata-type.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fdata-type.demo.tsx",
        "density": "regular",
        "group": "数据加载与后端列配置"
    },
    {
        "id": "docs/demos/pagination.demo.tsx",
        "title": "服务端分页 · 百万人事档案",
        "description": "跳至第 50,000 页，核对最后一位员工的工号。切换每页条数时，接口根据 page 和 pageSize 只生成当前页，total 保持 100 万。",
        "learning": {
            "components": [
                "TablePro"
            ],
            "props": [
                "columns",
                "dataSource",
                "sideBar",
                "pagination"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport TablePro, { useTableDataSource, type TableQuery, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\nfunction employeeAt(index: number) {\n    const teams = [\n        ['研发中心', '前端工程师', '杭州'], ['供应链', '采购专员', '苏州'],\n        ['客户服务', '客户经理', '成都'], ['财务部', '总账会计', '上海'],\n        ['质量部', '测试工程师', '杭州'], ['物流部', '调度专员', '南京'],\n    ];\n    const [department, jobTitle, city] = teams[(index * 5 + Math.floor(index / 17)) % teams.length];\n    const years = (index * 7) % 13;\n    const last = '王李陈张杨赵吴何周孙林顾宋徐刘郑许钱沈陆';\n    const first = ['欣怡', '明哲', '晓彤', '航', '子涵', '雨晴', '宁', '博文', '思远', '静', '天宇', '晨曦', '凯'];\n    return {\n        id: String(index + 1),\n        dataRef: {\n            employeeNo: 'EMP-' + String(index + 1).padStart(6, '0'),\n            name: last[index % last.length] + first[(index * 3) % first.length],\n            department, jobTitle, city,\n            age: 22 + years + index % 11,\n            salary: 8500 + years * 1200 + (index * 31 % 43) * 100,\n            hireDate: new Date(Date.UTC(2025 - years, index % 12, index % 28 + 1)).toISOString().slice(0, 10),\n        },\n    };\n}\n\ninterface EmployeeRow extends Row {\n    dataRef: {\n        employeeNo: string;\n        name: string;\n        department: string;\n        jobTitle: string;\n        city: string;\n        age: number;\n        salary: number;\n        hireDate: string;\n    };\n}\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.employeeNo\", title: \"工号\",       dataType: \"text\",   width: 140, fixed: \"left\", align: [\"center\", \"left\"] },\n    { name: \"$.name\",       title: \"姓名\",       dataType: \"text\",   width: 120, align: [\"center\", \"left\"] },\n    { name: \"$.department\", title: \"部门\",       dataType: \"text\",   width: 140, align: [\"center\", \"left\"] },\n    { name: \"$.jobTitle\",   title: \"职位\",       dataType: \"text\",   width: 180, align: [\"center\", \"left\"] },\n    { name: \"$.city\",       title: \"城市\",       dataType: \"text\",   width: 120, align: [\"center\", \"left\"] },\n    { name: \"$.age\",        title: \"年龄\",       dataType: \"number\", width: 80,  align: [\"center\", \"right\"] },\n    { name: \"$.salary\",     title: \"月薪（元）\",  dataType: \"number\", width: 140, align: [\"center\", \"right\"] },\n    { name: \"$.hireDate\",   title: \"入职日期\",    dataType: \"text\",   width: 140, align: [\"center\", \"left\"] },\n];\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));\n\nconst total = 1_000_000;\n\nasync function loadRows({ page, pageSize, signal }: TableQuery) {\n    const start = (page - 1) * pageSize;\n    await new Promise(resolve => setTimeout(resolve, 180));\n    signal.throwIfAborted();\n    const rows = [];\n    for (let i = start; i \u003c Math.min(start + pageSize, total); i++) rows.push(employeeAt(i));\n    return { rows, total };\n}\n\nconst containerStyle = css`\n    width: 100%;\n    height: 400px;\n`;\n\nconst PaginationDemo = () => {\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cTablePro\u003cEmployeeRow>\n            className={containerStyle}\n            columns={loadColumns}\n            dataSource={dataSource}\n            sideBar={false}\n            pagination={{\n                defaultPageSize: 20,\n                showSizeChanger: true,\n                showQuickJumper: true,\n                showTotal: true,\n                size: \"small\",\n            }}\n        />\n    );\n};\n\nexport default PaginationDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fpagination.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fpagination.demo.tsx",
        "density": "regular",
        "group": "服务端分页、分块与定位"
    },
    {
        "id": "docs/demos/remote-blocks.demo.tsx",
        "title": "远程分块与排序 · 千万笔配送订单",
        "description": "点击订单编号切换全量排序，再定位末单。输入 ORD-810027 精确查询，清空后恢复全部订单。每块 100 行，金额按件数和单价计算。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "onClick",
                "ref",
                "columns",
                "showSearchBar",
                "rowSelection",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useRef, useState } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type TableBlockQuery, type TableProHandle } from \"@crab-dev/rc-table-pro\";\n\nconst totalOrders = 10_000_000;\n\nconst columns: ProtocolColumnType[] = [\n    { name: '$.order', title: '订单编号', dataType: 'text', width: 160, fixed: 'left', sortable: true },\n    { name: '$.warehouse', title: '仓库', dataType: 'text' },\n    { name: '$.product', title: '商品', dataType: 'text', width: 160 },\n    { name: '$.price', title: '单价（元）', dataType: 'number', align: 'right', width: 110 },\n    { name: '$.amount', title: '金额（元）', dataType: 'number', align: 'right', width: 125 },\n    { name: '$.items', title: '商品件数', dataType: 'number', align: 'right', width: 120 },\n];\n\nconst catalog = [\n    { product: '工业交换机', price: 1280 },\n    { product: '光纤模块', price: 186 },\n    { product: '导轨式电源', price: 325 },\n    { product: '屏蔽网线', price: 39 },\n];\n\nfunction RemoteBlocksDemo() {\n    const table = useRef\u003cTableProHandle>(null);\n    const [requests, setRequests] = useState(0);\n\n    async function request({ startIndex, endIndex, sort, keyword, signal }: TableBlockQuery) {\n        setRequests(count => count + 1);\n        await new Promise\u003cvoid>((resolve, reject) => {\n            signal.throwIfAborted();\n            const abort = () => {\n                clearTimeout(timer);\n                reject(signal.reason);\n            };\n            const timer = setTimeout(() => {\n                signal.removeEventListener('abort', abort);\n                resolve();\n            }, 200);\n            signal.addEventListener('abort', abort, { once: true });\n        });\n        const term = keyword?.trim();\n        const matchingId = term ? Number(term.replace(/^ORD-/, '')) : undefined;\n        const total = matchingId === undefined\n            ? totalOrders\n            : Number(Number.isInteger(matchingId) && matchingId >= 1 && matchingId \u003c= totalOrders);\n        const rows = Array.from({ length: Math.max(0, Math.min(endIndex, total) - startIndex) }, (_, offset) => {\n            const index = startIndex + offset;\n            const id = matchingId ?? (sort[0]?.direction === 'desc' ? totalOrders - index : index + 1);\n            const product = catalog[(id * 7) % catalog.length];\n            const items = (id * 13) % 31 + 1;\n            const warehouse = ['杭州余杭仓', '上海嘉定仓', '南京江宁仓'][id % 3];\n            return {\n                id,\n                dataRef: { order: `ORD-${id}`, warehouse, ...product, items, amount: items * product.price },\n            };\n        });\n        return { total, rows };\n    }\n\n    function jump(index: number) {\n        void table.current?.scrollToRowIndex(index, { align: 'center' }).catch(error => {\n            if (error instanceof Error && error.name === 'AbortError') return;\n            throw error;\n        });\n    }\n\n    const dataSource = useTableDataSource({ blocks: { request, blockSize: 100, maxCachedBlocks: 6 } });\n    return \u003csection style={{ width: '100%', minWidth: 0 }}>\n        \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>\n        \u003cButton onClick={() => jump(0)}>回到首行\u003c/Button>\n        \u003cButton onClick={() => jump(totalOrders - 1)}>定位末单\u003c/Button>\n        \u003cButton onClick={() => jump(4_999_999)}>第 500 万行\u003c/Button>\n        \u003cspan>已发出 {requests} 次请求\u003c/span>\n        \u003c/div>\n        \u003cTablePro ref={table} columns={columns} style={{ width: '100%', height: '340px' }}\n            showSearchBar rowSelection={{ type: 'checkbox' }}\n            dataSource={dataSource} />\n    \u003c/section>;\n}\n\nexport default RemoteBlocksDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fremote-blocks.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fremote-blocks.demo.tsx",
        "density": "regular",
        "group": "服务端分页、分块与定位"
    },
    {
        "id": "docs/demos/audit.demo.tsx",
        "title": "跨区定位 · 一亿条审计日志",
        "description": "在首行、中间和末行之间往返，核对流水号。模拟接口按索引生成 100 条一块的等高记录，最多缓存 8 块。实际接入时请确保服务端在同一查询内保持稳定顺序。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "onClick",
                "ref",
                "columns",
                "dataSource",
                "sideBar"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { useRef } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type TableBlockQuery, type TableProHandle } from \"@crab-dev/rc-table-pro\";\n\nconst total = 100_000_000;\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'code', title: '审计流水', dataType: 'text', fixed: 'left', width: 160 },\n    { name: 'time', title: '请求时间（UTC）', dataType: 'text', width: 215 },\n    { name: 'route', title: '访问资源', dataType: 'text', width: 185 },\n    { name: 'client', title: '客户端', dataType: 'text', width: 145 },\n    { name: 'result', title: '鉴权结果', dataType: 'text', width: 130 },\n];\n\nasync function request({ startIndex, endIndex, signal }: TableBlockQuery) {\n    await new Promise(resolve => setTimeout(resolve, 120));\n    signal.throwIfAborted();\n    const rows = [];\n    for (let i = startIndex; i \u003c Math.min(total, endIndex); i++) {\n        const denied = i % 137 === 19;\n        rows.push({ id: i + 1, dataRef: {\n            code: 'AU-' + String(i + 1).padStart(9, '0'),\n            time: new Date(Date.UTC(2026, 5, 30) - i * 125).toISOString().slice(0, 23).replace('T', ' '),\n            route: ['GET /orders', 'POST /refunds', 'GET /settlements', 'GET /stock'][i % 4],\n            client: ['运营后台', '商户工作台', '移动端'][Math.floor(i / 7) % 3],\n            result: denied ? '拒绝 · 令牌过期' : '通过',\n        } });\n    }\n    return { rows, total };\n}\n\nexport default function Demo() {\n    const table = useRef\u003cTableProHandle>(null);\n    const source = useTableDataSource({ blocks: { request, blockSize: 100, maxCachedBlocks: 8 } });\n    async function jump(row: number) {\n        try {\n            await table.current?.scrollToRowIndex(row - 1, { align: 'center' });\n        } catch (error) {\n            if (!(error instanceof Error && error.name === 'AbortError')) throw error;\n        }\n    }\n    return \u003csection style={{ width: '100%', minWidth: 0 }}>\n        \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>\n            \u003cButton onClick={() => jump(1)}>首行\u003c/Button>\n            \u003cButton onClick={() => jump(50_000_000)}>第 5,000 万行\u003c/Button>\n            \u003cButton onClick={() => jump(total)}>第 1 亿行\u003c/Button>\n        \u003c/div>\n        \u003cTablePro ref={table} columns={columns} dataSource={source} sideBar={false}\n            style={{ width: '100%', height: '360px' }} />\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Faudit.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Faudit.demo.tsx",
        "density": "regular",
        "group": "服务端分页、分块与定位"
    },
    {
        "id": "docs/demos/search-bar.demo.tsx",
        "title": "全局关键字搜索 · 馆藏目录",
        "description": "搜索「海岸」或「缺货」，在 10,000 条馆藏中切换匹配项。getSearchText 让库存和分类也能按显示文字检索。",
        "learning": {
            "components": [
                "DataType",
                "TablePro"
            ],
            "props": [
                "types",
                "columns",
                "dataSource",
                "showSearchBar"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\ninterface BookRow extends Row {\n    dataRef: {\n        accession:      string;\n        title:     string;\n        author:    string;\n        category:  \"fiction\" | \"tech\" | \"history\" | \"science\" | \"art\";\n        publisher: string;\n        year:      number;\n        price:     number;\n        inStock:   boolean;\n    };\n}\n\nconst CATEGORY_LABEL: Record\u003cstring, string> = {\n    fiction:  \"小说\",\n    tech:     \"技术\",\n    history:  \"历史\",\n    science:  \"科学\",\n    art:      \"艺术\",\n};\n\nconst CATEGORIES = [\"fiction\", \"tech\", \"history\", \"science\", \"art\"] as const;\n\nconst AUTHORS    = [\"张伟\", \"李静\", \"王芳\", \"陈刚\", \"刘洋\", \"赵磊\", \"孙丽\", \"周军\"];\n\nconst titles = [\n    ['海岸来信', '北城旧事'], ['云端服务设计', '数据仓库实践'], ['古港商路', '城池变迁'],\n    ['海岸生态观察', '星空测绘'], ['水彩入门', '版画技法'],\n];\n\nconst publishers = ['青岚文艺', '远景科技', '文津史学', '自然探索', '新岸美术'];\n\nconst ALL_ROWS: BookRow[] = Array.from({ length: 10_000 }, (_, i) => {\n    const group = i % CATEGORIES.length;\n    const edition = Math.floor(i / 10) % 4;\n    return {\n        id: String(i + 1),\n        dataRef: {\n            accession: 'BK-' + String(i + 1).padStart(6, '0'),\n            title: titles[group][Math.floor(i / 5) % 2] + '（第' + (edition + 1) + '版）',\n            author: AUTHORS[i % 10 % AUTHORS.length],\n            category: CATEGORIES[group],\n            publisher: publishers[group] + '出版社',\n            year: 2017 + 2 * edition,\n            price: 29.9 + group * 5 + edition * 3,\n            inStock: i % 3 !== 2,\n        },\n    };\n});\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.accession\",      title: \"馆藏编号\",      dataType: \"text\",     width: 200, fixed: \"left\" },\n    { name: \"$.title\",     title: \"书名\",      dataType: \"text\",     width: 240 },\n    { name: \"$.author\",    title: \"作者\",      dataType: \"text\",     width: 100 },\n    { name: \"$.category\",  title: \"分类\",      dataType: \"category\", width: 90  },\n    { name: \"$.publisher\", title: \"出版社\",    dataType: \"text\",     width: 180 },\n    { name: \"$.year\",      title: \"出版年\",    dataType: \"number\",   width: 80, align: \"right\" },\n    { name: \"$.price\",     title: \"定价（元）\", dataType: \"number\",   width: 100, align: \"right\" },\n    { name: \"$.inStock\",   title: \"库存\",      dataType: \"stock\",    width: 80  },\n];\n\nconst inStockStyle = css`color: ${token.color.feedback.success.text};`;\n\nconst outOfStockStyle = css`color: ${token.color.feedback.error.text};`;\n\nconst dataTypes: DataTypeItem\u003cBookRow>[] = [\n    {\n        name: \"category\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row, column }) => {\n                    const field = String(column.name).replace(/^\\$\\./, \"\") as keyof BookRow[\"dataRef\"];\n                    const s = String((row as BookRow).dataRef[field] ?? \"\");\n                    return CATEGORY_LABEL[s] ?? s;\n                },\n                getSearchText: (row) => {\n                    const s = String((row as BookRow).dataRef.category ?? \"\");\n                    return `${s} ${CATEGORY_LABEL[s] ?? \"\"}`;\n                },\n            },\n        },\n    },\n    {\n        name: \"stock\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row, column }) => {\n                    const field = String(column.name).replace(/^\\$\\./, \"\") as keyof BookRow[\"dataRef\"];\n                    const inStock = Boolean((row as BookRow).dataRef[field]);\n                    return (\n                        \u003cspan className={inStock ? inStockStyle : outOfStockStyle}>\n                            {inStock ? \"有货\" : \"缺货\"}\n                        \u003c/span>\n                    );\n                },\n                getSearchText: (row) => ((row as BookRow).dataRef.inStock ? \"有货\" : \"缺货\"),\n            },\n        },\n    },\n];\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 150));\n\nconst loadRows = (): Promise\u003cBookRow[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(ALL_ROWS), 200));\n\nconst containerStyle = css`\n    width: 100%;\n    height: 440px;\n`;\n\nconst SearchBarDemo = () => {\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cDataType types={dataTypes}>\n            \u003cTablePro\u003cBookRow>\n                className={containerStyle}\n                columns={loadColumns}\n                dataSource={dataSource}\n                showSearchBar\n            />\n        \u003c/DataType>\n    );\n};\n\nexport default SearchBarDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fsearch-bar.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fsearch-bar.demo.tsx",
        "density": "regular",
        "group": "搜索、筛选与列管理"
    },
    {
        "id": "docs/demos/date-range.demo.tsx",
        "title": "按日期区间筛选结算记录",
        "description": "在结算日列选择近 7 天并确认，查看实际匹配的记录。清除筛选后恢复最近 30 天的数据。",
        "learning": {
            "components": [
                "RangePicker",
                "DataType",
                "TablePro"
            ],
            "props": [
                "aria-label",
                "size",
                "timeZone",
                "value",
                "onValueChange",
                "types",
                "columns",
                "dataSource",
                "pagination",
                "filterBar",
                "showRowNumber"
            ],
            "events": [
                "onValueChange"
            ],
            "hasState": true
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport { RangePicker, type RangePickerValue } from \"@crab-dev/rc-date-picker\";\nimport { type Row } from \"@crab-dev/rc-table\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type TableDataRequest } from \"@crab-dev/rc-table-pro\";\n\ninterface Settlement extends Row {\n    dataRef: { date: string; count: number; amount: string };\n}\n\nconst zone = \"Asia/Shanghai\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: \"$.date\", title: \"结算日\", dataType: \"dateRange\", width: 268, filterable: true },\n    { name: \"$.count\", title: \"订单数\", dataType: \"number\", width: 108, align: \"right\", filterable: false },\n    { name: \"$.amount\", title: \"入账金额（元）\", dataType: \"text\", width: 160, align: \"right\", filterable: false },\n];\n\nfunction decodeRange(value: string): RangePickerValue | null {\n    if (!value) return null;\n    const [start, end] = value.split(\"/\");\n    return [Temporal.PlainDate.from(start).toZonedDateTime(zone), Temporal.PlainDate.from(end).toZonedDateTime(zone)];\n}\n\nconst dataTypes: DataTypeItem\u003cSettlement>[] = [\n    {\n        name: \"dateRange\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: ({ value, onValueChange }) => (\n                \u003cRangePicker\n                    aria-label=\"筛选结算日\"\n                    size=\"small\"\n                    timeZone={zone}\n                    value={decodeRange(value)}\n                    onValueChange={range => onValueChange(range?.map(day => day.toPlainDate().toString()).join(\"/\") ?? \"\")}\n                />\n    ),\n            },\n        },\n    },\n];\n\nconst tableStyle = css`\n    width: 100%;\n    height: 360px;\n`;\n\nexport default function SettlementTable() {\n    const today = Temporal.Now.plainDateISO(zone);\n    const records: Settlement[] = Array.from({ length: 30 }, (_, index) => {\n        const date = today.subtract({ days: index }).toString();\n        const count = 72 + (index * 17) % 61;\n        return { id: date, dataRef: { date, count, amount: (count * 89.5).toFixed(2) } };\n    });\n    const [total, setTotal] = useState(0);\n    const request: TableDataRequest\u003cSettlement> = async ({ filters }) => {\n        // 业务接口接收两个包含端点的 ISO 日历日期，不经 UTC 时间戳转换。\n        const [start, end] = filters[\"$.date\"]?.split(\"/\") ?? [];\n        const rows = start && end\n            ? records.filter(({ dataRef }) => dataRef.date >= start && dataRef.date \u003c= end)\n            : records;\n        setTotal(rows.length);\n        return { rows, total: rows.length };\n    };\n    const dataSource = useTableDataSource(request);\n    return (\n        \u003c>\n            \u003cDataType types={dataTypes}>\n                \u003cTablePro\u003cSettlement>\n                    className={tableStyle}\n                    columns={columns}\n                    dataSource={dataSource}\n                    pagination={false}\n                    filterBar\n                    showRowNumber={false}\n                />\n            \u003c/DataType>\n            \u003coutput aria-live=\"polite\">共 {total} 个结算日\u003c/output>\n        \u003c/>\n    );\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fdate-range.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fdate-range.demo.tsx",
        "density": "regular",
        "group": "搜索、筛选与列管理"
    },
    {
        "id": "docs/demos/sidebar.demo.tsx",
        "title": "列管理与筛选 · 人员调配",
        "description": "在城市列输入杭州并按 Enter，从 10,000 份档案中筛选。打开侧栏隐藏月薪列，再拖动部门列调整顺序。",
        "learning": {
            "components": [
                "LineEdit",
                "DataType",
                "TablePro"
            ],
            "props": [
                "size",
                "aria-label",
                "type",
                "value",
                "onValueChange",
                "onKeyDown",
                "placeholder",
                "types",
                "columns",
                "dataSource",
                "sideBar",
                "defaultSideBarOpen"
            ],
            "events": [
                "onValueChange",
                "onKeyDown"
            ],
            "hasState": true
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { useState, useEffect } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport TablePro, { useTableDataSource, type TableQuery, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\nfunction employeeAt(index: number) {\n    const teams = [\n        ['研发中心', '前端工程师', '杭州'], ['供应链', '采购专员', '苏州'],\n        ['客户服务', '客户经理', '成都'], ['财务部', '总账会计', '上海'],\n        ['质量部', '测试工程师', '杭州'], ['物流部', '调度专员', '南京'],\n    ];\n    const [department, jobTitle, city] = teams[(index * 5 + Math.floor(index / 17)) % teams.length];\n    const years = (index * 7) % 13;\n    const last = '王李陈张杨赵吴何周孙林顾宋徐刘郑许钱沈陆';\n    const first = ['欣怡', '明哲', '晓彤', '航', '子涵', '雨晴', '宁', '博文', '思远', '静', '天宇', '晨曦', '凯'];\n    return {\n        id: String(index + 1),\n        dataRef: {\n            employeeNo: 'EMP-' + String(index + 1).padStart(6, '0'),\n            name: last[index % last.length] + first[(index * 3) % first.length],\n            department, jobTitle, city,\n            age: 22 + years + index % 11,\n            salary: 8500 + years * 1200 + (index * 31 % 43) * 100,\n            hireDate: new Date(Date.UTC(2025 - years, index % 12, index % 28 + 1)).toISOString().slice(0, 10),\n        },\n    };\n}\n\ninterface EmployeeRow extends Row {\n    dataRef: {\n        employeeNo: string;\n        name: string;\n        department: string;\n        jobTitle: string;\n        city: string;\n        age: number;\n        salary: number;\n        hireDate: string;\n    };\n}\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.employeeNo\", title: \"工号\",       dataType: \"text\",   width: 140, fixed: \"left\" },\n    { name: \"$.name\",       title: \"姓名\",       dataType: \"text\",   width: 120 },\n    { name: \"$.department\", title: \"部门\", filterable: true,       dataType: \"text\",   width: 140 },\n    { name: \"$.jobTitle\",   title: \"职位\",       dataType: \"text\",   width: 180 },\n    { name: \"$.city\",       title: \"城市\", filterable: true,       dataType: \"text\",   width: 120 },\n    { name: \"$.age\",        title: \"年龄\",       dataType: \"number\", width: 80,  align: \"right\" },\n    { name: \"$.salary\",     title: \"月薪（元）\",  dataType: \"number\", width: 140, align: \"right\" },\n    { name: \"$.hireDate\",   title: \"入职日期\",    dataType: \"text\",   width: 140 },\n];\n\nconst TextFilter = ({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) => {\n    const [local, setLocal] = useState(value);\n    useEffect(() => { setLocal(value); });\n    return (\n        \u003cLineEdit size=\"small\" aria-label=\"筛选列值\"  type=\"text\" value={local}\n            onValueChange={setLocal}\n            onKeyDown={(e) => { if (e.key === \"Enter\") onValueChange(local); }}\n            placeholder=\"回车确认…\" />\n    );\n};\n\nconst NumberFilter = ({ value, onValueChange }: { value: string; onValueChange: (v: string) => void }) => {\n    const [local, setLocal] = useState(value);\n    useEffect(() => { setLocal(value); });\n    return (\n        \u003cLineEdit size=\"small\" aria-label=\"筛选列值\"  type=\"number\" value={local}\n            onValueChange={setLocal}\n            onKeyDown={(e) => { if (e.key === \"Enter\") onValueChange(local); }}\n            placeholder=\"回车确认…\" />\n    );\n};\n\nconst dataTypes: DataTypeItem\u003cEmployeeRow>[] = [\n    {\n        name: \"text\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: ({ value, onValueChange }) => \u003cTextFilter value={value} onValueChange={onValueChange} />,\n            },\n        },\n    },\n    {\n        name: \"number\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: ({ value, onValueChange }) => \u003cNumberFilter value={value} onValueChange={onValueChange} />,\n            },\n        },\n    },\n];\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));\n\nconst ALL_ROWS: EmployeeRow[] = Array.from({ length: 10_000 }, (_, i) => employeeAt(i));\n\nconst loadRows = ({ filters }: TableQuery): Promise\u003cEmployeeRow[]> =>\n    new Promise((resolve) =>\n        setTimeout(() => {\n            const result = ALL_ROWS.filter((row) =>\n                Object.entries(filters).every(([col, kw]) => {\n                    if (!kw) return true;\n                    const key = col.replace(/^\\$\\./, \"\") as keyof EmployeeRow[\"dataRef\"];\n                    return String(row.dataRef[key] ?? \"\").toLowerCase().includes(kw.toLowerCase());\n                })\n            );\n            resolve(result);\n        }, 200)\n    );\n\nconst containerStyle = css`\n    width: 100%;\n    height: 440px;\n`;\n\nconst SidebarDemo = () => {\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cDataType types={dataTypes}>\n            \u003cTablePro\u003cEmployeeRow>\n                className={containerStyle}\n                columns={loadColumns}\n                dataSource={dataSource}\n                sideBar\n                defaultSideBarOpen\n                filterBar\n                resizable\n            />\n        \u003c/DataType>\n    );\n};\n\nexport default SidebarDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fsidebar.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fsidebar.demo.tsx",
        "density": "regular",
        "group": "搜索、筛选与列管理"
    },
    {
        "id": "docs/demos/state-persistence.demo.tsx",
        "title": "视图持久化 · 人事档案",
        "description": "按姓名或城市排序，调整列宽、页码或每页条数，刷新后恢复上次浏览的视图。旧快照可继续使用。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "size",
                "danger",
                "onClick",
                "columns",
                "sortMode",
                "dataSource",
                "showSearchBar",
                "pagination",
                "sideBar",
                "defaultSideBarOpen",
                "resizable",
                "initialState"
            ],
            "events": [
                "onClick",
                "onStateChange"
            ],
            "hasState": true
        },
        "sourceCode": "import { useRef, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport TablePro, { useTableDataSource, type TableQuery, type ProtocolColumnType, type ProtocolTableState } from \"@crab-dev/rc-table-pro\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport Button from \"@crab-dev/rc-button\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\nfunction employeeAt(index: number) {\n    const teams = [\n        ['研发中心', '前端工程师', '杭州'], ['供应链', '采购专员', '苏州'],\n        ['客户服务', '客户经理', '成都'], ['财务部', '总账会计', '上海'],\n        ['质量部', '测试工程师', '杭州'], ['物流部', '调度专员', '南京'],\n    ];\n    const [department, jobTitle, city] = teams[(index * 5 + Math.floor(index / 17)) % teams.length];\n    const years = (index * 7) % 13;\n    const last = '王李陈张杨赵吴何周孙林顾宋徐刘郑许钱沈陆';\n    const first = ['欣怡', '明哲', '晓彤', '航', '子涵', '雨晴', '宁', '博文', '思远', '静', '天宇', '晨曦', '凯'];\n    return {\n        id: String(index + 1),\n        dataRef: {\n            employeeNo: 'EMP-' + String(index + 1).padStart(6, '0'),\n            name: last[index % last.length] + first[(index * 3) % first.length],\n            department, jobTitle, city,\n            age: 22 + years + index % 11,\n            salary: 8500 + years * 1200 + (index * 31 % 43) * 100,\n            hireDate: new Date(Date.UTC(2025 - years, index % 12, index % 28 + 1)).toISOString().slice(0, 10),\n        },\n    };\n}\n\ninterface EmployeeRow extends Row {\n    dataRef: {\n        employeeNo: string;\n        name: string;\n        department: string;\n        jobTitle: string;\n        city: string;\n        age: number;\n        salary: number;\n        hireDate: string;\n    };\n}\n\nconst STORAGE_KEY = \"rc-table-pro-demo-state\";\n\nfunction loadState(): ProtocolTableState | undefined {\n    try {\n        const raw = localStorage.getItem(STORAGE_KEY);\n        return raw ? (JSON.parse(raw) as ProtocolTableState) : undefined;\n    } catch {\n        return undefined;\n    }\n}\n\nfunction saveState(state: ProtocolTableState) {\n    try {\n        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));\n    } catch { /* ignore */ }\n}\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.employeeNo\", title: \"工号\",       dataType: \"text\",   width: 140, fixed: \"left\" },\n    { name: \"$.name\",       title: \"姓名\",       dataType: \"text\",   width: 120, sortable: true },\n    { name: \"$.department\", title: \"部门\",       dataType: \"text\",   width: 140 },\n    { name: \"$.jobTitle\",   title: \"职位\",       dataType: \"text\",   width: 180 },\n    { name: \"$.city\",       title: \"城市\",       dataType: \"text\",   width: 120, sortable: true },\n    { name: \"$.age\",        title: \"年龄\",       dataType: \"number\", width: 80,  align: \"right\" },\n    { name: \"$.salary\",     title: \"月薪（元）\",  dataType: \"number\", width: 140, align: \"right\" },\n    { name: \"$.hireDate\",   title: \"入职日期\",    dataType: \"text\",   width: 140 },\n];\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 200));\n\nconst ALL_ROWS: EmployeeRow[] = Array.from({ length: 10_000 }, (_, i) => employeeAt(i));\n\nconst collator = new Intl.Collator(\"zh-CN\");\n\nconst loadRows = async ({ page, pageSize, sort }: TableQuery) => {\n    const rows = sort.length ? ALL_ROWS.slice().sort((a, b) => {\n        for (const { columnName, direction } of sort) {\n            const key = columnName === \"$.city\" ? \"city\" : \"name\";\n            const delta = collator.compare(a.dataRef[key], b.dataRef[key]);\n            if (delta) return direction === \"asc\" ? delta : -delta;\n        }\n        return 0;\n    }) : ALL_ROWS;\n    return { rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length };\n};\n\nconst containerStyle = css`\n    width: 100%;\n    height: 420px;\n`;\n\nconst toolbarStyle = css`\n    display: flex;\n    align-items: center;\n    gap: 12px;\n    padding: 8px 0 6px;\n    font-size: 12px;\n    color: ${token.color.text.secondary};\n`;\n\nconst StatePersistenceDemo = () => {\n    // 从 localStorage 读取初始状态（仅首次渲染时执行）\n    const initialStateRef = useRef(loadState());\n    const [saveCount, setSaveCount] = useState(0);\n\n    const handleStateChange = (state: ProtocolTableState) => {\n        saveState(state);\n        setSaveCount(c => c + 1);\n    };\n\n    const handleReset = () => {\n        localStorage.removeItem(STORAGE_KEY);\n        // 重新挂载组件以应用空初始状态（开发演示用途）\n        window.location.reload();\n    };\n\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cdiv>\n            \u003cdiv className={toolbarStyle}>\n                \u003cspan>\n                    状态已保存 \u003cstrong>{saveCount}\u003c/strong> 次到 localStorage（key: \u003ccode>{STORAGE_KEY}\u003c/code>）\n                \u003c/span>\n                \u003cButton size=\"xs\" danger onClick={handleReset}>\n                    清除并刷新\n                \u003c/Button>\n            \u003c/div>\n            \u003cTablePro\u003cEmployeeRow>\n                className={containerStyle}\n                columns={loadColumns} sortMode=\"server\"\n                dataSource={dataSource}\n                showSearchBar\n                pagination={{ defaultPageSize: 10, showSizeChanger: true }}\n                sideBar\n                defaultSideBarOpen\n                resizable\n                initialState={initialStateRef.current}\n                onStateChange={handleStateChange}\n            />\n        \u003c/div>\n    );\n};\n\nexport default StatePersistenceDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fstate-persistence.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fstate-persistence.demo.tsx",
        "density": "regular",
        "group": "搜索、筛选与列管理"
    },
    {
        "id": "docs/demos/cell-edit.demo.tsx",
        "title": "单元格编辑 · 配送备注",
        "description": "10,000 张配送单。双击「南门卸货」修改备注。Enter、Tab 或失焦写入草稿，Esc 放弃当前输入。可连续修改多行，再点「保存备注」批量提交并重新查询。订单号和目的地只读。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "appearance",
                "disabled",
                "onClick",
                "editType",
                "columns",
                "table",
                "dataSource",
                "sideBar"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableChange } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'order', dataType: 'text', title: '配送单', width: 128 },\n    { name: 'store', dataType: 'text', title: '目的地', width: 120 },\n    { name: 'note', title: '配送备注', width: 260, dataType: 'text',\n        edit: { props: { 'aria-label': '配送备注', maxLength: 60 }, rules: [{ required: true, message: '请填写配送备注' }] } },\n];\n\nexport default function Demo() {\n    const orders = [\n        { id: 31, dataRef: { order: 'PS-0631', store: '滨江店', note: '南门卸货' } },\n        { id: 32, dataRef: { order: 'PS-0632', store: '湖滨店', note: '到店前十分钟来电' } },\n        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 33 + i, dataRef: {\n            order: 'PS-' + String(633 + i).padStart(4, '0'),\n            store: ['西溪', '江南', '钱塘', '城东'][i % 4] + (1 + Math.floor(i / 4) % 48) + '店',\n            note: ['使用地下货梯', '请核对冷藏箱封签', '卸货前登记车牌'][i % 3],\n        } })),\n    ];\n    const table = useTablePro();\n    const [message, show] = useCell('双击配送备注开始编辑');\n    const source = useTableDataSource({\n        query: async () => structuredClone(orders),\n        async save(changes: TableChange[]) {\n            for (const change of changes) {\n                const order = orders[Number(change.rowId) - 31];\n                if (order) Object.assign(order.dataRef, change.changes);\n            }\n        },\n    });\n    async function submit() {\n        if (!await table.save()) return;\n        await source.query();\n        show('配送备注已保存');\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection style={{ width: '100%', minWidth: 0 }}>\n            \u003cButton appearance=\"primary\" disabled={!table.dirty || table.saving} onClick={submit}>保存备注\u003c/Button>\n            \u003coutput>{() => table.dirty ? table.getChanges().length + ' 行待保存' : message()}\u003c/output>\n            \u003cTablePro editType=\"cell\" columns={columns} table={table} dataSource={source}\n                sideBar={false} style={{ width: '100%', height: '340px' }} />\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fcell-edit.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fcell-edit.demo.tsx",
        "density": "regular",
        "group": "单元格编辑、行编辑与权限"
    },
    {
        "id": "docs/demos/row-edit.demo.tsx",
        "title": "行编辑 · 门店收货信息",
        "description": "10,000 家收货门店。双击门店所在行，同时修改联系人和电话。点「取消」丢弃本行输入，点「确定」校验并保存。重新查询可核对内存接口中的记录。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "disabled",
                "onClick",
                "editType",
                "columns",
                "table",
                "dataSource",
                "onEditingRowIdChange",
                "onRowCommit",
                "sideBar"
            ],
            "events": [
                "onClick",
                "onEditingRowIdChange",
                "onRowCommit"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableChange } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'store', dataType: 'text', title: '门店', width: 110 },\n    { name: 'contact', title: '收货联系人', width: 160, dataType: 'text',\n        edit: { props: { 'aria-label': '收货联系人' }, rules: [{ required: true, message: '请填写联系人' }] } },\n    { name: 'phone', title: '收货电话', width: 210, dataType: 'text',\n        edit: { props: { 'aria-label': '收货电话', inputMode: 'tel' }, rules: [{ required: true, message: '请填写电话' }] } },\n];\n\nexport default function Demo() {\n    const stores = [\n        { id: 71, dataRef: { store: '滨江店', contact: '顾宁', phone: '0571-88005136' } },\n        { id: 72, dataRef: { store: '湖滨店', contact: '林青', phone: '0571-88007216' } },\n        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 73 + i, dataRef: {\n            store: ['拱墅', '西湖', '钱塘', '萧山'][i % 4] + (1 + Math.floor(i / 4)) + '店',\n            contact: ['何苗', '范青', '李欣', '周彤', '严谨'][i % 5],\n            phone: '0571-' + (88100000 + i),\n        } })),\n    ];\n    const table = useTablePro();\n    const [message, show] = useCell('双击一行修改收货信息');\n    const [editing, setEditing] = useCell(false);\n    const source = useTableDataSource({\n        query: async () => structuredClone(stores),\n        async save(changes: TableChange[]) {\n            for (const change of changes) {\n                const store = stores[Number(change.rowId) - 71];\n                if (store) Object.assign(store.dataRef, change.changes);\n            }\n        },\n    });\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection style={{ width: '100%', minWidth: 0 }}>\n            \u003cButton disabled={editing() || source.loading || table.saving} onClick={async () => {\n                await source.query();\n                show('已读取最新收货信息');\n            }}>重新查询\u003c/Button>\n            \u003coutput>{message()}\u003c/output>\n            \u003cTablePro editType=\"row\" columns={columns} table={table} dataSource={source}\n                onEditingRowIdChange={id => setEditing(id != null)}\n                onRowCommit={async (id, changes) => {\n                    if (!Object.keys(changes).length) return;\n                    if (!await table.save()) return { message: table.error?.message ?? '保存失败，请重试' };\n                    show(stores.find(row => row.id === id)?.dataRef.store + '收货信息已保存');\n                }}\n                sideBar={false} style={{ width: '100%', height: '340px' }} />\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Frow-edit.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Frow-edit.demo.tsx",
        "density": "regular",
        "group": "单元格编辑、行编辑与权限"
    },
    {
        "id": "docs/demos/permissions.demo.tsx",
        "title": "配送备注 · 行权限、字段权限与条件编辑",
        "description": "在 10,000 张运单中双击前四行备注试写。第一单允许修改，第二单已发货，第三单由总部锁定备注，第四单整行归档。按钮演示同一套限制也会检查程序写入。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "onClick",
                "columns",
                "table",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'no', title: '运单', dataType: 'text', width: 120 },\n    { name: 'status', title: '状态', dataType: 'text', width: 112 },\n    { name: 'note', title: '配送备注', dataType: 'text', width: 208,\n        edit: { when: { field: 'status', eq: '待发货' }, props: { maxLength: 40, 'aria-label': '配送备注' } } },\n];\n\nexport default function Demo() {\n    const table = useTablePro();\n    const [feedback, show] = useCell('前四单中仅第一单可修改');\n    const source = useTableDataSource([\n        { id: 1, dataRef: { no: 'HZ-718', status: '待发货', note: '到店前请致电' } },\n        { id: 2, dataRef: { no: 'HZ-719', status: '已发货', note: '当面签收' } },\n        { id: 3, dataRef: { no: 'HZ-720', status: '待发货', note: '总部指定冷链配送' }, permissions: { fields: { note: { edit: false } } } },\n        { id: 4, dataRef: { no: 'HZ-721', status: '待发货', note: '归档单据' }, permissions: { edit: false, select: false, remove: false } },\n        ...Array.from({ length: 9_996 }, (_, i) => ({ id: i + 5, dataRef: {\n            no: 'HZ-' + (722 + i), status: i % 3 ? '待发货' : '已发货',\n            note: ['门卫代收', '请核对封签', '送货前电话确认', '仅工作日收货'][i % 4],\n        }, permissions: { fields: { note: { edit: i % 7 !== 0 } } } })),\n    ]);\n    function change(id: number) {\n        show(table.setValue(id, 'note', '前台签收') ? '备注已写入草稿' : '已拒绝修改，原备注保留');\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection style={{ minWidth: 0, width: '100%' }}>\n            \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>\n                \u003cButton onClick={() => change(1)}>改为前台签收\u003c/Button>\n                \u003cButton onClick={() => change(2)}>修改已发货单\u003c/Button>\n                \u003cButton onClick={() => { table.reset(); show('已恢复原备注'); }}>还原\u003c/Button>\n                \u003coutput>{feedback}\u003c/output>\n            \u003c/div>\n            \u003cTablePro columns={columns} table={table} dataSource={source} style={{ width: '100%', height: '340px', marginTop: '12px' }} />\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fpermissions.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fpermissions.demo.tsx",
        "density": "regular",
        "group": "单元格编辑、行编辑与权限"
    },
    {
        "id": "docs/demos/cascade.demo.tsx",
        "title": "上架单 · 仓库与库位级联",
        "description": "双击滨江仓，改选城西仓。旧库位自动清空，再双击空白库位选择货架。仓库来自静态字典，库位按仓库编码异步查询。撤销可逐步恢复。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "disabled",
                "onClick",
                "table",
                "columns",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport Select from \"@crab-dev/rc-select\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'sku', title: '入库商品', dataType: 'text', width: 164 },\n    { name: 'warehouse', title: '仓库', dataType: 'select', width: 136,\n        dict: [{ value: 'BJ', label: '滨江仓' }, { value: 'CX', label: '城西仓' }],\n        edit: { linkage: [{ clear: ['bin'] }] } },\n    { name: 'bin', title: '库位', dataType: 'select', width: 154,\n        dict: { name: 'bins', params: { depot: { field: 'warehouse' } } },\n        edit: { rules: [{ required: true, message: '请重新选择库位' }] } },\n];\n\nexport default function Demo() {\n    const table = useTablePro();\n    const source = useTableDataSource({\n        query: async () => [{ id: 17, dataRef: { sku: '牛皮纸杯 12oz', warehouse: 'BJ', bin: 'B1' } }],\n        async dict({ name, params }, signal) {\n            signal.throwIfAborted();\n            if (name !== 'bins') throw new Error('未知字典');\n            return params.depot === 'CX'\n                ? [{ value: 'C3', label: '西区 03 架' }, { value: 'C5', label: '西区 05 架' }]\n                : [{ value: 'B1', label: '南区 01 架' }, { value: 'B2', label: '南区 02 架' }];\n        },\n    });\n    return \u003cDataType types={[{ name: 'select', editor: Select }]}>\n        \u003csection style={{ minWidth: 0, width: '100%' }}>\n            \u003cdiv style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>\n                \u003cButton disabled={!table.dirty} onClick={() => { table.undo(); }}>撤销\u003c/Button>\n                \u003cButton onClick={() => {\n                    const west = table.getValue(17, 'warehouse') === 'CX';\n                    table.setValue(17, 'bin', west ? 'C3' : 'B1');\n                }}>选择库位\u003c/Button>\n                \u003coutput>{() => '当前库位编码 ' + (table.getValue(17, 'bin') ?? '未选择')}\u003c/output>\n            \u003c/div>\n            \u003cTablePro table={table} columns={columns} dataSource={source} style={{ width: '100%', height: '182px', marginTop: '12px' }} />\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fcascade.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fcascade.demo.tsx",
        "density": "regular",
        "group": "字典联动、校验与草稿"
    },
    {
        "id": "docs/demos/validation.demo.tsx",
        "title": "退货审批 · 本地规则与服务端复核",
        "description": "最多可退 12 件。先申请 13 件，观察本地拦截时的接口次数。再申请 9 件触发主管复核，改为 6 件即可通过。也可以双击数量，自行输入后点校验。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "onClick",
                "appearance",
                "table",
                "columns",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'item', title: '退货商品', dataType: 'text', width: 176 },\n    { name: 'available', title: '可退数量', dataType: 'number', width: 130 },\n    { name: 'qty', title: '申请数量', dataType: 'quantity', width: 140, edit: {\n        props: { inputMode: 'numeric', 'aria-label': '申请数量' },\n        rules: [\n            { required: true, message: '请填写数量' },\n            { min: 1, message: '至少退 1 件' },\n            { max: { field: 'available' }, message: '超过可退数量' },\n            { validator: 'returnApproval', trigger: 'submit' },\n        ],\n    } },\n];\n\nexport default function Demo() {\n    const table = useTablePro();\n    const [calls, count] = useCell(0);\n    const [message, show] = useCell('待校验');\n    const source = useTableDataSource({\n        query: async () => [{ id: 38, dataRef: { item: '挂耳礼盒 10 包装', available: 12, qty: '2' } }],\n        async validate({ validator, value }, signal) {\n            signal.throwIfAborted();\n            count(n => n + 1);\n            if (validator !== 'returnApproval') throw new Error('未配置审批流程');\n            if (!Number.isInteger(Number(value))) return { valid: false, message: '只能整件退货' };\n            return { valid: Number(value) \u003c= 8, message: '超过 8 件需要主管复核' };\n        },\n    });\n    async function check(qty?: number) {\n        if (qty !== undefined) table.setValue(38, 'qty', String(qty));\n        const valid = await table.validate(38);\n        show(valid ? '校验通过' : table.getErrors(38).qty ?? table.error?.message ?? '请重新校验');\n    }\n    return \u003cDataType types={[{ name: 'quantity', editor: LineEdit }]}>\n        \u003csection style={{ minWidth: 0, width: '100%' }}>\n            \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>\n                {[13, 9, 6].map(qty => \u003cButton key={qty} onClick={() => check(qty)}>申请 {qty} 件\u003c/Button>)}\n                \u003cButton appearance=\"primary\" onClick={() => check()}>校验\u003c/Button>\n            \u003c/div>\n            \u003cTablePro table={table} columns={columns} dataSource={source} style={{ width: '100%', height: '174px', marginBlock: '12px' }} />\n            \u003coutput>{() => '上次校验结果 · ' + message() + ' · 接口调用 ' + calls() + ' 次'}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fvalidation.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fvalidation.demo.tsx",
        "density": "regular",
        "group": "字典联动、校验与草稿"
    },
    {
        "id": "docs/demos/totals.demo.tsx",
        "title": "上门服务报价 · 计算列与合计",
        "description": "追加两小时现场调试，观察分项金额与底部合计。单价乘以工时得到只读金额，计算保留两位小数。查看草稿可确认只提交变更的工时。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "onClick",
                "table",
                "dataSource",
                "columns",
                "showSummary"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'task', title: '服务项目', dataType: 'text', width: 148 },\n    { name: 'rate', title: '单价（元/时）', dataType: 'number', width: 144, align: 'right' },\n    { name: 'hours', title: '工时', dataType: 'hours', width: 104, align: 'right', summary: 'sum',\n        edit: { props: { 'aria-label': '工时' }, rules: [{ required: true }, { min: 1 }] } },\n    { name: 'fee', title: '金额（元）', dataType: 'number', width: 128, align: 'right',\n        compute: { op: 'multiply', fields: ['rate', 'hours'], scale: 2 }, summary: 'sum' },\n];\n\nexport default function Demo() {\n    const table = useTablePro();\n    const source = useTableDataSource([\n        { id: 1, dataRef: { task: '现场调试', rate: 240, hours: '4' } },\n        { id: 2, dataRef: { task: '操作培训', rate: 120, hours: '2' } },\n    ]);\n    return \u003cDataType types={[{ name: 'hours', editor: LineEdit }]}>\n        \u003csection style={{ minWidth: 0, width: '100%' }}>\n            \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>\n                \u003cButton onClick={() => {\n                    const hours = Number(table.getValue(1, 'hours'));\n                    if (Number.isFinite(hours)) table.setValue(1, 'hours', String(hours + 2));\n                }}>追加 2 小时\u003c/Button>\n                \u003cButton onClick={() => table.reset()}>恢复报价\u003c/Button>\n            \u003c/div>\n            \u003cTablePro table={table} dataSource={source} columns={columns} showSummary style={{ width: '100%', height: '222px', marginBlock: '12px' }} />\n            \u003coutput style={{ overflowWrap: 'anywhere' }}>{() => '草稿 ' + JSON.stringify(table.getChanges())}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Ftotals.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Ftotals.demo.tsx",
        "density": "regular",
        "group": "字典联动、校验与草稿"
    },
    {
        "id": "docs/demos/draft.demo.tsx",
        "title": "安装改约 · 草稿、撤销与失败重试",
        "description": "在 10,000 份预约中，对首行改约同时修改时段和备注，可一次撤销或重做。首次提交模拟排班系统中断，草稿仍然保留。再次提交后重新查询，检查已保存的时段。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "disabled",
                "onClick",
                "appearance",
                "table",
                "columns",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TablePro, { useTableDataSource, useTablePro, type ProtocolColumnType, type TableChange } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'store', title: '安装地点', dataType: 'text', width: 154 },\n    { name: 'slot', title: '预约时段', dataType: 'text', width: 148, edit: { rules: [{ required: true }] } },\n    { name: 'note', title: '进场备注', dataType: 'text', width: 232, edit: true },\n];\n\nexport default function Demo() {\n    let appointments = [\n        { id: 'AZ-36', dataRef: { store: '湖滨路店', slot: '09:00–11:00', note: '联系值班经理' } },\n        { id: 'AZ-41', dataRef: { store: '钱江路店', slot: '16:00–18:00', note: '货梯从北门进入' } },\n        ...Array.from({ length: 9_998 }, (_, i) => ({ id: 'AZ-' + (42 + i), dataRef: {\n            store: ['滨江', '临平', '余杭', '富阳'][i % 4] + '服务点 ' + (1 + Math.floor(i / 4)),\n            slot: ['08:00–10:00', '10:00–12:00', '14:00–16:00'][i % 3],\n            note: i % 5 ? '提前半小时联系' : '携带施工证',\n        } })),\n    ];\n    let offline = true;\n    const [message, show] = useCell('尚未提交');\n    const table = useTablePro();\n    const source = useTableDataSource({\n        query: async () => structuredClone(appointments),\n        async save(changes: TableChange[], signal: AbortSignal) {\n            signal.throwIfAborted();\n            if (offline) {\n                offline = false;\n                throw new Error('排班服务暂不可用，请重试');\n            }\n            const patches = new Map(changes.map(change => [change.rowId, change]));\n            appointments = appointments.map(row => {\n                const patch = patches.get(row.id);\n                return patch ? { ...row, dataRef: { ...row.dataRef, ...patch.changes } } : row;\n            });\n        },\n    });\n    async function submit() {\n        if (await table.save()) {\n            show('改约成功');\n            await source.query();\n        } else show('提交未完成，草稿已保留');\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection style={{ minWidth: 0, width: '100%' }}>\n            \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>\n                \u003cButton disabled={table.saving} onClick={() => {\n                    table.setValues('AZ-36', { slot: '14:00–16:00', note: '午市结束后从后门进入' });\n                    show('请核对时段与备注');\n                }}>改约下午\u003c/Button>\n                \u003cButton onClick={() => { table.undo(); }}>撤销\u003c/Button>\n                \u003cButton onClick={() => { table.redo(); }}>重做\u003c/Button>\n                \u003cButton onClick={() => { table.reset(); show('已放弃修改'); }}>放弃修改\u003c/Button>\n                \u003cButton appearance=\"primary\" disabled={!table.dirty || table.saving} onClick={submit}>提交改约\u003c/Button>\n            \u003c/div>\n            \u003cTablePro table={table} columns={columns} dataSource={source} style={{ width: '100%', height: '340px', marginBlock: '12px' }} />\n            \u003coutput>{() => table.saving ? '提交中…' : message() + ' · ' + table.getChanges().length + ' 行待提交'}\u003c/output>\n            \u003cpre style={{ overflow: 'auto' }}>{() => JSON.stringify(table.getChanges(), null, 2)}\u003c/pre>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fdraft.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fdraft.demo.tsx",
        "density": "regular",
        "group": "字典联动、校验与草稿"
    },
    {
        "id": "docs/demos/mutations.demo.tsx",
        "title": "到货台账 · 新增、修改与撤回",
        "description": "依次登记到货、补登托数、撤回登记。每步直接调用写入接口，重新查询可核对模拟仓储系统中的记录。已签收的历史单据不参与修改。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "disabled",
                "onClick",
                "columns",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'no', title: '送货单', dataType: 'text', width: 148 },\n    { name: 'item', title: '品名', dataType: 'text', width: 166 },\n    { name: 'units', title: '到货量', dataType: 'text', width: 100 },\n    { name: 'state', title: '状态', dataType: 'text', width: 100 },\n];\n\nexport default function Demo() {\n    const [message, show] = useCell('等待核对送货单');\n    const history = { id: 51, dataRef: { no: 'ASN-3051', item: '杯盖 90mm', units: '4 托', state: '已签收' } };\n    const records = new Map([[history.id, history]]);\n    const source = useTableDataSource({\n        query: async () => Array.from(records.values()),\n        async insert(units: number) {\n            const row = { id: 52, dataRef: { no: 'ASN-3052', item: '双层纸杯', units: units + ' 托', state: '待验收' } };\n            records.set(row.id, row);\n            return row;\n        },\n        async update(id: number, extra: number) {\n            const row = records.get(id);\n            if (!row) throw new Error('送货单不存在');\n            const units = parseInt(row.dataRef.units, 10) + extra;\n            const next = { ...row, dataRef: { ...row.dataRef, units: units + ' 托' } };\n            records.set(id, next);\n            return next;\n        },\n        async remove(id: number) { records.delete(id); },\n    });\n    const arrived = () => source.data.some(row => row.id === 52);\n    async function run(action: () => Promise\u003cunknown>, success: string) {\n        try { await action(); show(success); }\n        catch (error) { show(error instanceof Error ? error.message : '操作失败'); }\n    }\n    return \u003csection style={{ minWidth: 0, width: '100%' }}>\n        \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>\n            \u003cButton disabled={source.loading || arrived()} onClick={() => run(() => source.insert(2), '已登记 ASN-3052')}>登记到货\u003c/Button>\n            \u003cButton disabled={!arrived()} onClick={() => run(() => source.update(52, 1), '已补登')}>补登 1 托\u003c/Button>\n            \u003cButton disabled={!arrived()} onClick={() => run(() => source.remove(52), '登记已撤回')}>撤回登记\u003c/Button>\n            \u003cButton onClick={() => run(() => source.query(), '已重新查询')}>重新查询\u003c/Button>\n        \u003c/div>\n        \u003cTablePro columns={columns} dataSource={source} style={{ width: '100%', height: '194px', marginBlock: '12px' }} />\n        \u003coutput>{message}\u003c/output>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fmutations.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fmutations.demo.tsx",
        "density": "regular",
        "group": "增删改、插入与拖拽保存"
    },
    {
        "id": "docs/demos/row-order.demo.tsx",
        "title": "配送调度 · 跨屏拖动与保存",
        "description": "在 10,000 条排程中拖动行号到表格下边缘，停留后跨屏调整配送顺序。点击「模拟保存冲突」再拖动，观察失败回滚。点击件数排序后暂停拖动。示例使用内存模拟调度服务。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "onClick",
                "columns",
                "dataSource",
                "pagination",
                "manualSort",
                "getRowHeight",
                "onError"
            ],
            "events": [
                "onClick",
                "onError"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { placeRow } from \"@crab-dev/rc-table\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type RowPosition } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'code', title: '配送单', dataType: 'text', width: 142 },\n    { name: 'store', title: '收货网点', dataType: 'text', width: 192 },\n    { name: 'qty', title: '件数', dataType: 'number', width: 96, sortable: true },\n    { name: 'note', title: '交接要求', dataType: 'text', width: 180 },\n];\n\nfunction shipment(id: number) {\n    const zone = ['滨江', '西湖', '上城', '拱墅'][id % 4];\n    return { id, dataRef: {\n        code: 'PS-' + (68000 + id), store: zone + '站 · ' + (Math.floor(id / 4) + 1) + ' 号柜',\n        qty: 3 + (id * 13) % 47, note: id % 5 === 0 ? '冷链 · 双人交接' : '到站扫码',\n    } };\n}\n\nexport default function Demo() {\n    const [message, show] = useCell('待发车 · 早班配送');\n    let records = Array.from({ length: 10_000 }, (_, i) => shipment(i + 1));\n    let conflict = false;\n    const source = useTableDataSource({\n        query: async () => records,\n        async move(id: number, position: RowPosition\u003cnumber>) {\n            show('正在保存调度顺序');\n            await new Promise(resolve => setTimeout(resolve, 350));\n            if (conflict) {\n                conflict = false;\n                throw new Error('排程已锁定，已恢复原顺序');\n            }\n            const row = records.find(item => item.id === id)!;\n            records = placeRow(records, row, position);\n            show(row.dataRef.code + ' 已保存');\n        },\n        async insert(id: number, position?: RowPosition\u003cnumber>) {\n            const row = shipment(id);\n            records = placeRow(records, row, position ?? { index: records.length });\n            return row;\n        },\n    });\n    return \u003csection style={{ width: '100%', minWidth: 0 }}>\n        \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>\n            \u003cButton onClick={async () => {\n                const row = await source.insert(records.length + 1, { index: 1 });\n                show(row.dataRef.code + ' 已插入手动顺序第 2 位');\n            }}>第 2 位加急插单\u003c/Button>\n            \u003cButton onClick={() => { conflict = true; show('下次调序将模拟冲突'); }}>模拟保存冲突\u003c/Button>\n            \u003cButton onClick={async () => { await source.query(); show('已重新读取调度顺序'); }}>重新查询\u003c/Button>\n        \u003c/div>\n        \u003cTablePro columns={columns} dataSource={source} pagination={false} manualSort\n            getRowHeight={row => row.id % 5 === 0 ? 56 : 38}\n            onError={error => show(error.message)}\n            style={{ width: '100%', height: '370px', marginBlock: '12px' }} />\n        \u003coutput>{message()}\u003c/output>\n    \u003c/section>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Frow-order.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Frow-order.demo.tsx",
        "density": "regular",
        "group": "增删改、插入与拖拽保存"
    },
    {
        "id": "docs/demos/use-table-data-source.demo.tsx",
        "title": "订阅增量更新 · 仓库出入库",
        "description": "加载 10,000 条仓位库存，按钮操作首行。补货模拟服务端保存，出库通过订阅更新单元格，刷新会复用当前查询条件。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "type",
                "size",
                "disabled",
                "onClick",
                "columns",
                "dataSource"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import Button from \"@crab-dev/rc-button\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type TableQuery } from \"@crab-dev/rc-table-pro\";\n\ninterface Stock {\n    id: number;\n    dataRef: { warehouse: string; sku: string; count: number };\n}\n\nconst columns: ProtocolColumnType[] = [\n    { name: '$.warehouse', title: '仓库', dataType: 'text', width: 120 },\n    { name: '$.sku', title: '商品编码', dataType: 'text', width: 145 },\n    { name: '$.count', title: '库存（件）', dataType: 'number', width: 120 },\n];\n\nexport default function Demo() {\n    let count = 12;\n    let dispatch: (() => void) | undefined;\n    const row = (): Stock => ({ id: 1, dataRef: { warehouse: '杭州一号仓', sku: 'SKU-00001', count } });\n    const stock = useTableDataSource({\n        async query({ signal }: TableQuery) {\n            signal.throwIfAborted();\n            return [row(), ...Array.from({ length: 9_999 }, (_, i) => ({\n                id: i + 2, dataRef: {\n                    warehouse: ['南京江宁仓', '上海嘉定仓', '杭州一号仓'][i % 3],\n                    sku: 'SKU-' + String(i + 2).padStart(5, '0'), count: i * 19 % 247,\n                },\n            }))];\n        },\n        async update(_id: number, changes: { count: number }) {\n            count = changes.count;\n            return row();\n        },\n        subscribe({ update }) {\n            dispatch = () => {\n                count = Math.max(0, count - 1);\n                update(1, { dataRef: row().dataRef });\n            };\n            return () => { dispatch = undefined; };\n        },\n    });\n\n    return (\n        \u003cdiv style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>\n            \u003cButton type=\"button\" size=\"s\" disabled={!stock.total}\n                onClick={async () => { await stock.update(1, { count: stock.data[0].dataRef.count + 5 }); }}>补货 5 件\u003c/Button>\n            \u003cButton type=\"button\" size=\"s\" disabled={!stock.data[0]?.dataRef.count}\n                onClick={() => dispatch?.()}>模拟出库\u003c/Button>\n            \u003cButton type=\"button\" size=\"s\" disabled={!stock.total} onClick={() => stock.query()}>刷新库存\u003c/Button>\n            \u003cTablePro columns={columns} dataSource={stock} style={{ width: '100%', height: '340px' }} />\n        \u003c/div>\n    );\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fuse-table-data-source.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fuse-table-data-source.demo.tsx",
        "density": "regular",
        "group": "增量推送与刷新"
    },
    {
        "id": "docs/demos/auto-refresh.demo.tsx",
        "title": "静默刷新 · 服务实例监控",
        "description": "示例可见时，每 3 秒在后台更新 1,000 个实例的监控指标。刷新时可以继续滚动、选择行或操作侧栏。点击「立即刷新」可手动获取最新数据。",
        "learning": {
            "components": [
                "DataType",
                "TablePro"
            ],
            "props": [
                "types",
                "columns",
                "dataSource",
                "showRowNumber",
                "rowSelection",
                "sideBar",
                "autoRefreshInterval"
            ],
            "events": [],
            "hasState": true
        },
        "sourceCode": "import { useCell, useEffect, useRef } from \"@crab-dev/aot-dom\";\nimport DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { css } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\ninterface MetricRow extends Row {\n    dataRef: {\n        service:    string;\n        instance:   string;\n        cpuPct:     number;\n        memPct:     number;\n        qps:        number;\n        latencyMs:  number;\n        status:     \"healthy\" | \"warning\" | \"critical\";\n        updatedAt:  string;\n    };\n}\n\nconst SERVICES  = [\"auth-service\", \"user-service\", \"order-service\", \"payment-service\", \"notify-service\"];\n\nconst INSTANCES = Array.from({ length: 200 }, (_, i) => \"inst-\" + String(i + 1).padStart(3, \"0\"));\n\nconst STATUSES: MetricRow[\"dataRef\"][\"status\"][] = [\"healthy\", \"warning\", \"critical\"];\n\nconst warningStyle = css`color: ${token.color.feedback.warning.text};`;\n\nconst criticalStyle = css`color: ${token.color.feedback.error.text};`;\n\nconst STATUS_STYLE: Record\u003cstring, string> = {\n    healthy: css`color: ${token.color.feedback.success.text};`,\n    warning: warningStyle,\n    critical: criticalStyle,\n};\n\nfunction generateRows(): MetricRow[] {\n    const now = new Date().toLocaleTimeString(\"zh-CN\");\n    return SERVICES.flatMap((svc, si) =>\n        INSTANCES.map((inst, ii) => {\n            const idx = (si * 3 + ii * 7) % 12;\n            // 每次调用时引入随机抖动，模拟实时监控数据波动\n            const cpu  = Math.min(99, 15 + idx * 7 + Math.round(Math.random() * 20));\n            const mem  = Math.min(99, 30 + idx * 5 + Math.round(Math.random() * 15));\n            const qps  = 100 + idx * 50 + Math.round(Math.random() * 80);\n            const lat  = 5  + idx * 3  + Math.round(Math.random() * 20);\n            const statusIdx = cpu > 80 ? 2 : cpu > 60 ? 1 : 0;\n            return {\n                id: `${si}-${ii}`,\n                dataRef: {\n                    service:   svc,\n                    instance:  inst,\n                    cpuPct:    cpu,\n                    memPct:    mem,\n                    qps,\n                    latencyMs: lat,\n                    status:    STATUSES[statusIdx],\n                    updatedAt: now,\n                },\n            };\n        })\n    );\n}\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.service\",   title: \"服务\",        dataType: \"text\",    width: 160, fixed: \"left\" },\n    { name: \"$.instance\",  title: \"实例\",        dataType: \"text\",    width: 100 },\n    { name: \"$.cpuPct\",   title: \"CPU %\",      dataType: \"percent\", width: 90,  align: \"right\" },\n    { name: \"$.memPct\",   title: \"内存 %\",      dataType: \"percent\", width: 90,  align: \"right\" },\n    { name: \"$.qps\",      title: \"QPS\",         dataType: \"number\",  width: 90,  align: \"right\" },\n    { name: \"$.latencyMs\",title: \"延迟（ms）\",   dataType: \"number\",  width: 100, align: \"right\" },\n    { name: \"$.status\",   title: \"状态\",         dataType: \"status\",  width: 90 },\n    { name: \"$.updatedAt\",title: \"更新时间\",     dataType: \"text\",    width: 120 },\n];\n\nfunction Metric({ value, tone }: { value: string; tone?: string }) {\n    return \u003cspan className={tone}>{value}\u003c/span>;\n}\n\nconst dataTypes: DataTypeItem\u003cMetricRow>[] = [\n    {\n        name: \"percent\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ value }) => {\n                    const n = Number(value ?? 0);\n                    const className = n > 80 ? criticalStyle : n > 60 ? warningStyle : undefined;\n                    return \u003cMetric key={n} value={n + \"%\"} tone={className} />;\n                },\n            },\n        },\n    },\n    {\n        name: \"status\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ value }) => {\n                    const s = String(value ?? \"\");\n                    const LABEL: Record\u003cstring, string> = { healthy: \"正常\", warning: \"告警\", critical: \"严重\" };\n                    return (\n                        \u003cMetric key={s} tone={STATUS_STYLE[s]} value={LABEL[s] ?? s} />\n                    );\n                },\n            },\n        },\n    },\n];\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 100));\n\nconst loadRows = (): Promise\u003cMetricRow[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(generateRows()), 200));\n\nconst containerStyle = css`\n    width: 100%;\n    height: 420px;\n`;\n\nconst AutoRefreshDemo = () => {\n    const container = useRef\u003cHTMLDivElement>(null);\n    const [visible, setVisible] = useCell(false);\n    useEffect(() => {\n        const element = container.current;\n        if (!element) return;\n        let inView = typeof IntersectionObserver === \"undefined\";\n        const sync = () => setVisible(inView && !document.hidden);\n        const observer = inView ? null : new IntersectionObserver(([entry]) => {\n            inView = entry.isIntersecting;\n            sync();\n        });\n        observer?.observe(element);\n        document.addEventListener(\"visibilitychange\", sync);\n        sync();\n        return () => {\n            observer?.disconnect();\n            document.removeEventListener(\"visibilitychange\", sync);\n        };\n    }, []);\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cdiv ref={container} className={containerStyle}>\n            \u003cDataType types={dataTypes}>\n                \u003cTablePro\u003cMetricRow>\n                    className={containerStyle}\n                    columns={loadColumns}\n                    dataSource={dataSource}\n                    showRowNumber={false}\n                    rowSelection={{ type: \"checkbox\" }}\n                    sideBar\n                    autoRefreshInterval={visible() ? 3000 : 0}\n                />\n            \u003c/DataType>\n        \u003c/div>\n    );\n};\n\nexport default AutoRefreshDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fauto-refresh.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fauto-refresh.demo.tsx",
        "density": "regular",
        "group": "增量推送与刷新"
    },
    {
        "id": "docs/demos/refresh.demo.tsx",
        "title": "刷新、定位与焦点 · 调拨记录",
        "description": "刷新后等待完成反馈；定位调拨单 TR-00010 只查找当前页，聚焦按钮将键盘操作交回表格。",
        "learning": {
            "components": [
                "Button",
                "TablePro"
            ],
            "props": [
                "disabled",
                "onClick",
                "ref",
                "columns",
                "dataSource",
                "pagination",
                "showSearchBar",
                "resizable",
                "rowSelection"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useRef, useState } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport Button from \"@crab-dev/rc-button\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type TableProHandle, type TableQuery } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\ninterface ItemRow extends Row { dataRef: { name: string; revision: number } }\n\nconst columns: ProtocolColumnType[] = [\n    { name: '$.name', title: '调拨单号', dataType: 'text', width: 180 },\n    { name: '$.revision', title: '数据版本', dataType: 'number', width: 120 },\n];\n\nconst layout = css`display: flex; flex-direction: column; gap: 12px;`;\n\nconst toolbar = css`display: flex; align-items: center; flex-wrap: wrap; gap: 12px;`;\n\nconst tableStyle = css`width: 100%; height: 360px;`;\n\nexport default function RefreshDemo() {\n    const tableRef = useRef\u003cTableProHandle>(null);\n    // 可变演示数据源：模拟保存后的服务端版本，不承担表格的查询状态管理。\n    const revision = useRef(1);\n    const [busy, setBusy] = useState(false);\n    const [status, setStatus] = useState('尚未手动更新');\n    const request = async (query: TableQuery) => {\n        await new Promise\u003cvoid>(resolve => setTimeout(resolve, 300));\n        query.signal.throwIfAborted();\n        const total = 10_000;\n        const start = (query.page - 1) * query.pageSize;\n        const rows: ItemRow[] = [];\n        for (let i = start; i \u003c Math.min(start + query.pageSize, total); i++) {\n            rows.push({ id: i + 1, dataRef: {\n                name: 'TR-' + String(i + 1).padStart(5, '0'), revision: revision.current,\n            } });\n        }\n        return { rows, total };\n    };\n    const updateAndRefresh = async () => {\n        const table = tableRef.current;\n        if (!table) return;\n        revision.current += 1;\n        setBusy(true);\n        setStatus('正在刷新');\n        try {\n            await table.refresh();\n            setStatus('刷新完成，可以继续后续操作');\n        } catch (error) {\n            if (error instanceof Error && error.name === 'AbortError') {\n                setStatus('本次刷新已取消');\n                return;\n            }\n            setStatus('刷新失败，请重试');\n        } finally {\n            setBusy(false);\n        }\n    };\n    const locateRecord = async () => {\n        const table = tableRef.current;\n        if (!table) return;\n        try {\n            const found = await table.scrollToRow(10, { align: 'center' });\n            setStatus(found ? '已定位调拨单 TR-00010' : '调拨单 TR-00010 不在当前页');\n        } catch (error) {\n            if (error instanceof Error && error.name === 'AbortError') return;\n            setStatus('定位失败');\n        }\n    };\n    const dataSource = useTableDataSource(request);\n    return \u003cdiv className={layout}>\n        \u003cdiv className={toolbar}>\n            \u003cButton disabled={busy} onClick={updateAndRefresh}>更新并刷新\u003c/Button>\n            \u003cButton disabled={busy} onClick={locateRecord}>定位调拨单 TR-00010\u003c/Button>\n            \u003cButton onClick={() => tableRef.current?.focus()}>聚焦表格\u003c/Button>\n            \u003cspan role=\"status\">{status}\u003c/span>\n        \u003c/div>\n        \u003cTablePro\u003cItemRow> ref={tableRef} className={tableStyle} columns={columns} dataSource={dataSource}\n            pagination={{ defaultPageSize: 10 }} showSearchBar resizable rowSelection={{ type: 'checkbox' }} />\n    \u003c/div>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Frefresh.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Frefresh.demo.tsx",
        "density": "regular",
        "group": "增量推送与刷新"
    },
    {
        "id": "docs/demos/export.demo.tsx",
        "title": "CSV 导出 · 万笔设备采购单",
        "description": "设置 exportFileName 后侧边栏出现导出按钮，点击后将当前可见列导出为 UTF-8 CSV 文件。extensions.table.exportValue 可自定义每种数据类型的导出文本——例如将枚举值转换为中文标签，或对数值格式化。",
        "learning": {
            "components": [
                "DataType",
                "TablePro"
            ],
            "props": [
                "types",
                "columns",
                "dataSource",
                "sideBar",
                "exportFileName"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { css } from \"@crab-dev/css\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType } from \"@crab-dev/rc-table-pro\";\nimport { type Row } from \"@crab-dev/rc-table\";\n\ninterface OrderRow extends Row {\n    dataRef: {\n        orderId: string;\n        customer: string;\n        product: string;\n        quantity: number;\n        unitPrice: number;\n        status: \"pending\" | \"shipped\" | \"completed\" | \"cancelled\";\n        orderDate: string;\n    };\n}\n\nconst STATUS_LABEL: Record\u003cstring, string> = {\n    pending:   \"待处理\",\n    shipped:   \"已发货\",\n    completed: \"已完成\",\n    cancelled: \"已取消\",\n};\n\nconst STATUSES = [\"pending\", \"shipped\", \"completed\", \"cancelled\"] as const;\n\nconst PRODUCTS = [\"笔记本电脑\", \"无线鼠标\", \"机械键盘\", \"显示器\", \"耳机\", \"摄像头\"];\n\nconst CUSTOMERS = [\"陈嘉言\", \"叶安\", \"钟宁\", \"林诗涵\", \"何晓云\", \"季明\", \"顾文远\"];\n\nconst ALL_ROWS: OrderRow[] = Array.from({ length: 10_000 }, (_, i) => {\n    const unitPrice = [6599, 129, 459, 1899, 329, 259][i % PRODUCTS.length];\n    const quantity = 1 + (i % 5);\n    return {\n        id: String(i + 1),\n        dataRef: {\n            orderId:   `ORD-${String(i + 1).padStart(5, \"0\")}`,\n            customer:  CUSTOMERS[i % CUSTOMERS.length],\n            product:   PRODUCTS[i % PRODUCTS.length],\n            quantity,\n            unitPrice,\n            status:    STATUSES[i % STATUSES.length],\n            orderDate: `2024-${String((i % 12) + 1).padStart(2, \"0\")}-${String((i % 28) + 1).padStart(2, \"0\")}`,\n        },\n    };\n});\n\nconst COLUMNS: ProtocolColumnType[] = [\n    { name: \"$.orderId\",   title: \"订单号\",   dataType: \"text\",   width: 160, fixed: \"left\" },\n    { name: \"$.customer\",  title: \"客户\",     dataType: \"text\",   width: 100 },\n    { name: \"$.product\",   title: \"商品\",     dataType: \"text\",   width: 160 },\n    { name: \"$.quantity\",  title: \"数量\",     dataType: \"number\", width: 80,  align: \"right\" },\n    { name: \"$.unitPrice\", title: \"单价（元）\", dataType: \"currency\", width: 120, align: \"right\" },\n    { name: \"$.status\",    title: \"状态\",     dataType: \"status\", width: 100 },\n    { name: \"$.orderDate\", title: \"下单日期\",  dataType: \"text\",   width: 140 },\n];\n\nconst dataTypes: DataTypeItem\u003cOrderRow>[] = [\n    {\n        name: \"number\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                exportValue: ({ value: raw }) => String(raw ?? \"\"),\n            },\n        },\n    },\n    {\n        name: \"currency\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                exportValue: ({ value: raw }) => {\n                    const n = Number(raw);\n                    return isNaN(n) ? \"\" : n.toLocaleString(\"zh-CN\");\n                },\n            },\n        },\n    },\n    {\n        name: \"status\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row, column }) => {\n                    const field = String(column.name).replace(/^\\$\\./, \"\") as keyof OrderRow[\"dataRef\"];\n                    const s = String((row as OrderRow).dataRef[field] ?? \"\");\n                    return STATUS_LABEL[s] ?? s;\n                },\n                exportValue: ({ value: raw }) => STATUS_LABEL[raw as string] ?? String(raw ?? \"\"),\n            },\n        },\n    },\n];\n\nconst loadColumns = (): Promise\u003cProtocolColumnType[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(COLUMNS), 150));\n\nconst loadRows = (): Promise\u003cOrderRow[]> =>\n    new Promise((resolve) => setTimeout(() => resolve(ALL_ROWS), 200));\n\nconst containerStyle = css`\n    width: 100%;\n    height: 420px;\n`;\n\nconst ExportDemo = () => {\n    const dataSource = useTableDataSource(loadRows);\n    return (\n        \u003cDataType types={dataTypes}>\n            \u003cTablePro\u003cOrderRow>\n                className={containerStyle}\n                columns={loadColumns}\n                dataSource={dataSource}\n                sideBar\n                exportFileName=\"订单数据\"\n            />\n        \u003c/DataType>\n    );\n};\n\nexport default ExportDemo;\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fexport.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fexport.demo.tsx",
        "density": "regular",
        "group": "数据导出与业务流程"
    },
    {
        "id": "docs/demos/order-operations.demo.tsx",
        "title": "订单履约工作台：跨页查询与拣货",
        "description": "模拟 10,000 笔多区域订单。尝试在右侧筛选「待发货」、按承诺日期排序、跨页选择订单并生成拣货单；搜索、金额汇总和全量导出覆盖全部匹配订单。request 真正处理分页、筛选、排序及 AbortSignal。",
        "learning": {
            "components": [
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "types",
                "type",
                "size",
                "appearance",
                "disabled",
                "onClick",
                "columns",
                "dataSource",
                "sortMode",
                "defaultSortColumns",
                "pagination",
                "resultSelection"
            ],
            "events": [
                "onClick",
                "onExportAll",
                "onRowDoubleClick"
            ],
            "hasState": true
        },
        "sourceCode": "import DataType, { useDataTypes, type DataTypeItem, type DataTypeRegistry } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { useState, useEffect, type Child } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { type Row, getDataValueAccessor } from \"@crab-dev/rc-table\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type Dictionaries, type ResultScope, type ResultSelection, type TableQuery } from \"@crab-dev/rc-table-pro\";\nimport { css, cx } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nfunction collectLeafColumns\u003cC extends { children?: C[] }>(columns: C[]): C[] {\n    return columns.flatMap(col =>\n        col.children?.length ? collectLeafColumns(col.children) : [col]\n    );\n}\n\nfunction exportToCSV\u003cT extends Row>(\n    rawCols: ProtocolColumnType[],\n    rows: T[],\n    registry: DataTypeRegistry\u003cT>,\n    fileName: string,\n    cache?: Dictionaries,\n) {\n    const visibleLeafs = collectLeafColumns(rawCols).filter(col => !col.hidden);\n    const escape = (v: string) => `\"${v.replace(/\"/g, '\"\"')}\"`;\n    const header = visibleLeafs.map(col => escape(String(col.title ?? col.name))).join(\",\");\n    const fields = visibleLeafs.map(col => ({\n        read: getDataValueAccessor(col.name).get,\n        dict: col.dict,\n        format: registry.get(col.dataType ?? '')?.extensions?.table?.exportValue,\n    }));\n    const body = rows.map(row => fields.map(({ read, format, dict }) => {\n        const value = read(row.dataRef);\n        const label = dict && cache?.read(dict, row.dataRef).options().find(o => o.value === value)?.label;\n        return escape(format ? format({ value, row }) : label ?? String(value ?? \"\"));\n    }).join(\",\"));\n    const csv = \"﻿\" + [header, ...body].join(\"\\r\\n\");\n    const blob = new Blob([csv], { type: \"text/csv;charset=utf-8\" });\n    const url = URL.createObjectURL(blob);\n    const a = document.createElement(\"a\");\n    a.href = url;\n    a.download = `${fileName}.csv`;\n    document.body.appendChild(a);\n    a.click();\n    document.body.removeChild(a);\n    URL.revokeObjectURL(url);\n}\n\nconst formatCny = (value: number) => new Intl.NumberFormat(\"zh-CN\", {\n    style: \"currency\", currency: \"CNY\", maximumFractionDigits: 0,\n}).format(value);\n\nfunction KeywordFilter({ label, value, onValueChange }: {\n    label: string;\n    value: string;\n    onValueChange: (value: string) => void;\n}) {\n    const [draft, setDraft] = useState(value);\n    useEffect(() => { setDraft(value); });\n    return (\n        \u003cLineEdit\n            aria-label={`筛选${label}`}\n            size=\"small\"\n            value={draft}\n            placeholder=\"输入后按回车\"\n            onChange={event => setDraft(event.currentTarget.value)}\n            onKeyDown={event => { if (event.key === \"Enter\") onValueChange(draft.trim()); }}\n        />\n    );\n}\n\nconst frameStyle = css`\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: ${token.space['stack-gap']};\n    min-width: 0;\n    color: ${token.color.text.primary};\n    font-family: ${token.font.family.body};\n`;\n\nconst headingStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    align-items: flex-end;\n    gap: ${token.space['component-gap']};\n`;\n\nconst titleStyle = css`\n    margin: 0;\n    font-size: ${token.font.size.subhead};\n    font-weight: ${token.font.weight.strong};\n`;\n\nconst descriptionStyle = css`\n    margin: ${token.space['inline-gap']} 0 0;\n    color: ${token.color.text.secondary};\n    font-size: ${token.font.size.caption};\n`;\n\nconst metricsStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n    margin: 0;\n`;\n\nconst metricStyle = css`\n    display: grid;\n    gap: ${token.space['inline-gap']};\n    flex: 1 1 0;\n    min-width: min-content;\n    max-width: calc(${token.size[96]} + ${token.size[32]});\n    padding: ${token.space['component-gap']} min(2%, ${token.space['stack-gap']});\n    border-radius: ${token.shape.medium};\n    background: ${token.color.surface.container};\n    dt { color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }\n    dd { margin: 0; font-size: ${token.font.size.subhead}; font-weight: ${token.font.weight.strong}; }\n`;\n\nconst feedbackStyle = css`\n    min-height: ${token.size[32]};\n    display: flex;\n    align-items: center;\n    color: ${token.color.text.secondary};\n    font-size: ${token.font.size.caption};\n`;\n\nfunction ScenarioFrame({ title, description, metrics, actions, feedback, children }: {\n    title: string;\n    description: string;\n    metrics: Array\u003c{ label: string; value: string }>;\n    actions?: Child;\n    feedback: string;\n    children: Child;\n}) {\n    return (\n        \u003csection className={frameStyle} aria-label={title}>\n            \u003cdiv className={headingStyle}>\n                \u003cdiv>\u003ch3 className={titleStyle}>{title}\u003c/h3>\u003cp className={descriptionStyle}>{description}\u003c/p>\u003c/div>\n                {actions}\n            \u003c/div>\n            \u003cdl className={metricsStyle}>\n                {metrics.map(metric => (\n                    \u003cdiv className={metricStyle} key={metric.label}>\n                        \u003cdt>{metric.label}\u003c/dt>\u003cdd>{metric.value}\u003c/dd>\n                    \u003c/div>\n                ))}\n            \u003c/dl>\n            \u003cdiv className={feedbackStyle} role=\"status\" aria-live=\"polite\">{feedback}\u003c/div>\n            {children}\n        \u003c/section>\n    );\n}\n\nconst scenarioTableStyle = css`\n    width: 100%;\n    height: calc(${token.size[96]} * 5 + ${token.size[48]});\n    min-height: calc(${token.size[96]} * 3);\n`;\n\nconst pillSuccessStyle = css`color: ${token.color.feedback.success.text}; background: ${token.color.feedback.success.background};`;\n\nconst pillWarningStyle = css`color: ${token.color.feedback.warning.text}; background: ${token.color.feedback.warning.background};`;\n\nconst pillErrorStyle = css`color: ${token.color.feedback.error.text}; background: ${token.color.feedback.error.background};`;\n\nconst pillInfoStyle = css`color: ${token.color.feedback.info.text}; background: ${token.color.feedback.info.background};`;\n\nconst pillBaseStyle = css`\n    display: inline-flex;\n    align-items: center;\n    padding: ${token.space['inline-gap']} ${token.space['component-gap']};\n    border-radius: ${token.shape.full};\n    font-size: ${token.font.size.caption};\n    font-weight: ${token.font.weight.label};\n    white-space: nowrap;\n`;\n\nfunction StatusPill({ children, tone }: { children: Child; tone: \"success\" | \"warning\" | \"error\" | \"info\" }) {\n    const toneStyle = {\n        success: pillSuccessStyle,\n        warning: pillWarningStyle,\n        error: pillErrorStyle,\n        info: pillInfoStyle,\n    }[tone];\n    return \u003cspan className={cx(pillBaseStyle, toneStyle)}>{children}\u003c/span>;\n}\n\nfunction waitForScenarioRequest(signal: AbortSignal, duration = 180): Promise\u003cvoid> {\n    return new Promise((resolve, reject) => {\n        if (signal.aborted) { reject(new Error(\"请求已取消\")); return; }\n        const finish = () => { signal.removeEventListener(\"abort\", abort); resolve(); };\n        const timer = setTimeout(finish, duration);\n        const abort = () => {\n            clearTimeout(timer);\n            signal.removeEventListener(\"abort\", abort);\n            reject(new Error(\"请求已取消\"));\n        };\n        signal.addEventListener(\"abort\", abort, { once: true });\n    });\n}\n\ntype OrderStatus = \"待审核\" | \"待发货\" | \"运输中\" | \"已完成\" | \"异常\";\n\ninterface OrderRow extends Row {\n    dataRef: {\n        orderNo: string;\n        merchant: string;\n        region: string;\n        channel: string;\n        itemCount: number;\n        amount: number;\n        promiseDate: string;\n        status: OrderStatus;\n    };\n}\n\nconst merchants = [\"青禾数码\", \"远山家居\", \"星舟生活\", \"拾光电器\", \"北辰文具\", \"云岸户外\"];\n\nconst regions = [\"华北\", \"华东\", \"华南\", \"西南\"];\n\nconst channels = [\"官网\", \"门店\", \"企业采购\"];\n\nconst statuses: OrderStatus[] = [\"待发货\", \"待审核\", \"运输中\", \"已完成\", \"待发货\", \"待发货\", \"异常\"];\n\nconst orders: OrderRow[] = Array.from({ length: 10_000 }, (_, index) => {\n    const itemCount = index % 8 + 1;\n    return {\n        id: `ORD-26-${String(index + 1).padStart(5, \"0\")}`,\n        dataRef: {\n            orderNo: `ORD-26-${String(index + 1).padStart(5, \"0\")}`,\n            merchant: merchants[(index * 7) % merchants.length],\n            region: regions[(index * 3) % regions.length],\n            channel: channels[(index * 5) % channels.length],\n            itemCount,\n            amount: itemCount * (189 + (index % 17) * 73),\n            promiseDate: `2026-10-${String(index % 28 + 1).padStart(2, \"0\")}`,\n            status: statuses[(index * 11) % statuses.length],\n        },\n    };\n});\n\nconst columns: ProtocolColumnType[] = [\n    { name: \"$.orderNo\", title: \"订单编号\", dataType: \"order-id\", width: 134, sortable: true },\n    { name: \"$.merchant\", title: \"商户\", dataType: \"text\", width: 142 },\n    { name: \"$.region\", title: \"区域\", dataType: \"region\", width: 92, filterable: true },\n    { name: \"$.channel\", title: \"渠道\", dataType: \"channel\", width: 110, filterable: true },\n    { name: \"$.itemCount\", title: \"件数\", dataType: \"number\", width: 75, align: \"right\", sortable: true },\n    { name: \"$.amount\", title: \"应收金额\", dataType: \"money\", width: 132, align: \"right\", sortable: true },\n    { name: \"$.promiseDate\", title: \"承诺送达\", dataType: \"text\", width: 130, sortable: true },\n    { name: \"$.status\", title: \"履约状态\", dataType: \"status\", width: 116, filterable: true },\n];\n\nconst dataTypes: DataTypeItem\u003cOrderRow>[] = [\n    {\n        name: \"order-id\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                summaryRender: () => \"本页合计\",\n            },\n        },\n    },\n    {\n        name: \"region\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: props => \u003cKeywordFilter label=\"区域\" {...props} />,\n            },\n        },\n    },\n    {\n        name: \"channel\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: props => \u003cKeywordFilter label=\"渠道\" {...props} />,\n            },\n        },\n    },\n    {\n        name: \"money\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => formatCny(row.dataRef.amount),\n                summaryRender: ({ rows }) => formatCny(rows.reduce((sum, row) => sum + row.dataRef.amount, 0)),\n                exportValue: ({ value: raw }) => String(raw ?? \"\"),\n            },\n        },\n    },\n    {\n        name: \"status\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => {\n                    const status = row.dataRef.status;\n                    const tone = status === \"已完成\" ? \"success\" : status === \"异常\" ? \"error\" : status === \"待发货\" ? \"warning\" : \"info\";\n                    return \u003cStatusPill tone={tone}>{status}\u003c/StatusPill>;\n                },\n                filterEditor: props => \u003cKeywordFilter label=\"履约状态\" {...props} />,\n                getSearchText: row => row.dataRef.status,\n            },\n        },\n    },\n];\n\nfunction matchesOrder(row: OrderRow, { filters, keyword }: ResultScope) {\n    return (!keyword || Object.values(row.dataRef).some(value => String(value).includes(keyword)))\n        && Object.entries(filters).every(([column, term]) => {\n        const field = column.replace(/^\\$\\./, \"\") as keyof OrderRow[\"dataRef\"];\n        return String(row.dataRef[field] ?? \"\").includes(term.trim());\n    });\n}\n\nfunction matchingOrders(query: Omit\u003cTableQuery, 'page' | 'pageSize'>) {\n    return orders.filter(row => matchesOrder(row, query)).sort((left, right) => {\n        for (const item of query.sort) {\n            const field = item.columnName.replace(/^\\$\\./, \"\") as keyof OrderRow[\"dataRef\"];\n            const a = left.dataRef[field];\n            const b = right.dataRef[field];\n            const comparison = typeof a === \"number\" && typeof b === \"number\"\n                ? a - b : String(a).localeCompare(String(b), \"zh-CN\");\n            if (comparison !== 0) return item.direction === \"asc\" ? comparison : -comparison;\n        }\n        return left.dataRef.orderNo.localeCompare(right.dataRef.orderNo);\n    });\n}\n\nasync function requestOrders(query: TableQuery) {\n    await waitForScenarioRequest(query.signal);\n    const sorted = matchingOrders(query);\n    const { page, pageSize } = query;\n    return { rows: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length,\n        summary: { '$.orderNo': '匹配订单合计', '$.amount': formatCny(sorted.reduce((sum, row) => sum + row.dataRef.amount, 0)) } };\n}\n\nexport default function OrderOperationsDemo() {\n    return \u003cDataType types={dataTypes}>\u003cOrders />\u003c/DataType>;\n}\n\nfunction Orders() {\n    const registry = useDataTypes\u003cOrderRow>();\n    const [selection, setSelection] = useState\u003cResultSelection>({ mode: 'ids', ids: new Set() });\n    const [feedback, setFeedback] = useState(\"从右侧过滤器选择区域、渠道或状态；表头可排序。\");\n    const selectedOrders = orders.filter(order => selection.mode === 'ids' ? selection.ids.has(order.id)\n        : matchesOrder(order, selection.scope) && !selection.excludedIds.has(order.id));\n    const pickable = selectedOrders.filter(order => order.dataRef.status === \"待发货\");\n\n    const dataSource = useTableDataSource(requestOrders);\n    return (\n        \u003cScenarioFrame\n            title=\"订单履约 · 当日拣货\"\n            description=\"查询与排序由模拟服务端完成；勾选可跨页保留，异常及非待发货订单不能选。\"\n            metrics={[\n                { label: \"全量订单池\", value: `${orders.length} 笔` },\n                { label: \"全量待发货\", value: `${orders.filter(order => order.dataRef.status === \"待发货\").length} 笔` },\n                { label: \"已选拣货\", value: `${pickable.length} 笔` },\n            ]}\n            actions={\u003cButton type=\"button\" size=\"s\" appearance=\"primary\" disabled={pickable.length === 0} onClick={() => {\n                setFeedback(`已生成模拟拣货单：${pickable.length} 笔、${pickable.reduce((sum, order) => sum + order.dataRef.itemCount, 0)} 件商品。`);\n                setSelection({ mode: 'ids', ids: new Set() });\n            }}>生成拣货单\u003c/Button>}\n            feedback={feedback}\n        >\n            \u003cTablePro\u003cOrderRow>\n                className={scenarioTableStyle}\n                columns={columns}\n                dataSource={dataSource}\n                sortMode=\"server\"\n                defaultSortColumns={[{ columnName: \"$.promiseDate\", direction: \"asc\" }]}\n                pagination={{ defaultPageSize: 20, pageSizeOptions: [10, 20, 50], showSizeChanger: true, showTotal: true }}\n                resultSelection={{ value: selection, onValueChange: setSelection, getDisabled: row => row.dataRef.status !== '待发货' }}\n                searchMode=\"server\"\n                onExportAll={async query => {\n                    await waitForScenarioRequest(query.signal);\n                    exportToCSV(columns, matchingOrders(query), registry, '履约订单-全部匹配');\n                }}\n                onRowDoubleClick={row => setFeedback(row.dataRef.orderNo + ' · ' + row.dataRef.merchant + ' · ' + row.dataRef.status)}\n                sideBar\n                filterBar\n                showRowNumber={false}\n                showSearchBar\n                showSummary\n                resizable\n                exportFileName=\"履约订单-当前页\"\n            />\n        \u003c/ScenarioFrame>\n    );\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Forder-operations.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Forder-operations.demo.tsx",
        "density": "regular",
        "group": "数据导出与业务流程"
    },
    {
        "id": "docs/demos/inventory-planning.demo.tsx",
        "title": "库存补货决策：仓库分组与汇总",
        "description": "模拟 10,000 条真实库存组合。按仓库分组，查看可用库存、7 日需求及补货建议；展开行看供应商和采购提前期，筛选缺货风险后勾选并生成模拟采购建议。底部汇总随筛选结果变化。",
        "learning": {
            "components": [
                "Button",
                "DataType",
                "TablePro"
            ],
            "props": [
                "type",
                "size",
                "appearance",
                "disabled",
                "onClick",
                "types",
                "columns",
                "dataSource",
                "pagination",
                "groupBy",
                "defaultExpandAll",
                "showSummary"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { useState, type Key, useEffect, type Child } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { type Row } from \"@crab-dev/rc-table\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type TableQuery } from \"@crab-dev/rc-table-pro\";\nimport { css, cx } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nfunction KeywordFilter({ label, value, onValueChange }: {\n    label: string;\n    value: string;\n    onValueChange: (value: string) => void;\n}) {\n    const [draft, setDraft] = useState(value);\n    useEffect(() => { setDraft(value); });\n    return (\n        \u003cLineEdit\n            aria-label={`筛选${label}`}\n            size=\"small\"\n            value={draft}\n            placeholder=\"输入后按回车\"\n            onChange={event => setDraft(event.currentTarget.value)}\n            onKeyDown={event => { if (event.key === \"Enter\") onValueChange(draft.trim()); }}\n        />\n    );\n}\n\nconst frameStyle = css`\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: ${token.space['stack-gap']};\n    min-width: 0;\n    color: ${token.color.text.primary};\n    font-family: ${token.font.family.body};\n`;\n\nconst headingStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    align-items: flex-end;\n    gap: ${token.space['component-gap']};\n`;\n\nconst titleStyle = css`\n    margin: 0;\n    font-size: ${token.font.size.subhead};\n    font-weight: ${token.font.weight.strong};\n`;\n\nconst descriptionStyle = css`\n    margin: ${token.space['inline-gap']} 0 0;\n    color: ${token.color.text.secondary};\n    font-size: ${token.font.size.caption};\n`;\n\nconst metricsStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n    margin: 0;\n`;\n\nconst metricStyle = css`\n    display: grid;\n    gap: ${token.space['inline-gap']};\n    flex: 1 1 0;\n    min-width: min-content;\n    max-width: calc(${token.size[96]} + ${token.size[32]});\n    padding: ${token.space['component-gap']} min(2%, ${token.space['stack-gap']});\n    border-radius: ${token.shape.medium};\n    background: ${token.color.surface.container};\n    dt { color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }\n    dd { margin: 0; font-size: ${token.font.size.subhead}; font-weight: ${token.font.weight.strong}; }\n`;\n\nconst feedbackStyle = css`\n    min-height: ${token.size[32]};\n    display: flex;\n    align-items: center;\n    color: ${token.color.text.secondary};\n    font-size: ${token.font.size.caption};\n`;\n\nfunction ScenarioFrame({ title, description, metrics, actions, feedback, children }: {\n    title: string;\n    description: string;\n    metrics: Array\u003c{ label: string; value: string }>;\n    actions?: Child;\n    feedback: string;\n    children: Child;\n}) {\n    return (\n        \u003csection className={frameStyle} aria-label={title}>\n            \u003cdiv className={headingStyle}>\n                \u003cdiv>\u003ch3 className={titleStyle}>{title}\u003c/h3>\u003cp className={descriptionStyle}>{description}\u003c/p>\u003c/div>\n                {actions}\n            \u003c/div>\n            \u003cdl className={metricsStyle}>\n                {metrics.map(metric => (\n                    \u003cdiv className={metricStyle} key={metric.label}>\n                        \u003cdt>{metric.label}\u003c/dt>\u003cdd>{metric.value}\u003c/dd>\n                    \u003c/div>\n                ))}\n            \u003c/dl>\n            \u003cdiv className={feedbackStyle} role=\"status\" aria-live=\"polite\">{feedback}\u003c/div>\n            {children}\n        \u003c/section>\n    );\n}\n\nconst scenarioTableStyle = css`\n    width: 100%;\n    height: calc(${token.size[96]} * 5 + ${token.size[48]});\n    min-height: calc(${token.size[96]} * 3);\n`;\n\nconst pillSuccessStyle = css`color: ${token.color.feedback.success.text}; background: ${token.color.feedback.success.background};`;\n\nconst pillWarningStyle = css`color: ${token.color.feedback.warning.text}; background: ${token.color.feedback.warning.background};`;\n\nconst pillErrorStyle = css`color: ${token.color.feedback.error.text}; background: ${token.color.feedback.error.background};`;\n\nconst pillInfoStyle = css`color: ${token.color.feedback.info.text}; background: ${token.color.feedback.info.background};`;\n\nconst pillBaseStyle = css`\n    display: inline-flex;\n    align-items: center;\n    padding: ${token.space['inline-gap']} ${token.space['component-gap']};\n    border-radius: ${token.shape.full};\n    font-size: ${token.font.size.caption};\n    font-weight: ${token.font.weight.label};\n    white-space: nowrap;\n`;\n\nfunction StatusPill({ children, tone }: { children: Child; tone: \"success\" | \"warning\" | \"error\" | \"info\" }) {\n    const toneStyle = {\n        success: pillSuccessStyle,\n        warning: pillWarningStyle,\n        error: pillErrorStyle,\n        info: pillInfoStyle,\n    }[tone];\n    return \u003cspan className={cx(pillBaseStyle, toneStyle)}>{children}\u003c/span>;\n}\n\nfunction waitForScenarioRequest(signal: AbortSignal, duration = 180): Promise\u003cvoid> {\n    return new Promise((resolve, reject) => {\n        if (signal.aborted) { reject(new Error(\"请求已取消\")); return; }\n        const finish = () => { signal.removeEventListener(\"abort\", abort); resolve(); };\n        const timer = setTimeout(finish, duration);\n        const abort = () => {\n            clearTimeout(timer);\n            signal.removeEventListener(\"abort\", abort);\n            reject(new Error(\"请求已取消\"));\n        };\n        signal.addEventListener(\"abort\", abort, { once: true });\n    });\n}\n\ntype StockHealth = \"需补货\" | \"关注\" | \"充足\";\n\ninterface InventoryRow extends Row {\n    dataRef: {\n        sku: string;\n        product: string;\n        warehouse: string;\n        supplier: string;\n        leadDays: number;\n        onHand: number;\n        reserved: number;\n        available: number;\n        demand7d: number;\n        reorderPoint: number;\n        suggestedBuy: number;\n        health: StockHealth;\n    };\n}\n\nconst warehouses = [\"上海一号仓\", \"北京中心仓\", \"广州南区仓\", \"成都西区仓\"];\n\nconst suppliers = [\"晨光供应链\", \"景行制造\", \"北辰工厂\", \"远航贸易\"];\n\nconst products = [\"便携显示器\", \"机械键盘\", \"无线耳机\", \"升降桌\", \"智能台灯\", \"视频会议摄像头\", \"笔记本支架\", \"扩展坞\"];\n\nconst inventory: InventoryRow[] = Array.from({ length: 10_000 }, (_, index) => {\n    const skuIndex = Math.floor(index / warehouses.length);\n    const warehouseIndex = index % warehouses.length;\n    const onHand = 12 + (index * 19) % 180;\n    const reserved = Math.min(onHand, (index * 7) % 45);\n    const available = Math.max(0, onHand - reserved);\n    const demand7d = 24 + (index * 11) % 94;\n    const reorderPoint = Math.ceil(demand7d * 1.25);\n    const suggestedBuy = Math.max(0, reorderPoint + demand7d - available);\n    const health: StockHealth = available \u003c reorderPoint ? \"需补货\" : available \u003c reorderPoint + 28 ? \"关注\" : \"充足\";\n    return {\n        id: `SKU-${String(skuIndex + 1).padStart(5, \"0\")}-${warehouseIndex}`,\n        dataRef: {\n            sku: `SKU-${String(skuIndex + 1).padStart(5, \"0\")}`,\n            product: products[skuIndex % products.length],\n            warehouse: warehouses[warehouseIndex],\n            supplier: suppliers[(skuIndex * 5) % suppliers.length],\n            leadDays: 3 + skuIndex % 12,\n            onHand, reserved, available, demand7d, reorderPoint, suggestedBuy, health,\n        },\n    };\n});\n\nconst columns: ProtocolColumnType[] = [\n    { name: \"$.sku\", title: \"SKU\", dataType: \"sku\", width: 142, fixed: \"left\" },\n    { name: \"$.product\", title: \"商品\", dataType: \"text\", width: 176 },\n    { name: \"$.warehouse\", title: \"仓库\", dataType: \"warehouse\", width: 136, filterable: true },\n    { name: \"stock\", title: \"库存\", dataType: \"group\", children: [\n        { name: \"$.onHand\", title: \"现货\", dataType: \"number\", width: 78, align: \"right\" },\n        { name: \"$.reserved\", title: \"占用\", dataType: \"number\", width: 78, align: \"right\" },\n        { name: \"$.available\", title: \"可用\", dataType: \"available\", width: 84, align: \"right\" },\n    ] },\n    { name: \"planning\", title: \"补货测算\", dataType: \"group\", children: [\n        { name: \"$.demand7d\", title: \"7 日需求\", dataType: \"demand\", width: 96, align: \"right\" },\n        { name: \"$.reorderPoint\", title: \"补货点\", dataType: \"number\", width: 88, align: \"right\" },\n        { name: \"$.suggestedBuy\", title: \"建议采购\", dataType: \"suggested\", width: 104, align: \"right\" },\n    ] },\n    { name: \"$.health\", title: \"库存判断\", dataType: \"health\", width: 106, fixed: \"right\", filterable: true },\n];\n\nconst dataTypes: DataTypeItem\u003cInventoryRow>[] = [\n    {\n        name: \"sku\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                summaryRender: () => \"筛选后合计\",\n            },\n        },\n    },\n    {\n        name: \"warehouse\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: props => \u003cKeywordFilter label=\"仓库\" {...props} />,\n            },\n        },\n    },\n    {\n        name: \"available\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                summaryRender: ({ rows }) => rows.reduce((sum, row) => sum + row.dataRef.available, 0).toLocaleString(\"zh-CN\"),\n            },\n        },\n    },\n    {\n        name: \"demand\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                summaryRender: ({ rows }) => rows.reduce((sum, row) => sum + row.dataRef.demand7d, 0).toLocaleString(\"zh-CN\"),\n            },\n        },\n    },\n    {\n        name: \"suggested\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                summaryRender: ({ rows }) => rows.reduce((sum, row) => sum + row.dataRef.suggestedBuy, 0).toLocaleString(\"zh-CN\"),\n            },\n        },\n    },\n    {\n        name: \"health\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => \u003cStatusPill tone={row.dataRef.health === \"需补货\" ? \"error\" : row.dataRef.health === \"关注\" ? \"warning\" : \"success\"}>{row.dataRef.health}\u003c/StatusPill>,\n                filterEditor: props => \u003cKeywordFilter label=\"库存判断\" {...props} />,\n                getSearchText: row => row.dataRef.health,\n            },\n        },\n    },\n];\n\nasync function requestInventory({ filters, signal }: TableQuery) {\n    await waitForScenarioRequest(signal);\n    const rows = inventory.filter(row => Object.entries(filters).every(([column, term]) => {\n        const field = column.replace(/^\\$\\./, \"\") as keyof InventoryRow[\"dataRef\"];\n        return String(row.dataRef[field] ?? \"\").includes(term.trim());\n    })).sort((left, right) => left.dataRef.warehouse.localeCompare(right.dataRef.warehouse, \"zh-CN\")\n        || left.dataRef.sku.localeCompare(right.dataRef.sku));\n    return { rows, total: rows.length };\n}\n\nexport default function InventoryPlanningDemo() {\n    const [selectedIds, setSelectedIds] = useState\u003cSet\u003cKey>>(new Set());\n    const [feedback, setFeedback] = useState(\"展开任意商品可查看供应商和采购提前期；汇总显示当前筛选结果。\");\n    const selected = inventory.filter(row => selectedIds.has(row.id));\n    const suggestedUnits = selected.reduce((sum, row) => sum + row.dataRef.suggestedBuy, 0);\n\n    const dataSource = useTableDataSource(requestInventory);\n    return (\n        \u003cScenarioFrame\n            title=\"供应链 · 补货决策\"\n            description=\"仓库分组 + 多级表头 + 虚拟滚动；当前库存快照可直接筛选和汇总。\"\n            metrics={[\n                { label: \"全量 SKU × 仓库\", value: `${inventory.length} 条` },\n                { label: \"全量需补货\", value: `${inventory.filter(row => row.dataRef.health === \"需补货\").length} 条` },\n                { label: \"已选建议采购\", value: `${suggestedUnits.toLocaleString(\"zh-CN\")} 件` },\n            ]}\n            actions={\u003cButton type=\"button\" size=\"s\" appearance=\"primary\" disabled={selected.length === 0} onClick={() => {\n                setFeedback(`已生成模拟采购建议：${selected.length} 个库存组合，建议采购 ${suggestedUnits.toLocaleString(\"zh-CN\")} 件。`);\n                setSelectedIds(new Set());\n            }}>生成采购建议\u003c/Button>}\n            feedback={feedback}\n        >\n            \u003cDataType types={dataTypes}>\n                \u003cTablePro\u003cInventoryRow>\n                    className={scenarioTableStyle}\n                    columns={columns}\n                    dataSource={dataSource}\n                    pagination={false}\n                    groupBy={[\"$.warehouse\"]}\n                    defaultExpandAll\n                    showSummary\n                    rowSelection={{ type: \"checkbox\", selectedRowIds: selectedIds, onSelectedRowIdsChange: ids => setSelectedIds(ids), getDisabled: row => row.dataRef.health !== \"需补货\" }}\n                    expandedRowRender={row => \u003cdiv>供应商：{row.dataRef.supplier}　·　采购提前期：{row.dataRef.leadDays} 天　·　补货点：{row.dataRef.reorderPoint} 件\u003c/div>}\n                    expandedRowHeight={72}\n                    sideBar\n                    filterBar\n                    resizable\n                    draggableColumns\n                    showSearchBar\n                    exportFileName=\"库存补货-筛选结果\"\n                />\n            \u003c/DataType>\n        \u003c/ScenarioFrame>\n    );\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Finventory-planning.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Finventory-planning.demo.tsx",
        "density": "regular",
        "group": "数据导出与业务流程"
    },
    {
        "id": "docs/demos/receivables-review.demo.tsx",
        "title": "应收账款复核：持久化视图与催收清单",
        "description": "模拟 10,000 张企业发票（固定快照日 2026-09-24）。筛选客户、负责人或风险等级；拖拽和固定列会写入 localStorage，刷新页面仍保留视图。底部汇总和 CSV 涵盖全部筛选结果，选择逾期发票生成模拟催收计划。",
        "learning": {
            "components": [
                "Button",
                "DataType",
                "TablePro"
            ],
            "props": [
                "type",
                "size",
                "appearance",
                "onClick",
                "disabled",
                "types",
                "columns",
                "dataSource",
                "pagination",
                "defaultSortColumns",
                "rowSelection",
                "showSummary"
            ],
            "events": [
                "onClick",
                "onStateChange"
            ],
            "hasState": true
        },
        "sourceCode": "import DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport { useEffect, useState, type Key, type Child } from \"@crab-dev/aot-dom\";\nimport Button from \"@crab-dev/rc-button\";\nimport { type Row } from \"@crab-dev/rc-table\";\nimport TablePro, { useTableDataSource, type ProtocolColumnType, type ProtocolTableState, type TableQuery } from \"@crab-dev/rc-table-pro\";\nimport { css, cx } from \"@crab-dev/css\";\nimport token from \"@crab-dev/rc-token-semantic\";\n\nconst formatCny = (value: number) => new Intl.NumberFormat(\"zh-CN\", {\n    style: \"currency\", currency: \"CNY\", maximumFractionDigits: 0,\n}).format(value);\n\nfunction KeywordFilter({ label, value, onValueChange }: {\n    label: string;\n    value: string;\n    onValueChange: (value: string) => void;\n}) {\n    const [draft, setDraft] = useState(value);\n    useEffect(() => { setDraft(value); });\n    return (\n        \u003cLineEdit\n            aria-label={`筛选${label}`}\n            size=\"small\"\n            value={draft}\n            placeholder=\"输入后按回车\"\n            onChange={event => setDraft(event.currentTarget.value)}\n            onKeyDown={event => { if (event.key === \"Enter\") onValueChange(draft.trim()); }}\n        />\n    );\n}\n\nconst frameStyle = css`\n    display: grid;\n    grid-template-columns: minmax(0, 1fr);\n    gap: ${token.space['stack-gap']};\n    min-width: 0;\n    color: ${token.color.text.primary};\n    font-family: ${token.font.family.body};\n`;\n\nconst headingStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    align-items: flex-end;\n    gap: ${token.space['component-gap']};\n`;\n\nconst titleStyle = css`\n    margin: 0;\n    font-size: ${token.font.size.subhead};\n    font-weight: ${token.font.weight.strong};\n`;\n\nconst descriptionStyle = css`\n    margin: ${token.space['inline-gap']} 0 0;\n    color: ${token.color.text.secondary};\n    font-size: ${token.font.size.caption};\n`;\n\nconst metricsStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n    margin: 0;\n`;\n\nconst metricStyle = css`\n    display: grid;\n    gap: ${token.space['inline-gap']};\n    flex: 1 1 0;\n    min-width: min-content;\n    max-width: calc(${token.size[96]} + ${token.size[32]});\n    padding: ${token.space['component-gap']} min(2%, ${token.space['stack-gap']});\n    border-radius: ${token.shape.medium};\n    background: ${token.color.surface.container};\n    dt { color: ${token.color.text.secondary}; font-size: ${token.font.size.caption}; }\n    dd { margin: 0; font-size: ${token.font.size.subhead}; font-weight: ${token.font.weight.strong}; }\n`;\n\nconst feedbackStyle = css`\n    min-height: ${token.size[32]};\n    display: flex;\n    align-items: center;\n    color: ${token.color.text.secondary};\n    font-size: ${token.font.size.caption};\n`;\n\nfunction ScenarioFrame({ title, description, metrics, actions, feedback, children }: {\n    title: string;\n    description: string;\n    metrics: Array\u003c{ label: string; value: string }>;\n    actions?: Child;\n    feedback: string;\n    children: Child;\n}) {\n    return (\n        \u003csection className={frameStyle} aria-label={title}>\n            \u003cdiv className={headingStyle}>\n                \u003cdiv>\u003ch3 className={titleStyle}>{title}\u003c/h3>\u003cp className={descriptionStyle}>{description}\u003c/p>\u003c/div>\n                {actions}\n            \u003c/div>\n            \u003cdl className={metricsStyle}>\n                {metrics.map(metric => (\n                    \u003cdiv className={metricStyle} key={metric.label}>\n                        \u003cdt>{metric.label}\u003c/dt>\u003cdd>{metric.value}\u003c/dd>\n                    \u003c/div>\n                ))}\n            \u003c/dl>\n            \u003cdiv className={feedbackStyle} role=\"status\" aria-live=\"polite\">{feedback}\u003c/div>\n            {children}\n        \u003c/section>\n    );\n}\n\nconst scenarioActionsStyle = css`\n    display: flex;\n    flex-wrap: wrap;\n    gap: ${token.space['component-gap']};\n`;\n\nconst scenarioTableStyle = css`\n    width: 100%;\n    height: calc(${token.size[96]} * 5 + ${token.size[48]});\n    min-height: calc(${token.size[96]} * 3);\n`;\n\nconst pillSuccessStyle = css`color: ${token.color.feedback.success.text}; background: ${token.color.feedback.success.background};`;\n\nconst pillWarningStyle = css`color: ${token.color.feedback.warning.text}; background: ${token.color.feedback.warning.background};`;\n\nconst pillErrorStyle = css`color: ${token.color.feedback.error.text}; background: ${token.color.feedback.error.background};`;\n\nconst pillInfoStyle = css`color: ${token.color.feedback.info.text}; background: ${token.color.feedback.info.background};`;\n\nconst pillBaseStyle = css`\n    display: inline-flex;\n    align-items: center;\n    padding: ${token.space['inline-gap']} ${token.space['component-gap']};\n    border-radius: ${token.shape.full};\n    font-size: ${token.font.size.caption};\n    font-weight: ${token.font.weight.label};\n    white-space: nowrap;\n`;\n\nfunction StatusPill({ children, tone }: { children: Child; tone: \"success\" | \"warning\" | \"error\" | \"info\" }) {\n    const toneStyle = {\n        success: pillSuccessStyle,\n        warning: pillWarningStyle,\n        error: pillErrorStyle,\n        info: pillInfoStyle,\n    }[tone];\n    return \u003cspan className={cx(pillBaseStyle, toneStyle)}>{children}\u003c/span>;\n}\n\nfunction waitForScenarioRequest(signal: AbortSignal, duration = 180): Promise\u003cvoid> {\n    return new Promise((resolve, reject) => {\n        if (signal.aborted) { reject(new Error(\"请求已取消\")); return; }\n        const finish = () => { signal.removeEventListener(\"abort\", abort); resolve(); };\n        const timer = setTimeout(finish, duration);\n        const abort = () => {\n            clearTimeout(timer);\n            signal.removeEventListener(\"abort\", abort);\n            reject(new Error(\"请求已取消\"));\n        };\n        signal.addEventListener(\"abort\", abort, { once: true });\n    });\n}\n\ntype Risk = \"高风险\" | \"需关注\" | \"正常\";\n\ninterface InvoiceRow extends Row {\n    dataRef: {\n        invoiceNo: string;\n        customer: string;\n        owner: string;\n        contract: string;\n        invoiceDate: string;\n        dueDate: string;\n        invoiceAmount: number;\n        receivedAmount: number;\n        outstanding: number;\n        overdueDays: number;\n        risk: Risk;\n    };\n}\n\nconst customers = [\"上海启明科技\", \"北京云翎制造\", \"深圳泛舟物流\", \"杭州柏川软件\", \"广州微澜医疗\", \"成都万象能源\"];\n\nconst owners = [\"王倩\", \"张宁\", \"李扬\", \"陈璐\", \"赵敏\"];\n\nconst snapshotDay = Date.UTC(2026, 8, 24);\n\nconst invoices: InvoiceRow[] = Array.from({ length: 10_000 }, (_, index) => {\n    const invoiceAmount = 4800 + index % 37 * 1560;\n    const receivedAmount = index % 9 === 0 ? invoiceAmount : index % 4 === 0 ? Math.round(invoiceAmount * 0.6) : 0;\n    const outstanding = invoiceAmount - receivedAmount;\n    const dueDay = Date.UTC(2026, 7, 20 + index % 70);\n    const overdueDays = outstanding > 0 ? Math.max(0, Math.floor((snapshotDay - dueDay) / 86400000)) : 0;\n    const risk: Risk = overdueDays >= 21 ? \"高风险\" : overdueDays > 0 ? \"需关注\" : \"正常\";\n    return {\n        id: `INV-26-${String(index + 1).padStart(5, \"0\")}`,\n        dataRef: {\n            invoiceNo: `INV-26-${String(index + 1).padStart(5, \"0\")}`,\n            customer: customers[(index * 7) % customers.length],\n            owner: owners[(index * 3) % owners.length],\n            contract: `CTR-${String(1200 + index % 180).padStart(5, \"0\")}`,\n            invoiceDate: new Date(dueDay - 30 * 86400000).toISOString().slice(0, 10),\n            dueDate: new Date(dueDay).toISOString().slice(0, 10),\n            invoiceAmount, receivedAmount, outstanding, overdueDays, risk,\n        },\n    };\n});\n\nconst columns: ProtocolColumnType[] = [\n    { name: \"$.invoiceNo\", title: \"发票编号\", dataType: \"invoice-id\", width: 168, fixed: \"left\", sortable: true },\n    { name: \"$.customer\", title: \"客户\", dataType: \"customer\", width: 174, filterable: true },\n    { name: \"$.owner\", title: \"负责人\", dataType: \"owner\", width: 92, filterable: true },\n    { name: \"$.contract\", title: \"合同编号\", dataType: \"text\", width: 128 },\n    { name: \"$.invoiceDate\", title: \"开票日\", dataType: \"text\", width: 112 },\n    { name: \"$.dueDate\", title: \"到期日\", dataType: \"text\", width: 112, sortable: true },\n    { name: \"$.invoiceAmount\", title: \"开票金额\", dataType: \"invoiced\", width: 130, align: \"right\", sortable: true },\n    { name: \"$.receivedAmount\", title: \"已回款\", dataType: \"received\", width: 130, align: \"right\" },\n    { name: \"$.outstanding\", title: \"未收款\", dataType: \"outstanding\", width: 130, align: \"right\", sortable: true },\n    { name: \"$.overdueDays\", title: \"逾期天数\", dataType: \"number\", width: 100, align: \"right\", sortable: true },\n    { name: \"$.risk\", title: \"风险\", dataType: \"risk\", width: 100, fixed: \"right\", filterable: true },\n];\n\nconst dataTypes: DataTypeItem\u003cInvoiceRow>[] = [\n    {\n        name: \"invoice-id\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                summaryRender: () => \"筛选后合计\",\n            },\n        },\n    },\n    {\n        name: \"customer\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: props => \u003cKeywordFilter label=\"客户\" {...props} />,\n            },\n        },\n    },\n    {\n        name: \"owner\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                filterEditor: props => \u003cKeywordFilter label=\"负责人\" {...props} />,\n            },\n        },\n    },\n    {\n        name: \"invoiced\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => formatCny(row.dataRef.invoiceAmount),\n                summaryRender: ({ rows }) => formatCny(rows.reduce((sum, row) => sum + row.dataRef.invoiceAmount, 0)),\n            },\n        },\n    },\n    {\n        name: \"received\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => formatCny(row.dataRef.receivedAmount),\n                summaryRender: ({ rows }) => formatCny(rows.reduce((sum, row) => sum + row.dataRef.receivedAmount, 0)),\n            },\n        },\n    },\n    {\n        name: \"outstanding\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => formatCny(row.dataRef.outstanding),\n                summaryRender: ({ rows }) => formatCny(rows.reduce((sum, row) => sum + row.dataRef.outstanding, 0)),\n            },\n        },\n    },\n    {\n        name: \"risk\",\n        editor: LineEdit,\n        extensions: {\n            table: {\n                render: ({ row }) => \u003cStatusPill tone={row.dataRef.risk === \"高风险\" ? \"error\" : row.dataRef.risk === \"需关注\" ? \"warning\" : \"success\"}>{row.dataRef.risk}\u003c/StatusPill>,\n                filterEditor: props => \u003cKeywordFilter label=\"风险\" {...props} />,\n                getSearchText: row => row.dataRef.risk,\n            },\n        },\n    },\n];\n\nasync function requestInvoices({ filters, signal }: TableQuery) {\n    await waitForScenarioRequest(signal);\n    const rows = invoices.filter(row => Object.entries(filters).every(([column, term]) => {\n        const field = column.replace(/^\\$\\./, \"\") as keyof InvoiceRow[\"dataRef\"];\n        return String(row.dataRef[field] ?? \"\").includes(term.trim());\n    }));\n    return { rows, total: rows.length };\n}\n\nconst storageKey = \"crab-table-pro-receivables-view-v1\";\n\nfunction loadSavedView(): ProtocolTableState | undefined {\n    if (typeof window === \"undefined\") return undefined;\n    try {\n        const value = window.localStorage.getItem(storageKey);\n        return value ? JSON.parse(value) as ProtocolTableState : undefined;\n    } catch { return undefined; }\n}\n\nexport default function ReceivablesReviewDemo() {\n    const [selectedIds, setSelectedIds] = useState\u003cSet\u003cKey>>(new Set());\n    const [feedback, setFeedback] = useState(\"在右侧列面板调整列宽、顺序或固定方式；这些设置会保存到当前浏览器。\");\n    const [view, setView] = useState\u003c{ revision: number; ready: boolean; initialState?: ProtocolTableState }>({ revision: 0, ready: false });\n    useEffect(() => {\n        setView({ revision: 0, ready: true, initialState: loadSavedView() });\n    }, []);\n    const selected = invoices.filter(row => selectedIds.has(row.id));\n    const outstanding = selected.reduce((sum, row) => sum + row.dataRef.outstanding, 0);\n\n    const dataSource = useTableDataSource(requestInvoices);\n    return (\n        \u003cScenarioFrame\n            title=\"财务 · 应收账款复核\"\n            description=\"固定快照日 2026-09-24。全部筛选结果在浏览器中虚拟滚动，筛选和列布局可持久化。\"\n            metrics={[\n                { label: \"全量应收发票\", value: `${invoices.length} 张` },\n                { label: \"全量逾期未收\", value: formatCny(invoices.filter(row => row.dataRef.overdueDays > 0).reduce((sum, row) => sum + row.dataRef.outstanding, 0)) },\n                { label: \"已选催收\", value: formatCny(outstanding) },\n            ]}\n            actions={\u003cdiv className={scenarioActionsStyle}>\n                \u003cButton type=\"button\" size=\"s\" appearance=\"outlined\" onClick={() => {\n                    try { window.localStorage.removeItem(storageKey); } catch { /* 存储不可用时仅重置当前视图。 */ }\n                    setView(current => ({ revision: current.revision + 1, ready: true }));\n                    setSelectedIds(new Set());\n                    setFeedback(\"已恢复默认列布局和筛选条件。\");\n                }}>恢复默认视图\u003c/Button>\n                \u003cButton type=\"button\" size=\"s\" appearance=\"primary\" disabled={selected.length === 0} onClick={() => {\n                    setFeedback(`已生成模拟催收清单：${selected.length} 张发票，未收款 ${formatCny(outstanding)}。`);\n                    setSelectedIds(new Set());\n                }}>生成催收清单\u003c/Button>\n            \u003c/div>}\n            feedback={feedback}\n        >\n            {view.ready ? \u003cDataType types={dataTypes}>\n                              \u003cTablePro\u003cInvoiceRow>\n                    key={view.revision}\n                    className={scenarioTableStyle}\n                    columns={columns}\n                    dataSource={dataSource}\n                    pagination={false}\n                    defaultSortColumns={[{ columnName: \"$.overdueDays\", direction: \"desc\" }]}\n                    rowSelection={{ type: \"checkbox\", selectedRowIds: selectedIds, onSelectedRowIdsChange: ids => setSelectedIds(ids), getDisabled: row => row.dataRef.overdueDays === 0 }}\n                    showSummary\n                    showSearchBar\n                    sideBar\n                    filterBar\n                    resizable\n                    draggableColumns\n                    initialState={view.initialState}\n                    onStateChange={state => {\n                        try { window.localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* 私密模式下仍可临时使用。 */ }\n                    }}\n                    exportFileName=\"应收账款-筛选结果\"\n                />\n                          \u003c/DataType> : \u003cp role=\"status\">正在恢复保存的视图…\u003c/p>}\n        \u003c/ScenarioFrame>\n    );\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Freceivables-review.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Freceivables-review.demo.tsx",
        "density": "regular",
        "group": "数据导出与业务流程"
    },
    {
        "id": "docs/demos/purchase.demo.tsx",
        "title": "门店补货 · 后端列配置",
        "description": "双击商品切换规格，单价、单位和金额自动更新。首行数量超过 80 会触发库存校验。第三行已经审核。列、字典、校验和保存均由内存接口模拟。",
        "learning": {
            "components": [
                "LineEdit",
                "DataType",
                "Button",
                "TablePro"
            ],
            "props": [
                "inputMode",
                "value",
                "onValueChange",
                "types",
                "appearance",
                "disabled",
                "onClick",
                "columns",
                "dataSource",
                "table",
                "showSummary",
                "sideBar"
            ],
            "events": [
                "onValueChange",
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport Button from \"@crab-dev/rc-button\";\nimport LineEdit, { type LineEditProps } from \"@crab-dev/rc-line-edit\";\nimport Select from \"@crab-dev/rc-select\";\nimport TablePro, { useTablePro, useTableDataSource, type ProtocolColumnType, type TableServices } from \"@crab-dev/rc-table-pro\";\n\nconst columns: ProtocolColumnType[] = [\n    { name: 'product', title: '商品规格', dataType: 'select', width: 186, dict: 'catalog',\n        edit: { rules: [{ required: true }], linkage: [{ set: { price: { option: 'price' }, unit: { option: 'unit' } } }] } },\n    { name: 'qty', title: '数量', dataType: 'number', width: 108, align: 'right', summary: 'sum',\n        edit: { defaultValue: 1, when: { field: 'status', eq: 'draft' }, props: { 'aria-label': '补货数量' },\n            rules: [{ required: true }, { min: 1, message: '至少订购一件' }, { validator: 'available', trigger: 'blur' }] } },\n    { name: 'unit', title: '单位', dataType: 'text', width: 70 },\n    { name: 'price', title: '单价（元）', dataType: 'money', align: 'right', width: 116 },\n    { name: 'amount', title: '金额（元）', dataType: 'money', align: 'right', width: 136,\n        compute: { op: 'multiply', fields: ['qty', 'price'], scale: 2 }, summary: 'sum' },\n    { name: 'warehouse', title: '收货仓', dataType: 'select', width: 132, edit: true,\n        dict: [{ label: '滨江店', value: 10 }, { label: '西湖店', value: 20 }] },\n    { name: 'status', title: '审核状态', dataType: 'text', width: 110,\n        dict: [{ label: '已审核', value: 'approved' }, { label: '草稿', value: 'draft' }] },\n];\n\nconst catalog = [\n    { value: 'CN-08', label: '云南小粒咖啡 1kg', price: 96.5, unit: '袋' },\n    { value: 'BR-06', label: '巴西拼配豆 500g', price: 52.8, unit: '袋' },\n    { value: 'FP-02', label: '手冲滤纸 100 张', price: 18.6, unit: '盒' },\n    { value: 'ML-11', label: '燕麦奶 1L×6', price: 67.2, unit: '箱' },\n];\n\nconst toolbar = css`\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px;\n    margin-bottom: 12px;\n`;\n\nfunction Quantity(props: Omit\u003cLineEditProps, 'value' | 'defaultValue' | 'onValueChange'> & { value: unknown; onValueChange(value: number | string): void }) {\n    return \u003cLineEdit {...props} inputMode=\"numeric\" value={String(props.value ?? '')}\n        onValueChange={value => props.onValueChange(value.trim() ? Number(value) : '')} />;\n}\n\nexport default function Demo() {\n    const table = useTablePro();\n    const [message, show] = useCell('滨江店 · 早班补货单');\n    const rows = catalog.slice(0, 3).map(({ value, price, unit }, index) => ({\n        id: 'PO-0618-' + (index + 1),\n        dataRef: { product: value, qty: [12, 8, 6][index], unit, price, warehouse: 10, status: index === 2 ? 'approved' : 'draft' },\n        permissions: { edit: index !== 2, select: index !== 2 },\n    }));\n    const services: TableServices = {\n        dict: async () => catalog,\n        validate: async ({ value, dataRef }) => {\n            const limit = (dataRef as Record\u003cstring, unknown>).product === 'CN-08' ? 80 : 120;\n            return { valid: Number.isInteger(value) && Number(value) \u003c= limit, message: '请输入整数，最多可订 ' + limit + ' 件' };\n        },\n        save: async (changes, signal) => {\n            await new Promise(resolve => setTimeout(resolve, 300));\n            signal.throwIfAborted();\n            for (const patch of changes) {\n                const row = rows.find(item => item.id === patch.rowId);\n                if (!row?.permissions.edit) throw new Error('已审核的明细不可修改');\n                row.dataRef = { ...row.dataRef, ...patch.changes };\n            }\n        },\n    };\n    const source = useTableDataSource({ ...services, query: async () => structuredClone(rows) });\n    return \u003cDataType types={[\n        { name: 'select', editor: Select },\n        { name: 'number', editor: Quantity, extensions: { table: { parsePaste: text => Number(text) } } },\n        { name: 'money', editor: LineEdit, extensions: { table: { render: ({ value }) => Number(value).toFixed(2) } } },\n    ]}>\n        \u003csection style={{ minWidth: 0, width: '100%' }}>\n            \u003cdiv className={toolbar}>\n                \u003cButton appearance=\"primary\" disabled={!table.dirty || table.saving} onClick={async () => {\n                    if (await table.save()) show('补货单已保存');\n                }}>保存补货单\u003c/Button>\n                \u003cButton disabled={!table.dirty || table.saving} onClick={() => { table.undo(); }}>撤销\u003c/Button>\n                \u003cButton disabled={!table.dirty || table.saving} onClick={() => { table.reset(); show('已恢复上次保存的内容'); }}>还原\u003c/Button>\n                \u003coutput>{() => table.saving ? '正在保存…' : table.dirty ? table.getChanges().length + ' 行待保存' : message()}\u003c/output>\n            \u003c/div>\n            \u003cTablePro columns={async () => structuredClone(columns)} dataSource={source} table={table}\n                showSummary sideBar={false} style={{ width: '100%', height: '280px' }} />\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-table-pro/workbench/?__wake_demo=docs%2Fdemos%2Fpurchase.demo.tsx",
        "workbenchPath": "/components/rc-table-pro/workbench/#/components/docs%2Fdemos%2Fpurchase.demo.tsx",
        "density": "regular",
        "group": "数据导出与业务流程"
    }
] as const satisfies readonly ComponentDemoRecord[];
