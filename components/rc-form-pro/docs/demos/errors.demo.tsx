import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '回填与清除服务端错误',
    description: '模拟供应商资料审核结果。通过 setErrors 写入字段错误，从 errors 读取反馈，用 clearErrors 按字段或全部清除。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

export default function Demo() {
    const form = useFormPro({ vendor: '海川工业', account: '6220 8801' });
    const fields = [
        { name: 'vendor', label: '供应商全称', dataType: 'text' },
        { name: 'account', label: '结算账户', dataType: 'text' },
    ] as const;
    function review() {
        form.clearErrors();
        if (form.getValue('vendor') === '海川工业') form.setErrors({ vendor: '请填写营业执照上的全称' });
        if (form.getValue('account').replace(/\s/g, '').length < 12) form.setErrors({ account: '银行返回的账号长度不足' });
    }
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={review}>模拟审核</Button>
                <Button appearance="outlined" onClick={() => form.clearErrors('account')}>清除账户错误</Button>
                <Button appearance="outlined" onClick={() => form.clearErrors()}>清除全部错误</Button>
            </footer>
            <output>{'待处理错误 ' + Object.keys(form.getErrors()).length + ' 项'}</output>
        </section>
    </DataType>;
}
