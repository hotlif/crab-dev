import { useState } from '@crab-dev/aot-dom';
import AutoSizer from '@crab-dev/rc-auto-sizer';
import LineEdit from '@crab-dev/rc-line-edit';
import Table, { type ColumnType } from '@crab-dev/rc-table';

export const meta = {
    title: '行编辑 · 值班交接',
    description: '10,000 个值班班次。双击班次，同时修改值班人和分机。点击右侧「确定」一起保存到当前页面，点击「取消」或按 Esc 放弃整行修改。',
};

const shifts = [
    { id: 1, dataRef: { shift: '早班', owner: '何悦', extension: '8021' } },
    { id: 2, dataRef: { shift: '晚班', owner: '赵平', extension: '8036' } },
    ...Array.from({ length: 9_998 }, (_, i) => ({ id: 3 + i, dataRef: {
        shift: (Math.floor(i / 2) + 2) + ' 站' + (i % 2 ? '晚班' : '早班'),
        owner: ['江宁', '何静', '周凯', '陈菲', '赵然'][i % 5],
        extension: String(4000 + Math.floor(i / 2)),
    } })),
];

function editable(field: 'owner' | 'extension', title: string): ColumnType<typeof shifts[number]> {
    return {
        name: '$.' + field, title, width: 140,
        editRender: ({ row, editorValue, onEditorValueChange }) => <LineEdit key={field}
            aria-label={title} autoFocus={field === 'owner'}
            value={typeof editorValue === 'string' ? editorValue : row.dataRef[field]}
            onValueChange={onEditorValueChange} />,
    };
}

const columns = [
    { name: '$.shift', title: '班次', width: 100 },
    editable('owner', '值班人'),
    editable('extension', '分机'),
];

export default function Demo() {
    const [rows, setRows] = useState(shifts);
    return <div style={{ width: '100%', height: '340px' }}>
        <AutoSizer>{({ width, height }) => <Table aria-label="值班交接表" width={width} height={height}
            rows={rows} columns={columns} editType="row"
            onRowCommit={(id, changes) => {
                setRows(current => current.map(row => row.id === id ? { ...row, dataRef: {
                    ...row.dataRef,
                    owner: String(changes['$.owner'] ?? row.dataRef.owner).trim(),
                    extension: String(changes['$.extension'] ?? row.dataRef.extension).trim(),
                } } : row));
            }} />}</AutoSizer>
    </div>;
}
