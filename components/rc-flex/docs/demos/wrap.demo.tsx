import { useState } from '@crab-dev/aot-dom';
import Flex from '@crab-dev/rc-flex';
import Segmented from '@crab-dev/rc-segmented';
import Slider from '@crab-dev/rc-slider';
import Tag from '@crab-dev/rc-tag';
import token from '@crab-dev/rc-token-semantic';

export const meta = {
    title: '换行',
    description: '拖动滑块收窄容器，再切换换行方式。每个阶段保持原宽，单行模式可以横向滚动。',
};

const stages = ['需求', '调研', '原型', '设计', '开发', '联调', '验收', '上线'];
const wrapOptions = [
    { label: '自动换行', value: 'wrap' },
    { label: '不换行', value: 'nowrap' },
];

export default function WrapDemo() {
    const [wrap, setWrap] = useState<'wrap' | 'nowrap'>('wrap');
    const [width, setWidth] = useState(100);

    return (
        <Flex direction="column" gap={16} style={{ maxInlineSize: '520px' }}>
            <Flex wrap="wrap" align="center" gap={12}>
                <Segmented
                    aria-label="换行方式" size="small" options={wrapOptions} value={wrap}
                    onValueChange={value => setWrap(value === 'nowrap' ? 'nowrap' : 'wrap')}
                />
                <code>{`wrap="${wrap}"`}</code>
            </Flex>
            <Flex align="center" wrap="wrap" gap={12}>
                <span>容器宽度 {width}%</span>
                <Slider
                    aria-label="容器宽度" aria-valuetext={`${width}%`}
                    min={50} max={100} step={1} value={width} onValueChange={setWidth}
                    style={{ flex: '1 1 120px', minInlineSize: 0, maxInlineSize: '200px' }}
                />
            </Flex>
            <Flex
                role="group" aria-label="项目阶段" tabIndex={wrap === 'nowrap' ? 0 : undefined}
                wrap={wrap} gap={8}
                style={{
                    inlineSize: `${width}%`,
                    padding: '12px',
                    boxSizing: 'border-box',
                    overflowX: 'auto',
                    border: `1px solid ${token.color.border.default}`,
                    borderRadius: token.shape.control,
                }}
            >
                {stages.map(stage => (
                    <Tag key={stage} color="primary" style={{ flex: '0 0 64px', justifyContent: 'center' }}>
                        {stage}
                    </Tag>
                ))}
            </Flex>
        </Flex>
    );
}
