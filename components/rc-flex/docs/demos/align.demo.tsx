import { useId, useState } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import Flex from '@crab-dev/rc-flex';
import Radio, { RadioGroup } from '@crab-dev/rc-radio';
import token from '@crab-dev/rc-token-semantic';

export const meta = {
    title: '主轴与交叉轴对齐',
    description: '用 justify 分配水平方向的剩余空间，再用 align 比较四个不同高度色块的顶部、中心和底部。',
};

const justifications = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] as const;
const alignments = ['flex-start', 'center', 'flex-end'] as const;
const heights = [44, 72, 32, 56];

const frame = css`
    box-sizing: border-box;
    block-size: 148px;
    padding: 12px;
    border: 1px solid ${token.color.border.default};
    border-radius: ${token.shape.control};
`;

const tile = css`
    display: grid;
    place-items: center;
    inline-size: clamp(24px, 11%, 56px);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.control};
    background: ${token.color.brand.container};
    color: ${token.color.brand['on-container']};
    font-weight: 600;
    &:nth-child(even) {
        background: ${token.color.secondary.container};
        color: ${token.color.secondary['on-container']};
    }
`;

export default function AlignDemo() {
    const [justify, setJustify] = useState<(typeof justifications)[number]>('space-between');
    const [align, setAlign] = useState<(typeof alignments)[number]>('center');
    const justifyId = useId();
    const alignId = useId();

    return (
        <Flex direction="column" gap={16} style={{ width: '100%' }}>
            <Flex direction="column" gap={4}>
                <span id={justifyId}>主轴 <code>justify</code></span>
                <RadioGroup aria-labelledby={justifyId} value={justify} onValueChange={value => setJustify(value as typeof justify)}>
                    {justifications.map(value => <Radio key={value} value={value}>{value}</Radio>)}
                </RadioGroup>
            </Flex>
            <Flex direction="column" gap={4}>
                <span id={alignId}>交叉轴 <code>align</code></span>
                <RadioGroup aria-labelledby={alignId} value={align} onValueChange={value => setAlign(value as typeof align)}>
                    {alignments.map(value => <Radio key={value} value={value}>{value}</Radio>)}
                </RadioGroup>
            </Flex>
            <Flex role="group" aria-label="对齐预览" justify={justify} align={align} gap={6} className={frame}>
                {heights.map((height, index) => <div key={height} className={tile} style={{ height }}>{index + 1}</div>)}
            </Flex>
        </Flex>
    );
}
