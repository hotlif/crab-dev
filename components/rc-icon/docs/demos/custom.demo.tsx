export const meta = {
    title: '自定义图形',
    description: '同一条 SVG 路径可以描边或填充。改变边长不会改变图形的宽高比。',
};

import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import Icon from '../../src/index.js';

const compass = 'M12 2 22 12 12 22 2 12Z M12 8l4 4-4 4-4-4Z';

export default function Custom() {
    return (
        <div className={css`
            display: flex;
            gap: ${token.space['section-gap']};
            align-items: center;
            flex-wrap: wrap;
            color: ${token.color.brand.primary};
        `}>
            <Icon path={compass} size={16} />
            <Icon path={compass} size={24} strokeWidth={2.25} />
            <Icon path={compass} size={32} filled />
        </div>
    );
}
