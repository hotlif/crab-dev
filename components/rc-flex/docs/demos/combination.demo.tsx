import { css } from '@crab-dev/css';
import Button from '@crab-dev/rc-button';
import Card from '@crab-dev/rc-card';
import Flex from '@crab-dev/rc-flex';
import token from '@crab-dev/rc-token-semantic';
import { useId, useState } from '@crab-dev/aot-dom';

export const meta = {
    title: '嵌套布局',
    description: '外层 Flex 并排放置日期与活动信息，内层纵向排列标题、地点和操作。展开日程可以看到内容区如何增高。',
};

const dateStyle = css`
    flex: none;
    width: 76px;
    height: 84px;
    border-radius: 8px;
    background: ${token.color.brand.container};
    color: ${token.color.brand['on-container']};
    font-variant-numeric: tabular-nums;
    strong { font-size: 32px; line-height: 1; }
`;

const detailsStyle = css`
    margin: 0;
    padding-inline-start: 1.25em;
    color: ${token.color.text.secondary};
`;

export default function CombinationDemo() {
    const [expanded, setExpanded] = useState(false);
    const detailsId = useId();
    return (
        <Card variant="outlined" style={{ maxWidth: '480px' }}>
            <Flex align="flex-start" wrap="wrap" gap={20}>
                <Flex direction="column" align="center" justify="center" gap={4} className={dateStyle}>
                    <span>十月</span>
                    <strong>24</strong>
                </Flex>
                <Flex direction="column" align="flex-start" gap={8} style={{ flex: '1 1 170px', minWidth: 0 }}>
                    <strong>汉字排印工作坊</strong>
                    <span>14:00–16:00 · 二楼设计教室</span>
                    <Button
                        appearance="outlined"
                        aria-expanded={expanded}
                        aria-controls={detailsId}
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? '收起日程' : '查看日程'}
                    </Button>
                    <ul id={detailsId} className={detailsStyle} hidden={!expanded}>
                        <li>14:00　字形与字距</li>
                        <li>15:00　双人排版练习</li>
                    </ul>
                </Flex>
            </Flex>
        </Card>
    );
}
