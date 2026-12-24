import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '离屏赋值、校验与定位',
    description: '仓库有 120 个温度探头。无需挂载即可修正末端读数，validate 会定位超温探头。scrollTo 只滚动，focus 同时聚焦。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

const fields: FormField<Record<string, string>>[] = Array.from({ length: 120 }, (_, index) => {
    const area = 'ABCDEF'[Math.floor(index / 20)];
    const code = area + String(index % 20 + 1).padStart(2, '0');
    return {
        name: code, label: area + ' 区 · 探头 ' + code, dataType: 'text', required: true,
        props: { suffix: '℃', inputMode: 'decimal' },
        validate: value => Number(value) >= 2 && Number(value) <= 8 ? undefined : '读数不在 2 至 8 ℃ 范围内',
    };
});

export default function Demo() {
    const form = useFormPro<Record<string, string>>(
        Object.fromEntries(fields.map((field, index) => [field.name, (3.2 + (index % 13) / 10).toFixed(1)])),
    );
    const [message, show] = useCell('冷藏区允许范围为 2 至 8 ℃');
    function alarm() {
        form.setValue('F20', '9.6');
        show('收到 F20 超温读数，点击校验查看异常。');
    }
    async function inspect() {
        show(await form.validate('F20') ? 'F20 温度正常' : 'F20 需要复测');
    }
    async function correct() {
        form.setValue('F20', '4.2');
        await form.focus('F20');
        show('已录入 F20 复测值，可继续编辑。');
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} columns={3} height={288} />
            <footer>
                <Button appearance="primary" onClick={alarm}>模拟超温</Button>
                <Button appearance="outlined" onClick={inspect}>校验 F20</Button>
                <Button appearance="outlined" onClick={correct}>录入复测值</Button>
                <Button appearance="outlined" onClick={() => void form.scrollTo('A01')}>返回首区</Button>
            </footer>
            <output>{message() + '　F20 当前值 ' + form.getValue('F20') + ' ℃'}</output>
        </section>
    </DataType>;
}
