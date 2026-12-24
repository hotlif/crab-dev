import Button from '@crab-dev/rc-button';
import TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from '@crab-dev/rc-tree-pro';

export const meta = {
    title: '仓库权限 · 勾选与回填',
    description: '按岗位预填收货员权限，再手动调整。已锁定的财务权限无法勾选。这里一次加载整份权限配置。',
};

export default function Demo() {
    const tree = useTreePro();
    const source = useTreeDataSource<TreeRecord>(async () => [
        { id: 'in', title: '入库作业' },
        { id: 'check', parentId: 'in', title: '核对送货单' },
        { id: 'stock', parentId: 'in', title: '登记实收数量' },
        { id: 'return', parentId: 'in', title: '审批退货' },
        { id: 'finance', title: '供应商结算', disabled: true },
    ]);
    return <section>
        <Button onClick={async () => {
            await tree.expand('in');
            tree.check(['check', 'stock']);
        }}>套用收货员权限</Button>
        <Button onClick={() => tree.check([])}>清空</Button>
        <TreePro tree={tree} dataSource={source} checkable height={200} />
        <output>{() => tree.checkedKeys.map(id => tree.getNode(id)?.title).join('、') || '暂未分配权限'}</output>
    </section>;
}
