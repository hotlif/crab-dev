import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro } from '@crab-dev/rc-form-pro';
import TextEdit from '@crab-dev/rc-text-edit';

export const meta = {
    title: '跨行跨列与响应式布局',
    description: '交接事项跨两行，交接地点跨两列。切换列数或缩窄页面时保留已填写的内容。',
};

const panel = css`
    width: 100%;
    min-width: 0;
    & > footer { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px 10px; }
    & > output { display: block; padding: 6px 10px; overflow-wrap: anywhere; }
`;

export default function Demo() {
    const [columns, setColumns] = useCell(2);
    const form = useFormPro({
        place: '冷链仓 · 冷藏区东侧值班室', notes: '夜班需复查 3 号冷柜温度，交接后登记温控记录。', from: '王磊', to: '陈嘉',
    });
    const fields = [
        { name: 'place', label: '交接地点', dataType: 'text', colSpan: 2 },
        { name: 'notes', label: '交接事项', dataType: 'notes', rowSpan: 2, props: { rows: 4 } },
        { name: 'from', label: '交班人', dataType: 'text' },
        { name: 'to', label: '接班人', dataType: 'text' },
    ] as const;
    return <DataType types={[{ name: 'text', editor: LineEdit }, { name: 'notes', editor: TextEdit }]}>
        <section className={panel}>
            <FormPro form={form} fields={fields} columns={columns()} height={480} />
            <footer>
                <Button appearance="primary" onClick={() => setColumns(1)}>切换单列</Button>
                <Button appearance="outlined" onClick={() => setColumns(2)}>切换双列</Button>
            </footer>
            <output>{columns() === 1 ? '单列交接单' : '最多两列，窄屏自动折行'}</output>
        </section>
    </DataType>;
}
