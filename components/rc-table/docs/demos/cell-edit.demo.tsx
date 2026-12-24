import { useState } from '@crab-dev/aot-dom';
import AutoSizer from '@crab-dev/rc-auto-sizer';
import LineEdit from '@crab-dev/rc-line-edit';
import Table, { type ColumnType } from '@crab-dev/rc-table';

export const meta = {
    title: '单元格编辑 · 配送指引',
    description: '双击配送指引修改内容。Enter 或失焦保存到当前页面，Esc 放弃本次输入。',
};

const deliveries = [
    { id: 1, dataRef: { destination: '滨江门店', note: '请走北侧货梯' } },
    { id: 2, dataRef: { destination: '湖滨门店', note: '到店前联系值班经理' } },
];

export default function Demo() {
    const [rows, setRows] = useState(deliveries);
    const columns: ColumnType<typeof deliveries[number]>[] = [
        { name: '$.destination', title: '收货地点', width: 150 },
        { name: '$.note', title: '配送指引（双击编辑）', width: 280,
            editRender: ({ row, editorValue, onEditorValueChange, onCommit, onCancel }) => <LineEdit
                autoFocus aria-label="配送指引" maxLength={48}
                value={typeof editorValue === 'string' ? editorValue : row.dataRef.note}
                onChange={event => onEditorValueChange(event.currentTarget.value)}
                onKeyDown={event => {
                    if (event.key !== 'Escape' || event.isComposing) return;
                    event.preventDefault();
                    event.stopPropagation();
                    onCancel?.();
                }}
                onBlur={event => {
                    const note = event.currentTarget.value.trim();
                    setRows(current => current.map(item => item.id === row.id
                        ? { ...item, dataRef: { ...item.dataRef, note } } : item));
                    onCommit?.(note);
                }} />,
        },
    ];
    return <div style={{ width: '100%', height: '160px' }}>
        <AutoSizer>{({ width, height }) => <Table aria-label="配送指引表" width={width} height={height}
            rows={rows} columns={columns} editType="cell" />}</AutoSizer>
    </div>;
}
