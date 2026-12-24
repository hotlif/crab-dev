import Button from '@crab-dev/rc-button';
import TreePro, { useTreeDataSource, useTreePro, type TreeRecord } from '@crab-dev/rc-tree-pro';

export const meta = {
    title: '档案库 · 百万份凭证按需定位',
    description: '按 1,000 个档案箱、每箱 1,000 份凭证模拟档案索引。跳到末箱最后一份时，只读取箱目录和该箱清单。可输入完整凭证号，例如 P-0482-0396。',
};

const number = (value: number) => String(value).padStart(4, '0');
const box = (id: number) => ({ id, title: '财务档案箱 ' + number(id), hasChildren: true });
function receipt(parentId: number, sequence: number) {
    const id = 'P-' + number(parentId) + '-' + number(sequence);
    return { id, parentId, title: '记账凭证 ' + id };
}

export default function Demo() {
    const tree = useTreePro();
    const source = useTreeDataSource<TreeRecord>({
        query: async parent => Array.from({ length: 1000 }, (_, i) =>
            parent == null ? box(i + 1) : receipt(Number(parent), i + 1)),
        async search(term) {
            const match = /^P-(\d{4})-(\d{4})$/i.exec(term);
            if (!match) return [];
            const parent = Number(match[1]);
            const sequence = Number(match[2]);
            if (!parent || !sequence || parent > 1000 || sequence > 1000) return [];
            return [box(parent), receipt(parent, sequence)];
        },
    });
    return <section>
        <Button onClick={() => void tree.locate([1000, 'P-1000-1000'])}>定位末份凭证</Button>
        <Button onClick={() => void tree.locate([482, 'P-0482-0396'])}>抽查第 482 箱</Button>
        <Button onClick={() => void tree.locate([1])}>返回首箱</Button>
        <TreePro tree={tree} dataSource={source} height={288} searchPlaceholder="完整凭证号" />
        <output>{() => source.keyword && !source.nodes.length ? '未找到凭证' : '当前数据集 ' + source.nodes.length + ' 条'}</output>
    </section>;
}
