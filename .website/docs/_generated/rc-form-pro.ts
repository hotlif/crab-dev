/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/values.demo.tsx",
        "title": "读取收货信息",
        "description": "用静态 JSON 字段生成收货单。修改后分别读取 form.getValue(“contact”) 和完整的 form.getValues()。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nconst fields = [\n    { name: 'contact', label: '收货人', dataType: 'text' },\n    { name: 'dock', label: '卸货位置', dataType: 'text' },\n    { name: 'site', label: '收货地址', dataType: 'text', colSpan: 2 },\n] as const;\n\nexport default function Demo() {\n    const form = useFormPro({ contact: '沈清', site: '苏州园区仓 · 北门', dock: '卸货口 06' });\n    const [result, show] = useCell('核对联系人后，将整单信息交给司机。');\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={() => show('收货人　' + (form.getValue('contact') || '未填写'))}>读取联系人\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => show(JSON.stringify(form.getValues()))}>读取整单\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{result()}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fvalues.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fvalues.demo.tsx",
        "density": "regular",
        "group": "基础与字段操作"
    },
    {
        "id": "docs/demos/async-fields.demo.tsx",
        "title": "异步加载业务字段",
        "description": "模拟按配送方式请求字段配置。切换模板后保留两种方式已填的内容，校验只检查当前模板。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, type FormField } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\ntype Order = { customer: string; store: string; address: string };\n\nfunction template(pickup: boolean) {\n    return async (signal: AbortSignal): Promise\u003cFormField\u003cOrder>[]> => {\n        await new Promise(resolve => setTimeout(resolve, 260));\n        signal.throwIfAborted();\n        return [\n            { name: 'customer', label: '客户姓名', dataType: 'text', required: true },\n            pickup ? { name: 'store', label: '自提门店', dataType: 'text', required: true }\n                : { name: 'address', label: '送达地址', dataType: 'text', required: true },\n        ];\n    };\n}\n\nconst deliveryFields = template(false);\n\nconst pickupFields = template(true);\n\nexport default function Demo() {\n    const [pickup, setPickup] = useCell(false);\n    const [message, show] = useCell('');\n    const form = useFormPro({ customer: '林若晨', store: '宁波东部新城店', address: '' });\n    function changeTemplate() {\n        show('');\n        setPickup(!pickup());\n    }\n    async function check() {\n        const ok = await form.validate();\n        show(ok ? '当前模板资料齐全' : '请等待模板加载并补齐必填项');\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={pickup() ? pickupFields : deliveryFields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={changeTemplate}>切换配送模板\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={check}>检查资料\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{(pickup() ? '门店自提' : '同城配送') + '　' + message()}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fasync-fields.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fasync-fields.demo.tsx",
        "density": "regular",
        "group": "基础与字段操作"
    },
    {
        "id": "docs/demos/editor.demo.tsx",
        "title": "获取输入框与聚焦",
        "description": "扫描运单前用 getEditor 获取已挂载的输入框，调用原生 select() 选中旧单号。focus 可直接定位到包裹重量。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nexport default function Demo() {\n    const form = useFormPro({ tracking: 'SF1438957206123', weight: '3.75' });\n    const [message, show] = useCell('扫描下一件包裹时可直接覆盖旧单号。');\n    const fields = [\n        { name: 'tracking', label: '快递单号', dataType: 'text' },\n        { name: 'weight', label: '包裹重量', dataType: 'text', props: { suffix: 'kg', inputMode: 'decimal' } },\n    ] as const;\n    function selectCode() {\n        const input = form.getEditor('tracking');\n        if (!(input instanceof HTMLInputElement)) return show('运单输入框尚未挂载');\n        input.focus();\n        input.select();\n        show('已选中单号，共 ' + input.value.length + ' 个字符');\n    }\n    async function weigh() {\n        show(await form.focus('weight') ? '已定位重量输入框' : '重量输入框不可用');\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={selectCode}>选中运单号\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={weigh}>定位重量\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{message()}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Feditor.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Feditor.demo.tsx",
        "density": "regular",
        "group": "基础与字段操作"
    },
    {
        "id": "docs/demos/patch.demo.tsx",
        "title": "修改与清空字段",
        "description": "用 setValue 修改单个字段，用 setValues 批量套用常用地址。reset 恢复原始配送安排。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nexport default function Demo() {\n    const form = useFormPro({ site: '杭州西溪店', receiver: '吴桐', note: '送至一楼服务台' });\n    const fields = [\n        { name: 'site', label: '配送门店', dataType: 'text' },\n        { name: 'receiver', label: '签收人', dataType: 'text' },\n        { name: 'note', label: '配送备注', dataType: 'text', colSpan: 2 },\n    ] as const;\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={() => form.setValue('receiver', '赵晨')}>更换签收人\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => form.setValues({ site: '杭州滨江店', receiver: '丁岚', note: '从后门收货区进' })}>改送滨江店\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => form.setValue('note', '')}>清空备注\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={form.reset}>重置\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{(form.dirty ? '待确认　' : '原安排　') + form.getValue('site') + ' · ' + form.getValue('receiver') + ' · ' + (form.getValue('note') || '无备注')}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fpatch.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fpatch.demo.tsx",
        "density": "regular",
        "group": "基础与字段操作"
    },
    {
        "id": "docs/demos/validation.demo.tsx",
        "title": "单字段与整单校验",
        "description": "先单独检查邮编，再校验整份寄件单。validate(name) 只更新该字段的错误，validate() 检查所有可用字段。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, type FormField } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nconst fields: FormField\u003c{ postal: string; phone: string }>[] = [\n    { name: 'postal', label: '寄件邮编', dataType: 'text', required: true,\n        validate: value => /^\\d{6}$/.test(value) ? undefined : '请输入六位邮编' },\n    { name: 'phone', label: '寄件人手机', dataType: 'text', required: true,\n        validate: value => /^1[3-9]\\d{9}$/.test(value) ? undefined : '手机号码格式有误' },\n];\n\nexport default function Demo() {\n    const form = useFormPro({ postal: '31001', phone: '1380000' });\n    const [message, show] = useCell('邮编应为 6 位，手机号应为 11 位。');\n    async function check(name?: 'postal') {\n        const ok = await form.validate(name);\n        show((name ? '邮编' : '整单') + (ok ? '校验通过' : '校验未通过'));\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={() => void check('postal')}>检查邮编\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => void check()}>校验整单\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => { form.setValues({ postal: '310012', phone: '13800001234' }); void check(); }}>填入正确资料\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{message()}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fvalidation.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fvalidation.demo.tsx",
        "density": "regular",
        "group": "校验与反馈"
    },
    {
        "id": "docs/demos/async-validation.demo.tsx",
        "title": "异步检查库位占用",
        "description": "模拟查询库位。A03-12 已被占用，改用 A03-13 可通过校验。检查期间修改输入会让旧结果失效。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "columns",
                "appearance",
                "disabled",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, type FormField } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nconst fields: FormField\u003c{ bin: string }>[] = [{\n    name: 'bin', label: '目标库位', dataType: 'text', required: true,\n    async validate(value) {\n        if (!/^[A-Z]\\d{2}-\\d{2}$/.test(value)) return '请按 A03-12 格式输入';\n        await new Promise(resolve => setTimeout(resolve, 500));\n        if (['A03-12', 'B02-05'].includes(value)) return '库位已分配给其他入库单';\n    },\n}];\n\nexport default function Demo() {\n    const form = useFormPro({ bin: 'A03-12' });\n    const [checking, busy] = useCell(false);\n    const [approved, setApproved] = useCell('');\n    async function check() {\n        busy(true);\n        setApproved(await form.validate('bin') ? form.getValue('bin') : '');\n        busy(false);\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} columns={1} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" disabled={checking()} onClick={check}>查询占用\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => form.setValue('bin', 'A03-13')}>换到相邻库位\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{checking() ? '正在查询仓储系统…' : form.getErrors().bin || (approved() && approved() === form.getValue('bin') ? '库位可用' : '待查询')}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fasync-validation.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fasync-validation.demo.tsx",
        "density": "regular",
        "group": "校验与反馈"
    },
    {
        "id": "docs/demos/errors.demo.tsx",
        "title": "回填与清除服务端错误",
        "description": "模拟供应商资料审核结果。通过 setErrors 写入字段错误，从 errors 读取反馈，用 clearErrors 按字段或全部清除。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nexport default function Demo() {\n    const form = useFormPro({ vendor: '海川工业', account: '6220 8801' });\n    const fields = [\n        { name: 'vendor', label: '供应商全称', dataType: 'text' },\n        { name: 'account', label: '结算账户', dataType: 'text' },\n    ] as const;\n    function review() {\n        form.clearErrors();\n        if (form.getValue('vendor') === '海川工业') form.setErrors({ vendor: '请填写营业执照上的全称' });\n        if (form.getValue('account').replace(/\\s/g, '').length \u003c 12) form.setErrors({ account: '银行返回的账号长度不足' });\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={review}>模拟审核\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => form.clearErrors('account')}>清除账户错误\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => form.clearErrors()}>清除全部错误\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{'待处理错误 ' + Object.keys(form.getErrors()).length + ' 项'}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Ferrors.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Ferrors.demo.tsx",
        "density": "regular",
        "group": "校验与反馈"
    },
    {
        "id": "docs/demos/layout.demo.tsx",
        "title": "跨行跨列与响应式布局",
        "description": "交接事项跨两行，交接地点跨两列。切换列数或缩窄页面时保留已填写的内容。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "columns",
                "height",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nexport default function Demo() {\n    const [columns, setColumns] = useCell(2);\n    const form = useFormPro({\n        place: '冷链仓 · 冷藏区东侧值班室', notes: '夜班需复查 3 号冷柜温度，交接后登记温控记录。', from: '王磊', to: '陈嘉',\n    });\n    const fields = [\n        { name: 'place', label: '交接地点', dataType: 'text', colSpan: 2 },\n        { name: 'notes', label: '交接事项', dataType: 'notes', rowSpan: 2, props: { rows: 4 } },\n        { name: 'from', label: '交班人', dataType: 'text' },\n        { name: 'to', label: '接班人', dataType: 'text' },\n    ] as const;\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }, { name: 'notes', editor: TextEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} columns={columns()} height={480} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={() => setColumns(1)}>切换单列\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => setColumns(2)}>切换双列\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{columns() === 1 ? '单列交接单' : '最多两列，窄屏自动折行'}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Flayout.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Flayout.demo.tsx",
        "density": "regular",
        "group": "布局与业务规则"
    },
    {
        "id": "docs/demos/linkage.demo.tsx",
        "title": "字段联动与运费计算",
        "description": "选择送货后显示地址并启用里程输入。切回自提时保留地址，运费归零。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\nimport Checkbox from \"@crab-dev/rc-checkbox\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nconst fields = [\n    { name: 'delivery', label: '交货方式', dataType: 'flag', props: { children: '送货上门' } },\n    { name: 'distance', label: '配送里程', dataType: 'text', props: { suffix: 'km', inputMode: 'decimal' },\n        disabledWhen: { name: 'delivery', equals: false } },\n    { name: 'address', label: '收货地址', dataType: 'text', colSpan: 2,\n        visibleWhen: { name: 'delivery', equals: true } },\n] as const;\n\nexport default function Demo() {\n    const form = useFormPro({ delivery: true, distance: '18', address: '滨江路 28 号收货区' });\n    const fee = () => {\n        if (!form.getValue('delivery')) return '到仓自提 · 免运费';\n        const km = Number(form.getValue('distance'));\n        if (!Number.isFinite(km) || km \u003c= 0) return '请填写有效里程';\n        return '预计运费 ¥' + (30 + Math.max(0, km - 10) * 2).toFixed(2);\n    };\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }, { name: 'flag', editor: Checkbox, extensions: { form: { binding: 'checked' } } }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={() => form.setValue('delivery', !form.getValue('delivery'))}>切换配送方式\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={form.reset}>恢复原路线\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{fee()}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Flinkage.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Flinkage.demo.tsx",
        "density": "regular",
        "group": "布局与业务规则"
    },
    {
        "id": "docs/demos/data-type.demo.tsx",
        "title": "自定义资产编码编辑器",
        "description": "在 DataType 注册资产码控件，自动转为大写。通过 extensions.form.props 提供默认前缀，字段可覆盖该前缀。",
        "learning": {
            "components": [
                "LineEdit",
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "onValueChange",
                "types",
                "form",
                "fields",
                "appearance",
                "onClick"
            ],
            "events": [
                "onValueChange",
                "onClick"
            ],
            "hasState": false
        },
        "sourceCode": "import { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit, { type LineEditProps } from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nfunction AssetCode(props: LineEditProps) {\n    return \u003cLineEdit {...props} onValueChange={(value, details) => props.onValueChange?.(value.toUpperCase(), details)} />;\n}\n\nconst types = [{ name: 'asset', editor: AssetCode, extensions: { form: { props: { prefix: 'PC-', maxLength: 8 } } } }];\n\nexport default function Demo() {\n    const form = useFormPro({ laptop: 'HZ28', monitor: 'HZ31' });\n    const fields = [\n        { name: 'laptop', label: '办公电脑', dataType: 'asset' },\n        { name: 'monitor', label: '外接显示器', dataType: 'asset', props: { prefix: 'LCD-' } },\n    ] as const;\n    return \u003cDataType types={types}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={() => void form.focus('laptop')}>更换电脑编号\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={form.reset}>恢复登记\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{'领用清单　PC-' + form.getValue('laptop') + ' / LCD-' + form.getValue('monitor')}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fdata-type.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fdata-type.demo.tsx",
        "density": "regular",
        "group": "布局与业务规则"
    },
    {
        "id": "docs/demos/data-source.demo.tsx",
        "title": "加载、提交与重置",
        "description": "模拟门店补货接口，修改安全库存后提交。重置恢复上次保存值，重新加载会丢弃草稿并读取内存中的记录。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "dataSource",
                "fields",
                "appearance",
                "disabled",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, useFormDataSource, type FormField } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nconst fields: FormField\u003c{ product: string; stock: string }>[] = [\n    { name: 'product', label: '补货物料', dataType: 'text', props: { disabled: true } },\n    { name: 'stock', label: '安全库存', dataType: 'text', required: true, props: { suffix: '卷', inputMode: 'numeric' },\n        validate: value => /^\\d{1,4}$/.test(value) ? undefined : '请输入 0 至 9999 的整数' },\n];\n\nexport default function Demo() {\n    let server = { product: '热敏标签纸 100×80', stock: '60' };\n    const [receipt, status] = useCell('');\n    const form = useFormPro\u003ctypeof server>();\n    const dataSource = useFormDataSource\u003ctypeof server>({\n        query: async signal => {\n            await new Promise(resolve => setTimeout(resolve, 550));\n            signal.throwIfAborted();\n            status('已加载库存策略');\n            return server;\n        },\n        save: async (values, signal) => {\n            await new Promise(resolve => setTimeout(resolve, 550));\n            signal.throwIfAborted();\n            server = { ...values, stock: String(Number(values.stock)) };\n            status('已保存 · 安全库存 ' + server.stock + ' 卷');\n            return server;\n        },\n    });\n    const busy = () => dataSource.loading || form.submitting;\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} dataSource={dataSource} fields={fields} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" disabled={busy()} onClick={() => void form.submit()}>提交策略\u003c/Button>\n                \u003cButton appearance=\"outlined\" disabled={busy()} onClick={() => { form.reset(); status('已恢复上次保存值'); }}>重置\u003c/Button>\n                \u003cButton appearance=\"outlined\" disabled={busy()} onClick={() => void dataSource.query()}>重新加载\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{dataSource.loading ? '正在加载…' : dataSource.saving ? '正在提交…' : dataSource.error?.message || form.getErrors().stock || (form.dirty ? '有未提交的变更' : receipt())}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fdata-source.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fdata-source.demo.tsx",
        "density": "regular",
        "group": "数据源与虚拟滚动"
    },
    {
        "id": "docs/demos/offscreen.demo.tsx",
        "title": "离屏赋值、校验与定位",
        "description": "仓库有 120 个温度探头。无需挂载即可修正末端读数，validate 会定位超温探头。scrollTo 只滚动，focus 同时聚焦。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "form",
                "fields",
                "columns",
                "height",
                "appearance",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, type FormField } from \"@crab-dev/rc-form-pro\";\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }\n    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }\n`;\n\nconst fields: FormField\u003cRecord\u003cstring, string>>[] = Array.from({ length: 120 }, (_, index) => {\n    const area = 'ABCDEF'[Math.floor(index / 20)];\n    const code = area + String(index % 20 + 1).padStart(2, '0');\n    return {\n        name: code, label: area + ' 区 · 探头 ' + code, dataType: 'text', required: true,\n        props: { suffix: '℃', inputMode: 'decimal' },\n        validate: value => Number(value) >= 2 && Number(value) \u003c= 8 ? undefined : '读数不在 2 至 8 ℃ 范围内',\n    };\n});\n\nexport default function Demo() {\n    const form = useFormPro\u003cRecord\u003cstring, string>>(\n        Object.fromEntries(fields.map((field, index) => [field.name, (3.2 + (index % 13) / 10).toFixed(1)])),\n    );\n    const [message, show] = useCell('冷藏区允许范围为 2 至 8 ℃');\n    function alarm() {\n        form.setValue('F20', '9.6');\n        show('收到 F20 超温读数，点击校验查看异常。');\n    }\n    async function inspect() {\n        show(await form.validate('F20') ? 'F20 温度正常' : 'F20 需要复测');\n    }\n    async function correct() {\n        form.setValue('F20', '4.2');\n        await form.focus('F20');\n        show('已录入 F20 复测值，可继续编辑。');\n    }\n    return \u003cDataType types={[{ name: 'text', editor: LineEdit }]}>\n        \u003csection className={panel}>\n            \u003cFormPro form={form} fields={fields} columns={3} height={288} />\n            \u003cfooter>\n                \u003cButton appearance=\"primary\" onClick={alarm}>模拟超温\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={inspect}>校验 F20\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={correct}>录入复测值\u003c/Button>\n                \u003cButton appearance=\"outlined\" onClick={() => void form.scrollTo('A01')}>返回首区\u003c/Button>\n            \u003c/footer>\n            \u003coutput>{message() + '　F20 当前值 ' + form.getValue('F20') + ' ℃'}\u003c/output>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Foffscreen.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Foffscreen.demo.tsx",
        "density": "regular",
        "group": "数据源与虚拟滚动"
    },
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "设备维修派工",
        "description": "出库台的标签打印机反复卡纸。安排维修人员，如果需要借机，登记备用机编号后保存派工单。数据仅保存在当前示例中。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "fields",
                "form",
                "dataSource",
                "columns",
                "height",
                "appearance",
                "disabled",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType, { type DataTypeItem } from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport TextEdit from \"@crab-dev/rc-text-edit\";\nimport Checkbox from \"@crab-dev/rc-checkbox\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, useFormDataSource, type FormField } from \"@crab-dev/rc-form-pro\";\n\nconst types: DataTypeItem[] = [\n    { name: 'text', editor: LineEdit },\n    { name: 'notes', editor: TextEdit, extensions: { form: { props: { rows: 5 } } } },\n    { name: 'flag', editor: Checkbox, extensions: { form: { binding: 'checked' } } },\n];\n\nconst ticket = {\n    asset: 'PR-0286', location: '二号库 · 03 号出库台',\n    technician: '林嘉宁', extension: '6218',\n    notes: '连续打印约 20 张后卡纸，标签右侧有折痕。已更换标签卷并清洁滚轮，重启后仍然卡纸。',\n    acceptance: '连续试打 50 张无卡纸，抽取首尾两张扫码确认条码可读。',\n    loan: false, loanCode: '',\n};\n\nconst fields: FormField\u003ctypeof ticket>[] = [\n    { name: 'asset', label: '报修设备编号', dataType: 'text', props: { disabled: true } },\n    { name: 'location', label: '上门地点', dataType: 'text', required: true },\n    { name: 'notes', label: '现场报修记录', dataType: 'notes', rowSpan: 2, required: true },\n    { name: 'technician', label: '维修负责人', dataType: 'text', required: true },\n    { name: 'extension', label: '联系分机', dataType: 'text', required: true, props: { inputMode: 'numeric' },\n        validate: value => /^\\d{4}$/.test(String(value)) ? undefined : '请输入 4 位分机号' },\n    { name: 'acceptance', label: '交付验收标准', dataType: 'text', required: true, colSpan: 2 },\n    { name: 'loan', label: '维修期间安排', dataType: 'flag', props: { children: '借用备用打印机' } },\n    { name: 'loanCode', label: '备用机编号', dataType: 'text', required: true,\n        visibleWhen: { name: 'loan', equals: true }, props: { placeholder: '例如 PR-0312' },\n        validate: (value, values) => {\n            if (value === values.asset) return '请勿填写报修设备编号';\n            if (!/^PR-\\d{4}$/.test(String(value))) return '编号格式为 PR- 加四位数字';\n        } },\n];\n\nconst panel = css`\n    width: 100%;\n    min-width: 0;\n    & > header { padding: 8px 10px 16px; display: grid; gap: 4px; }\n    & > header strong { font-size: 18px; }\n    & > footer {\n        border-top: 1px solid var(--token-semantic-color-border-default, currentColor);\n        display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 10px 4px;\n    }\n    & output { margin-inline-end: auto; font-size: 13px; }\n`;\n\nexport default function Demo() {\n    const [saved, setSaved] = useCell(false);\n    const form = useFormPro(ticket);\n    const dataSource = useFormDataSource\u003ctypeof ticket>({\n        save: async values => {\n            setSaved(true);\n            return { ...values, loanCode: values.loan ? values.loanCode : '' };\n        },\n    });\n    return \u003cDataType types={types}>\n        \u003csection className={panel}>\n            \u003cheader>\n                \u003csmall>宁波配送中心　/　工单 WX-0621-017\u003c/small>\n                \u003cstrong>标签打印机卡纸\u003c/strong>\n                \u003cspan>报修人　周恺 · 出库组　｜　要求 14:00 发货前恢复\u003c/span>\n            \u003c/header>\n            \u003cFormPro fields={fields} form={form} dataSource={dataSource} columns={2} height={864} />\n            \u003cfooter>\n                \u003coutput>{form.dirty ? '修改未保存' : saved() ? '派工单已保存' : '待派工'}\u003c/output>\n                \u003cButton appearance=\"text\" disabled={!form.dirty} onClick={form.reset}>撤销修改\u003c/Button>\n                \u003cButton appearance=\"primary\" disabled={form.submitting} onClick={() => void form.submit()}>保存派工单\u003c/Button>\n            \u003c/footer>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": "业务实战"
    },
    {
        "id": "docs/demos/virtual.demo.tsx",
        "title": "备件仓月末盘点",
        "description": "手持终端已回传 9,999 个货位的实盘数。提交盘点可定位漏盘货位，补录后再次提交，核对差异。示例用内存模拟仓储系统。",
        "learning": {
            "components": [
                "DataType",
                "FormPro",
                "Button"
            ],
            "props": [
                "types",
                "fields",
                "form",
                "dataSource",
                "columns",
                "height",
                "appearance",
                "disabled",
                "onClick"
            ],
            "events": [
                "onClick"
            ],
            "hasState": true
        },
        "sourceCode": "import { useCell } from \"@crab-dev/aot-dom\";\nimport { css } from \"@crab-dev/css\";\nimport DataType from \"@crab-dev/rc-data-type\";\nimport LineEdit from \"@crab-dev/rc-line-edit\";\nimport Button from \"@crab-dev/rc-button\";\nimport FormPro, { useFormPro, useFormDataSource, type FormField } from \"@crab-dev/rc-form-pro\";\n\ntype Counts = Record\u003cstring, string>;\n\nconst parts = [\n    '螺栓 M6×20', '螺母 M6', '平垫圈 M6', '弹垫圈 M6', '卡簧 Φ12',\n    '轴承 608', '油封 20×32', '直通接头 G1/4', '密封圈 Φ16', '快插接头 Φ8',\n];\n\nconst packs = [48, 120, 200, 150, 80, 12, 24, 32, 50, 12];\n\nconst pad = (n: number) => String(n).padStart(2, '0');\n\nconst bins = Array.from({ length: 10000 }, (_, index) => {\n    const zone = 'ABCDEFGHIJ'[Math.floor(index / 1000)];\n    const rack = pad(Math.floor(index / 40) % 25 + 1);\n    const level = pad(Math.floor(index / 10) % 4 + 1);\n    const slot = index % 10;\n    const code = zone + rack + '-' + level + '-' + pad(slot + 1);\n    const expected = packs[slot] * (1 + (Math.floor(index / 10) * 7 + slot * 3) % 4);\n    return { code, part: parts[slot], expected };\n});\n\nconst validateCount = (value: string) => /^\\d{1,5}$/.test(value) ? undefined : '请填写 0 到 99999 的整数';\n\nconst loadFields = async (): Promise\u003cFormField\u003cCounts>[]> => bins.map(bin => ({\n    name: bin.code, label: bin.code + ' · ' + bin.part, dataType: 'count',\n    required: '漏盘，请补录实盘数', validate: validateCount,\n    props: { suffix: '账面 ' + bin.expected, placeholder: '实盘数' },\n}));\n\nconst sheet = css`\n    width: 100%;\n    min-width: 0;\n    & > header { display: grid; gap: 5px; padding: 8px 10px 16px; }\n    & > header strong { font-size: 18px; }\n    & > footer {\n        display: flex; flex-wrap: wrap; gap: 8px; align-items: center;\n        padding: 14px 10px 4px; border-top: 1px solid var(--token-semantic-color-border-default, currentColor);\n    }\n    & output { margin-inline-end: auto; font-size: 13px; }\n`;\n\nexport default function Demo() {\n    const [receipt, setReceipt] = useCell('');\n    let record: Counts = Object.fromEntries(bins.slice(0, -1).map(({ code, expected }) => [code, String(expected)]));\n    // 上一班复盘发现两处账实差异，交由本班确认。\n    record['A01-01-06'] = '46';\n    record['A01-02-01'] = '193';\n\n    const form = useFormPro\u003cCounts>();\n    const dataSource = useFormDataSource\u003cCounts>({\n        query: async () => record,\n        save: async values => {\n            let surplus = 0;\n            let shortage = 0;\n            for (const bin of bins) {\n                const delta = Number(values[bin.code]) - bin.expected;\n                if (delta > 0) surplus += delta;\n                else shortage -= delta;\n            }\n            record = values;\n            setReceipt('已提交 · 盘盈 ' + surplus + ' 件，盘亏 ' + shortage + ' 件');\n        },\n    });\n    return \u003cDataType types={[{ name: 'count', editor: LineEdit, extensions: { form: { props: { inputMode: 'numeric' } } } }]}>\n        \u003csection className={sheet}>\n            \u003cheader>\n                \u003csmall>宁波配送中心　/　盘点单 PD-0630-02\u003c/small>\n                \u003cstrong>五金备件仓 · 月末复盘\u003c/strong>\n                \u003cspan>10 个库区　·　10,000 个货位　·　实盘单位为件\u003c/span>\n            \u003c/header>\n            \u003cFormPro fields={loadFields} form={form} dataSource={dataSource} columns={3} height={384} />\n            \u003cfooter>\n                \u003coutput>{form.dirty ? '实盘数已修改' : receipt() || '待补录 1 个货位'}\u003c/output>\n                \u003cButton appearance=\"text\" disabled={dataSource.loading} onClick={() => void form.focus(bins[5000].code)}>抽查 F 区\u003c/Button>\n                \u003cButton appearance=\"text\" disabled={!form.dirty} onClick={() => void dataSource.query()}>撤销修改\u003c/Button>\n                \u003cButton appearance=\"primary\" disabled={dataSource.loading || form.submitting} onClick={() => void form.submit()}>提交盘点\u003c/Button>\n            \u003c/footer>\n        \u003c/section>\n    \u003c/DataType>;\n}\n",
        "previewPath": "/components/rc-form-pro/workbench/?__wake_demo=docs%2Fdemos%2Fvirtual.demo.tsx",
        "workbenchPath": "/components/rc-form-pro/workbench/#/components/docs%2Fdemos%2Fvirtual.demo.tsx",
        "density": "regular",
        "group": "业务实战"
    }
] as const satisfies readonly ComponentDemoRecord[];
