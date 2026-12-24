import { useCell } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import TreePro, { useTreeDataSource, type TreeRecord } from '@crab-dev/rc-tree-pro';

export const meta = {
    title: '商城导航 · 拖拽排序与保存',
    description: '用手柄调整频道顺序，拖到目录中央可移入子层。也可以聚焦手柄，按空格、方向键、回车。模拟保存失败后再次拖动，确认原顺序仍在。',
};

export default function Demo() {
    let channels: TreeRecord[] = [
        { id: 'fresh', title: '当季鲜果', hasChildren: true },
        { id: 'bakery', title: '烘焙早餐', hasChildren: true },
        { id: 'drink', title: '咖啡与茶饮', hasChildren: true },
        { id: 'sale', title: '临期折扣' },
        { id: 'peach', title: '阳山水蜜桃', parentId: 'fresh' },
        { id: 'grape', title: '阳光玫瑰', parentId: 'fresh' },
        { id: 'toast', title: '全麦吐司', parentId: 'bakery' },
        { id: 'tea', title: '冷泡茶', parentId: 'drink' },
    ];
    const [reject, setReject] = useCell(false);
    const [message, setMessage] = useCell('拖动后自动保存到本次演示');
    const source = useTreeDataSource<TreeRecord>({
        query: async parent => channels.filter(row => (row.parentId ?? null) === parent),
        async move({ id, targetId, position, parentId }) {
            await new Promise(resolve => setTimeout(resolve, 350));
            if (reject()) {
                setReject(false);
                throw new Error('发布窗口已关闭，排序未保存');
            }
            const item = channels.find(row => row.id === id)!;
            channels = channels.filter(row => row.id !== id);
            const at = position === 'inside' ? channels.length : channels.findIndex(row => row.id === targetId) + Number(position === 'after');
            channels.splice(at, 0, { ...item, parentId });
            setMessage('已保存「' + item.title + '」的新位置');
        },
    });
    return <section>
        <TreePro dataSource={source} draggable showLine height={240} />
        <output>{() => source.saving ? '正在保存…' : reject() ? '下次排序将被拒绝' : source.error ? '保留原顺序' : message()}</output>
        <div><Button onClick={() => setReject(true)}>模拟保存失败</Button>
            <Button onClick={() => void source.reload()}>重新读取</Button></div>
    </section>;
}
