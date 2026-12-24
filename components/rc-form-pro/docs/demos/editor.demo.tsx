import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '获取输入框与聚焦',
    description: '扫描运单前用 getEditor 获取已挂载的输入框，调用原生 select() 选中旧单号。focus 可直接定位到包裹重量。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

export default function Demo() {
    const form = useFormPro({ tracking: 'SF1438957206123', weight: '3.75' });
    const [message, show] = useCell('扫描下一件包裹时可直接覆盖旧单号。');
    const fields = [
        { name: 'tracking', label: '快递单号', dataType: 'text' },
        { name: 'weight', label: '包裹重量', dataType: 'text', props: { suffix: 'kg', inputMode: 'decimal' } },
    ] as const;
    function selectCode() {
        const input = form.getEditor('tracking');
        if (!(input instanceof HTMLInputElement)) return show('运单输入框尚未挂载');
        input.focus();
        input.select();
        show('已选中单号，共 ' + input.value.length + ' 个字符');
    }
    async function weigh() {
        show(await form.focus('weight') ? '已定位重量输入框' : '重量输入框不可用');
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={selectCode}>选中运单号</Button>
                <Button appearance="outlined" onClick={weigh}>定位重量</Button>
            </footer>
            <output>{message()}</output>
        </section>
    </DataType>;
}
