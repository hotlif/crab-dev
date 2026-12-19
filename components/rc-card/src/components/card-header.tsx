import { cx } from '@crab-dev/css';
import { bind, useContext } from '@crab-dev/aot-dom';
import { headerStyle, titleStyle, extraStyle } from './card-header.styles.js';
import { CardContext } from '../context.js';
import type { CardHeaderProps } from '../types.js';

// 标题区：下方留白交给后续区块（body 通过 [data-card-header] + & 压缩顶距），
// 自身只负责顶部与两侧的容器边距。



const CardHeader = ({ title, extra, className, ref, ...restProps }: CardHeaderProps) => {
    const context = useContext(CardContext);

    // 整卡可点击时, extra 内操作（按钮 / 链接）的点击不得冒泡触发整卡 onClick。
    // 卡片根节点仅响应自身焦点的按键；内部控件保留原生键盘行为。
    const stopBubble = (event: MouseEvent) => {
        if (context.clickable) event.stopPropagation();
    };

    const actions = <div className={extraStyle} data-card-secondary="" onClick={stopBubble}>{extra}</div>;
    return (
        <div {...restProps} ref={ref} data-card-header="" className={cx(headerStyle, className)}>
            {title != null && <div className={titleStyle}>{title}</div>}
            {bind(() => extra != null && actions, () => [extra != null])}
        </div>
    );
};

export default CardHeader;
