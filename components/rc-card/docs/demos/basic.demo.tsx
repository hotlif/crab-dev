export const meta = {
    title: "基础用法",
    description: "title 与 extra 组成标题区, 裸内容自动落入内容区。",
};

import Button from '@crab-dev/rc-button';
import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import { useId, useState } from '@crab-dev/aot-dom';
import Card from '../../src/index.js';

const cardStyle = css`max-width: calc(${token.size[64]} * 5 + ${token.size[40]});`;
const detailsStyle = css`margin-block: ${token.space['component-gap']};`;
const statusStyle = css`margin-block-end: 0; color: ${token.color.text.secondary};`;

const BasicDemo = () => {
    const [expanded, setExpanded] = useState(false);
    const detailsId = useId();
    const disclosure = <Button appearance="text" aria-expanded={expanded} aria-controls={detailsId}
        onClick={() => setExpanded(value => !value)}>{expanded ? '收起' : '更多'}</Button>;
    return (
        <Card
            title="项目周报"
            extra={disclosure}
            className={cardStyle}
        >
            本周完成 12 项任务，移动端结算页已进入内测。
            <p id={detailsId} hidden={!expanded} className={detailsStyle}>下周将邀请 8 位用户试用，重点观察地址选择和优惠券使用。</p>
            <p role="status" className={statusStyle}>{expanded ? '已展开周报详情。' : '当前显示周报摘要。'}</p>
        </Card>
    );
};

export default BasicDemo;
