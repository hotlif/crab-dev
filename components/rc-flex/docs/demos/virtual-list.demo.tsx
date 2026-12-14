import { css } from '@crab-dev/css';
import Flex from '@crab-dev/rc-flex';
import Segmented from '@crab-dev/rc-segmented';
import Tag from '@crab-dev/rc-tag';
import token from '@crab-dev/rc-token-semantic';
import { useState } from '@crab-dev/aot-dom';

export const meta = {
    title: '虚拟列表 · 切换行高',
    description: '在一万条测绘档案中切换行高。聚焦列表后，按 End 跳到末条，按 Home 返回首条。',
};

const places = ['青溪', '白沙港', '石门湾', '南湖', '松岭'];
const projects = ['高程复测', '控制点巡检', '地形测量'];
const states = [
    { label: '已归档', color: 'success' }, { label: '待复核', color: 'warning' },
    { label: '复核中', color: 'primary' },
];
const rowStyle = css`
    height: 100%;
    box-sizing: border-box;
    padding-inline: ${token.space['component-gap']};
    border-bottom: 1px solid ${token.color.border.default};
`;
const titleStyle = css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.25;
`;
const detailStyle = css`
    white-space: nowrap;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    color: ${token.color.text.secondary};
`;

export default function VirtualListDemo() {
    const [itemHeight, setItemHeight] = useState(40);
    return (
        <Flex direction="column" gap={12}>
            <Flex align="center" wrap="wrap" gap={8}>
                <span>行高</span>
                <Segmented size="small" aria-label="档案行高" value={itemHeight}
                    options={[{ label: '紧凑 40 px', value: 40 }, { label: '舒展 64 px', value: 64 }]}
                    onValueChange={value => setItemHeight(Number(value))} />
            </Flex>
            <Flex aria-label="测绘档案" style={{ height: '240px' }} virtual={{
                itemCount: 10_000,
                itemHeight,
                getItemKey: index => index + 10001,
                renderItem: index => {
                    const place = places[index % places.length];
                    const project = projects[index % projects.length];
                    const state = states[index % states.length];
                    const batch = Math.floor(index / (places.length * projects.length)) + 1;
                    const title = `${place} · ${project}`;
                    return (
                        <Flex align="center" gap={8} className={rowStyle}>
                            <Flex direction="column" style={{ minWidth: 0, flex: 1 }}>
                                <strong className={titleStyle} title={title}>{title}</strong>
                                <small className={detailStyle}>{index + 10001}</small>
                                {itemHeight === 64 && <small className={detailStyle}>外业记录 · 第 {batch} 批</small>}
                            </Flex>
                            <Tag size="small" color={state.color}>{state.label}</Tag>
                        </Flex>
                    );
                },
            }} />
        </Flex>
    );
}
