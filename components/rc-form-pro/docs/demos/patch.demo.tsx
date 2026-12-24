import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '修改与清空字段',
    description: '用 setValue 修改单个字段，用 setValues 批量套用常用地址。reset 恢复原始配送安排。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

export default function Demo() {
    const form = useFormPro({ site: '杭州西溪店', receiver: '吴桐', note: '送至一楼服务台' });
    const fields = [
        { name: 'site', label: '配送门店', dataType: 'text' },
        { name: 'receiver', label: '签收人', dataType: 'text' },
        { name: 'note', label: '配送备注', dataType: 'text', colSpan: 2 },
    ] as const;
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} />
            <footer>
                <Button appearance="primary" onClick={() => form.setValue('receiver', '赵晨')}>更换签收人</Button>
                <Button appearance="outlined" onClick={() => form.setValues({ site: '杭州滨江店', receiver: '丁岚', note: '从后门收货区进' })}>改送滨江店</Button>
                <Button appearance="outlined" onClick={() => form.setValue('note', '')}>清空备注</Button>
                <Button appearance="outlined" onClick={form.reset}>重置</Button>
            </footer>
            <output>{(form.dirty ? '待确认　' : '原安排　') + form.getValue('site') + ' · ' + form.getValue('receiver') + ' · ' + (form.getValue('note') || '无备注')}</output>
        </section>
    </DataType>;
}
