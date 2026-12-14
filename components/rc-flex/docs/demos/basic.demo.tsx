import { useState } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import Flex from '@crab-dev/rc-flex';
import Segmented from '@crab-dev/rc-segmented';
import token from '@crab-dev/rc-token-semantic';

export const meta = {
    title: '排列方向',
    description: '切换 direction，比较四个色块在同一块区域中横向等分和纵向等分的效果。',
};

const frame = css`
    box-sizing: border-box;
    block-size: 172px;
    padding: 12px;
    border: 1px solid ${token.color.border.default};
    border-radius: ${token.shape.control};
`;

const tile = css`
    display: grid;
    place-items: center;
    flex: 1 1 0;
    min-inline-size: 0;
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

export default function BasicDemo() {
    const [direction, setDirection] = useState<'row' | 'column'>('row');

    return (
        <Flex direction="column" gap={12} style={{ width: '100%' }}>
            <Flex align="center" wrap="wrap" gap={12}>
                <Segmented
                    aria-label="排列方向"
                    options={[{ label: '横向', value: 'row' }, { label: '纵向', value: 'column' }]}
                    value={direction}
                    onValueChange={value => setDirection(value === 'column' ? 'column' : 'row')}
                />
                <code>{`direction="${direction}"`}</code>
            </Flex>
            <Flex role="group" aria-label="方向预览" direction={direction} gap={8} className={frame}>
                {[1, 2, 3, 4].map(number => <div key={number} className={tile}>{number}</div>)}
            </Flex>
        </Flex>
    );
}
