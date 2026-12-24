import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';
import Checkbox from '@crab-dev/rc-checkbox';

export const meta = {
    title: '字段联动与运费计算',
    description: '选择送货后显示地址并启用里程输入。切回自提时保留地址，运费归零。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

const fields = [
    { name: 'delivery', label: '交货方式', dataType: 'flag', props: { children: '送货上门' } },
    { name: 'distance', label: '配送里程', dataType: 'text', props: { suffix: 'km', inputMode: 'decimal' },
        disabledWhen: { name: 'delivery', equals: false } },
    { name: 'address', label: '收货地址', dataType: 'text', colSpan: 2,
        visibleWhen: { name: 'delivery', equals: true } },
] as const;

export default function Demo() {
    const form = useFormPro({ delivery: true, distance: '18', address: '滨江路 28 号收货区' });
    const fee = () => {
        if (!form.getValue('delivery')) return '到仓自提 · 免运费';
        const km = Number(form.getValue('distance'));
        if (!Number.isFinite(km) || km <= 0) return '请填写有效里程';
        return '预计运费 ¥' + (30 + Math.max(0, km - 10) * 2).toFixed(2);
    };
    return <DataType types={[{ name: 'text', editor: LineEdit }, { name: 'flag', editor: Checkbox, extensions: { form: { binding: 'checked' } } }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={() => form.setValue('delivery', !form.getValue('delivery'))}>切换配送方式</Button>
                <Button appearance="outlined" onClick={form.reset}>恢复原路线</Button>
            </footer>
            <output>{fee()}</output>
        </section>
    </DataType>;
}
