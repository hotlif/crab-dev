import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import Button from '@crab-dev/rc-button';
import TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from '@crab-dev/rc-tree-pro';

export const meta = {
    title: '项目资料 · 新增、改名与删除',
    description: '双击名称进入编辑，回车保存，Esc 取消。选中草稿可以删除，归档资料只读。操作仅影响当前示例。',
};

export default function Demo() {
    const tree = useTreePro();
    const source = useTreeDataSource<TreeRecord>([
        { id: 'archive', title: '消防验收回执.pdf', disabled: true },
        { id: 1, title: '滨江店开业清单', dataType: 'draft' },
        { id: 2, title: '夜间施工安排', dataType: 'draft' },
    ]);
    let next = 3;
    return <DataType types={[{ name: 'draft', editor: LineEdit, extensions: {
        tree: { render: row => <span>{row.title} · 草稿</span> },
    } }]}>
        <section>
            <Button onClick={async () => {
                const id = next++;
                if (await source.insert({ id, title: '交接记录 ' + id, dataType: 'draft' })) tree.select([id]);
            }}>新增交接记录</Button>
            <Button disabled={!tree.selectedKeys.length} onClick={async () => {
                if (await source.remove(tree.selectedKeys[0])) tree.select([]);
            }}>删除草稿</Button>
            <TreePro tree={tree} dataSource={source} editable height={200} />
        </section>
    </DataType>;
}
