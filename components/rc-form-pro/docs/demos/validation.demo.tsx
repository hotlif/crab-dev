import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '单字段与整单校验',
    description: '先单独检查邮编，再校验整份寄件单。validate(name) 只更新该字段的错误，validate() 检查所有可用字段。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

const fields: FormField<{ postal: string; phone: string }>[] = [
    { name: 'postal', label: '寄件邮编', dataType: 'text', required: true,
        validate: value => /^\d{6}$/.test(value) ? undefined : '请输入六位邮编' },
    { name: 'phone', label: '寄件人手机', dataType: 'text', required: true,
        validate: value => /^1[3-9]\d{9}$/.test(value) ? undefined : '手机号码格式有误' },
];

export default function Demo() {
    const form = useFormPro({ postal: '31001', phone: '1380000' });
    const [message, show] = useCell('邮编应为 6 位，手机号应为 11 位。');
    async function check(name?: 'postal') {
        const ok = await form.validate(name);
        show((name ? '邮编' : '整单') + (ok ? '校验通过' : '校验未通过'));
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={() => void check('postal')}>检查邮编</Button>
                <Button appearance="outlined" onClick={() => void check()}>校验整单</Button>
                <Button appearance="outlined" onClick={() => { form.setValues({ postal: '310012', phone: '13800001234' }); void check(); }}>填入正确资料</Button>
            </footer>
            <output>{message()}</output>
        </section>
    </DataType>;
}
