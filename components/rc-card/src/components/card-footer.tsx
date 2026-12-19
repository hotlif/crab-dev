import { cx } from '@crab-dev/css';
import { useContext } from '@crab-dev/aot-dom';
import { footerStyle } from './card-footer.styles.js';
import { CardContext } from '../context.js';
import type { CardFooterProps } from '../types.js';

// 操作区：分割线 + 靠右排布；margin-top:auto 保证在等高网格中沉底。
// L2 无 divider 令牌，分割线颜色复用 border.default（库内既定 workaround）。

const CardFooter = ({ children, className, ref, ...restProps }: CardFooterProps) => {
    const context = useContext(CardContext);

    // 整卡可点击时, 操作区内点击不得冒泡触发整卡 onClick（事件隔离）。
    // 卡片根节点忽略后代的按键，保留内部控件的原生激活。
    const stopBubble = (event: MouseEvent) => {
        if (context.clickable) event.stopPropagation();
    };

    return (
        <div {...restProps} ref={ref} className={cx(footerStyle, className)} data-card-secondary="" onClick={stopBubble}>
            {children}
        </div>
    );
};

export default CardFooter;
