import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, useFormDataSource, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '加载、提交与重置',
    description: '模拟门店补货接口，修改安全库存后提交。重置恢复上次保存值，重新加载会丢弃草稿并读取内存中的记录。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

const fields: FormField<{ product: string; stock: string }>[] = [
    { name: 'product', label: '补货物料', dataType: 'text', props: { disabled: true } },
    { name: 'stock', label: '安全库存', dataType: 'text', required: true, props: { suffix: '卷', inputMode: 'numeric' },
        validate: value => /^\d{1,4}$/.test(value) ? undefined : '请输入 0 至 9999 的整数' },
];

export default function Demo() {
    let server = { product: '热敏标签纸 100×80', stock: '60' };
    const [receipt, status] = useCell('');
    const form = useFormPro<typeof server>();
    const dataSource = useFormDataSource<typeof server>({
        query: async signal => {
            await new Promise(resolve => setTimeout(resolve, 550));
            signal.throwIfAborted();
            status('已加载库存策略');
            return server;
        },
        save: async (values, signal) => {
            await new Promise(resolve => setTimeout(resolve, 550));
            signal.throwIfAborted();
            server = { ...values, stock: String(Number(values.stock)) };
            status('已保存 · 安全库存 ' + server.stock + ' 卷');
            return server;
        },
    });
    const busy = () => dataSource.loading || form.submitting;
    return <DataType types={[{ name: 'text', editor: LineEdit }]}>
        <section className={panel}>
            <FormPro form={form} dataSource={dataSource} fields={fields} />
            <footer>
                <Button appearance="primary" disabled={busy()} onClick={() => void form.submit()}>提交策略</Button>
                <Button appearance="outlined" disabled={busy()} onClick={() => { form.reset(); status('已恢复上次保存值'); }}>重置</Button>
                <Button appearance="outlined" disabled={busy()} onClick={() => void dataSource.query()}>重新加载</Button>
            </footer>
            <output>{dataSource.loading ? '正在加载…' : dataSource.saving ? '正在提交…' : dataSource.error?.message || form.getErrors().stock || (form.dirty ? '有未提交的变更' : receipt())}</output>
        </section>
    </DataType>;
}
