import { css } from '@crab-dev/css';
import Card from '@crab-dev/rc-card';
import Flex from '@crab-dev/rc-flex';
import Segmented from '@crab-dev/rc-segmented';
import Tag from '@crab-dev/rc-tag';
import token from '@crab-dev/rc-token-semantic';
import { useState } from '@crab-dev/aot-dom';

export const meta = {
    title: '虚拟卡片 · 调整卡宽',
    description: '切换卡宽或缩窄预览区，观察每行能容纳多少张图幅。向下滚动可继续浏览 1,001 张图幅。',
};

const sheets = ['青溪西岸', '白沙港区', '石门湾南', '南湖北岸', '松岭山麓'];
const layers = [
    { label: '地形', color: 'default', scale: '1∶5,000' },
    { label: '水系', color: 'primary', scale: '1∶2,000' },
    { label: '植被', color: 'success', scale: '1∶1,000' },
];
const captionStyle = css`
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: ${token.color.text.secondary};
`;

export default function VirtualCardsDemo() {
    const [itemWidth, setItemWidth] = useState(144);
    return (
        <Flex direction="column" gap={12}>
            <Flex align="center" wrap="wrap" gap={8}>
                <span>卡宽（px）</span>
                <Segmented size="small" aria-label="图幅卡宽" value={itemWidth}
                    options={[144, 192, 240]}
                    onValueChange={value => setItemWidth(Number(value))} />
            </Flex>
            <Flex aria-label="地形图图幅" style={{ height: '232px' }} gap={8} virtual={{
                itemCount: 1_001,
                itemWidth,
                itemHeight: 104,
                getItemKey: index => index + 41001,
                renderItem: index => {
                    const sheet = sheets[index % sheets.length];
                    const layer = layers[index % layers.length];
                    return (
                        <Card size="small" variant="outlined" style={{ height: '100%', boxSizing: 'border-box' }}>
                            <Flex direction="column" gap={4}>
                                <Flex align="center" justify="space-between" gap={4}>
                                    <Tag size="small" color={layer.color}>{layer.label}</Tag>
                                    <small className={captionStyle}>{layer.scale}</small>
                                </Flex>
                                <strong>{sheet}</strong>
                                <small className={captionStyle}>图幅 {index + 41001}</small>
                            </Flex>
                        </Card>
                    );
                },
            }} />
        </Flex>
    );
}
