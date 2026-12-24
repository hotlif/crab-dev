import TreePro, { useTreeDataSource } from '@crab-dev/rc-tree-pro';

export default function Example() {
    const source = useTreeDataSource([
        { id: 1, title: '华东运营中心' },
        { id: 2, parentId: 1, title: '杭州滨江店' },
    ]);
    return <TreePro dataSource={source} height={180} />;
}
