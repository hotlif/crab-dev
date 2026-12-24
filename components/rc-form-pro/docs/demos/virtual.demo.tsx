import { useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import FormPro, { useFormPro, useFormDataSource, type FormField } from '@crab-dev/rc-form-pro';

export const meta = {
    title: '备件仓月末盘点',
    description: '手持终端已回传 9,999 个货位的实盘数。提交盘点可定位漏盘货位，补录后再次提交，核对差异。示例用内存模拟仓储系统。',
};

type Counts = Record<string, string>;
const parts = [
    '螺栓 M6×20', '螺母 M6', '平垫圈 M6', '弹垫圈 M6', '卡簧 Φ12',
    '轴承 608', '油封 20×32', '直通接头 G1/4', '密封圈 Φ16', '快插接头 Φ8',
];
const packs = [48, 120, 200, 150, 80, 12, 24, 32, 50, 12];
const pad = (n: number) => String(n).padStart(2, '0');

// 10 个库区，每区 25 个货架，每架 4 层，每层 10 个料盒。
const bins = Array.from({ length: 10000 }, (_, index) => {
    const zone = 'ABCDEFGHIJ'[Math.floor(index / 1000)];
    const rack = pad(Math.floor(index / 40) % 25 + 1);
    const level = pad(Math.floor(index / 10) % 4 + 1);
    const slot = index % 10;
    const code = zone + rack + '-' + level + '-' + pad(slot + 1);
    const expected = packs[slot] * (1 + (Math.floor(index / 10) * 7 + slot * 3) % 4);
    return { code, part: parts[slot], expected };
});

const validateCount = (value: string) => /^\d{1,5}$/.test(value) ? undefined : '请填写 0 到 99999 的整数';
const loadFields = async (): Promise<FormField<Counts>[]> => bins.map(bin => ({
    name: bin.code, label: bin.code + ' · ' + bin.part, dataType: 'count',
    required: '漏盘，请补录实盘数', validate: validateCount,
    props: { suffix: '账面 ' + bin.expected, placeholder: '实盘数' },
}));

const sheet = css`
    width: 100%;
    min-width: 0;
    & > header { display: grid; gap: 5px; padding: 8px 10px 16px; }
    & > header strong { font-size: 18px; }
    & > footer {
        display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
        padding: 14px 10px 4px; border-top: 1px solid var(--token-semantic-color-border-default, currentColor);
    }
    & output { margin-inline-end: auto; font-size: 13px; }
`;

export default function Demo() {
    const [receipt, setReceipt] = useCell('');
    let record: Counts = Object.fromEntries(bins.slice(0, -1).map(({ code, expected }) => [code, String(expected)]));
    // 上一班复盘发现两处账实差异，交由本班确认。
    record['A01-01-06'] = '46';
    record['A01-02-01'] = '193';

    const form = useFormPro<Counts>();
    const dataSource = useFormDataSource<Counts>({
        query: async () => record,
        save: async values => {
            let surplus = 0;
            let shortage = 0;
            for (const bin of bins) {
                const delta = Number(values[bin.code]) - bin.expected;
                if (delta > 0) surplus += delta;
                else shortage -= delta;
            }
            record = values;
            setReceipt('已提交 · 盘盈 ' + surplus + ' 件，盘亏 ' + shortage + ' 件');
        },
    });
    return <DataType types={[{ name: 'count', editor: LineEdit, extensions: { form: { props: { inputMode: 'numeric' } } } }]}>
        <section className={sheet}>
            <header>
                <small>宁波配送中心　/　盘点单 PD-0630-02</small>
                <strong>五金备件仓 · 月末复盘</strong>
                <span>10 个库区　·　10,000 个货位　·　实盘单位为件</span>
            </header>
            <FormPro fields={loadFields} form={form} dataSource={dataSource} columns={3} height={384} />
            <footer>
                <output>{form.dirty ? '实盘数已修改' : receipt() || '待补录 1 个货位'}</output>
                <Button appearance="text" disabled={dataSource.loading} onClick={() => void form.focus(bins[5000].code)}>抽查 F 区</Button>
                <Button appearance="text" disabled={!form.dirty} onClick={() => void dataSource.query()}>撤销修改</Button>
                <Button appearance="primary" disabled={dataSource.loading || form.submitting} onClick={() => void form.submit()}>提交盘点</Button>
            </footer>
        </section>
    </DataType>;
}
