import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';
import type { LineEditProps } from '@crab-dev/rc-line-edit';

export const meta = {
    title: '自定义资产编码编辑器',
    description: '在 DataType 注册资产码控件，自动转为大写。通过 extensions.form.props 提供默认前缀，字段可覆盖该前缀。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

function AssetCode(props: LineEditProps) {
    return <LineEdit {...props} onValueChange={(value, details) => props.onValueChange?.(value.toUpperCase(), details)} />;
}
const types = [{ name: 'asset', editor: AssetCode, extensions: { form: { props: { prefix: 'PC-', maxLength: 8 } } } }];

export default function Demo() {
    const form = useFormPro({ laptop: 'HZ28', monitor: 'HZ31' });
    const fields = [
        { name: 'laptop', label: '办公电脑', dataType: 'asset' },
        { name: 'monitor', label: '外接显示器', dataType: 'asset', props: { prefix: 'LCD-' } },
    ] as const;
    return <DataType types={types}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={() => void form.focus('laptop')}>更换电脑编号</Button>
                <Button appearance="outlined" onClick={form.reset}>恢复登记</Button>
            </footer>
            <output>{'领用清单　PC-' + form.getValue('laptop') + ' / LCD-' + form.getValue('monitor')}</output>
        </section>
    </DataType>;
}
