import type { HTMLAttributes, DOMEvent, Child } from '@crab-dev/aot-dom';

export type AlertType = 'success' | 'info' | 'warning' | 'error';

interface BaseAlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onClose'> {
    /** 警告类型 */
    type?: AlertType;
    /** 标题 */
    title?: Child;
    /** 是否显示图标 */
    showIcon?: boolean;
    /** 自定义图标 */
    icon?: Child;
    /** 是否可关闭 */
    closable?: boolean;
    /** 自定义关闭按钮，设置为 false 可隐藏 */
    closeIcon?: Child | false;
    /** 关闭回调 */
    onClose?: (e: DOMEvent<HTMLButtonElement, MouseEvent>) => void;
    /** 操作区域，位于右侧关闭按钮左侧 */
    action?: Child;
}

export type AlertProps = BaseAlertProps &
    ({ children: Child; 'aria-label'?: string } | { children?: never; 'aria-label': string });
