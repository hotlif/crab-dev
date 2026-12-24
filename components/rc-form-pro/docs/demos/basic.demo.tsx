import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType, { type DataTypeItem } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import TextEdit from '@crab-dev/rc-text-edit';
import Checkbox from '@crab-dev/rc-checkbox';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, useFormDataSource, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '设备维修派工',
    description: '出库台的标签打印机反复卡纸。安排维修人员，如果需要借机，登记备用机编号后保存派工单。数据仅保存在当前示例中。',
};

const types: DataTypeItem[] = [
    { name: 'text', editor: LineEdit },
    { name: 'notes', editor: TextEdit, extensions: { form: { props: { rows: 5 } } } },
    { name: 'flag', editor: Checkbox, extensions: { form: { binding: 'checked' } } },
];

const ticket = {
    asset: 'PR-0286', location: '二号库 · 03 号出库台',
    technician: '林嘉宁', extension: '6218',
    notes: '连续打印约 20 张后卡纸，标签右侧有折痕。已更换标签卷并清洁滚轮，重启后仍然卡纸。',
    acceptance: '连续试打 50 张无卡纸，抽取首尾两张扫码确认条码可读。',
    loan: false, loanCode: '',
};
const fields: FormField<typeof ticket>[] = [
    { name: 'asset', label: '报修设备编号', dataType: 'text', props: { disabled: true } },
    { name: 'location', label: '上门地点', dataType: 'text', required: true },
    { name: 'notes', label: '现场报修记录', dataType: 'notes', rowSpan: 2, required: true },
    { name: 'technician', label: '维修负责人', dataType: 'text', required: true },
    { name: 'extension', label: '联系分机', dataType: 'text', required: true, props: { inputMode: 'numeric' },
        validate: value => /^\d{4}$/.test(String(value)) ? undefined : '请输入 4 位分机号' },
    { name: 'acceptance', label: '交付验收标准', dataType: 'text', required: true, colSpan: 2 },
    { name: 'loan', label: '维修期间安排', dataType: 'flag', props: { children: '借用备用打印机' } },
    { name: 'loanCode', label: '备用机编号', dataType: 'text', required: true,
        visibleWhen: { name: 'loan', equals: true }, props: { placeholder: '例如 PR-0312' },
        validate: (value, values) => {
            if (value === values.asset) return '请勿填写报修设备编号';
            if (!/^PR-\d{4}$/.test(String(value))) return '编号格式为 PR- 加四位数字';
        } },
];

const panel = css`
    width: 100%;
    min-width: 0;
    & > header { padding: 8px 10px 16px; display: grid; gap: 4px; }
    & > header strong { font-size: 18px; }
    & > footer {
        border-top: 1px solid var(--token-semantic-color-border-default, currentColor);
        display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 14px 10px 4px;
    }
    & output { margin-inline-end: auto; font-size: 13px; }
`;

export default function Demo() {
    const [saved, setSaved] = useCell(false);
    const form = useFormPro(ticket);
    const dataSource = useFormDataSource<typeof ticket>({
        save: async values => {
            setSaved(true);
            return { ...values, loanCode: values.loan ? values.loanCode : '' };
        },
    });
    return <DataType types={types}>
        <section className={panel}>
            <header>
                <small>宁波配送中心　/　工单 WX-0621-017</small>
                <strong>标签打印机卡纸</strong>
                <span>报修人　周恺 · 出库组　｜　要求 14:00 发货前恢复</span>
            </header>
            <FormPro fields={fields} form={form} dataSource={dataSource} columns={2} height={864} />
            <footer>
                <output>{form.dirty ? '修改未保存' : saved() ? '派工单已保存' : '待派工'}</output>
                <Button appearance="text" disabled={!form.dirty} onClick={form.reset}>撤销修改</Button>
                <Button appearance="primary" disabled={form.submitting} onClick={() => void form.submit()}>保存派工单</Button>
            </footer>
        </section>
    </DataType>;
}
