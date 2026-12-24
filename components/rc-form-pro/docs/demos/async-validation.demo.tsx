import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '异步检查库位占用',
    description: '模拟查询库位。A03-12 已被占用，改用 A03-13 可通过校验。检查期间修改输入会让旧结果失效。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

const fields: FormField<{ bin: string }>[] = [{
    name: 'bin', label: '目标库位', dataType: 'text', required: true,
    async validate(value) {
        if (!/^[A-Z]\d{2}-\d{2}$/.test(value)) return '请按 A03-12 格式输入';
        await new Promise(resolve => setTimeout(resolve, 500));
        if (['A03-12', 'B02-05'].includes(value)) return '库位已分配给其他入库单';
    },
}];

export default function Demo() {
    const form = useFormPro({ bin: 'A03-12' });
    const [checking, busy] = useCell(false);
    const [approved, setApproved] = useCell('');
    async function check() {
        busy(true);
        setApproved(await form.validate('bin') ? form.getValue('bin') : '');
        busy(false);
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} columns={1} />
            <footer>
                <Button appearance="primary" disabled={checking()} onClick={check}>查询占用</Button>
                <Button appearance="outlined" onClick={() => form.setValue('bin', 'A03-13')}>换到相邻库位</Button>
            </footer>
            <output>{checking() ? '正在查询仓储系统…' : form.getErrors().bin || (approved() && approved() === form.getValue('bin') ? '库位可用' : '待查询')}</output>
        </section>
    </DataType>;
}
