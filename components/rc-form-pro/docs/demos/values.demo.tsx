import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '读取收货信息',
    description: '用静态 JSON 字段生成收货单。修改后分别读取 form.getValue(“contact”) 和完整的 form.getValues()。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

const fields = [
    { name: 'contact', label: '收货人', dataType: 'text' },
    { name: 'dock', label: '卸货位置', dataType: 'text' },
    { name: 'site', label: '收货地址', dataType: 'text', colSpan: 2 },
] as const;

export default function Demo() {
    const form = useFormPro({ contact: '沈清', site: '苏州园区仓 · 北门', dock: '卸货口 06' });
    const [result, show] = useCell('核对联系人后，将整单信息交给司机。');
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={() => show('收货人　' + (form.getValue('contact') || '未填写'))}>读取联系人</Button>
                <Button appearance="outlined" onClick={() => show(JSON.stringify(form.getValues()))}>读取整单</Button>
            </footer>
            <output>{result()}</output>
        </section>
    </DataType>;
}
