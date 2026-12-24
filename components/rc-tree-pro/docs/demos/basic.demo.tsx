import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from '@crab-dev/rc-tree-pro';

export const meta = {
    title: '门店通讯录 · 按需加载与远程搜索',
    description: '先搜索「沈清」或分机「6218」，无需展开门店。清空搜索后可逐层展开，或直接定位值班经理。示例用内存模拟服务端，下面显示实际请求次数。',
};

const directory: TreeRecord[] = [
    { id: 'east', title: '华东运营中心', hasChildren: true },
    { id: 'south', title: '华南运营中心', hasChildren: true },
    { id: 'hz', parentId: 'east', title: '杭州滨江店', hasChildren: true },
    { id: 'nb', parentId: 'east', title: '宁波东部新城店', hasChildren: true },
    { id: 'sz', parentId: 'south', title: '深圳南山店', hasChildren: true },
    { id: 316, parentId: 'hz', title: '沈清 · 值班经理 · 6218' },
    { id: 511, parentId: 'hz', title: '唐玥 · 收货主管 · 6202' },
    { id: 221, parentId: 'nb', title: '陈颂 · 店长 · 6530' },
    { id: 642, parentId: 'sz', title: '林健 · 运营主管 · 7712' },
];

export default function Demo() {
    const tree = useTreePro();
    const [reads, count] = useCell(0);
    const [queries, searchCount] = useCell(0);
    const dataSource = useTreeDataSource<TreeRecord>({
        async query(parentId, signal) {
            count(n => n + 1);
            await new Promise(resolve => setTimeout(resolve, 300));
            signal.throwIfAborted();
            return directory.filter(row => (row.parentId ?? null) === parentId);
        },
        async search(keyword, signal) {
            searchCount(n => n + 1);
            await new Promise(resolve => setTimeout(resolve, 200));
            signal.throwIfAborted();
            const ids = new Set(directory.filter(row => row.title.includes(keyword)).map(row => row.id));
            for (const id of ids) {
                const parent = directory.find(row => row.id === id)?.parentId;
                if (parent != null) ids.add(parent);
            }
            return directory.filter(row => ids.has(row.id));
        },
    });
    return <section>
        <TreePro tree={tree} dataSource={dataSource} searchPlaceholder="姓名、分机或门店" showLine height={224} />
        <output>{() => dataSource.searching ? '正在查询通讯录…' : dataSource.keyword && !dataSource.nodes.length
            ? '未找到相关门店或员工' : '目录请求 ' + reads() + ' 次 · 搜索 ' + queries() + ' 次'}</output>
        <div><Button onClick={() => void tree.locate(['east', 'hz', 316])}>定位值班经理</Button></div>
    </section>;
}
