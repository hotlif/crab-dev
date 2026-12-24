import TreePro, { useTreeDataSource, type TreeRecord } from '@crab-dev/rc-tree-pro';

export default function Example() {
    const region = { id: 1, title: '华东运营中心', hasChildren: true };
    const store = { id: 2, parentId: 1, title: '杭州滨江店' };
    const source = useTreeDataSource<TreeRecord>({
        query: async id => id === null ? [region] : [store],
        search: async term => store.title.includes(term) ? [region, store] : region.title.includes(term) ? [region] : [],
    });
    return <TreePro dataSource={source} searchPlaceholder="搜索门店" height={180} />;
}
