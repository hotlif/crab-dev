import type { ControlledCheckedProps } from '@crab-dev/rc-hooks';
import type { HTMLAttributes, CSSProperties, DOMEvent, Child } from '@crab-dev/aot-dom';

export type PresetTagColor = 'default' | 'primary' | 'success' | 'warning' | 'error';

interface BaseTagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color' | 'style' | 'onClose'> {
    style?: CSSProperties;
    /** 标签颜色预设 */
    color?: PresetTagColor | string;
    /** 标签尺寸 */
    size?: 'large' | 'medium' | 'small';
    /** 是否显示边框 */
    bordered?: boolean;
    /** 是否可关闭 */
    closable?: boolean;
    /** 自定义关闭图标，设置为 false 可隐藏默认关闭图标 */
    closeIcon?: Child | false;
    /** 关闭按钮的无障碍标签，默认跟随 ConfigProvider 的语言；同一容器内出现多个可关闭标签时应传入可区分的描述 */
    closeAriaLabel?: string;
    /** 标签图标 */
    icon?: Child;
    /** 关闭回调 */
    onClose?: (e: DOMEvent<HTMLButtonElement, MouseEvent>) => void;
}

export type TagProps = BaseTagProps &
    ({ children: Child; 'aria-label'?: string } | { children?: never; 'aria-label': string });

interface BaseCheckableTagProps extends HTMLAttributes<HTMLSpanElement> {

    icon?: Child;
    disabled?: boolean;
}

export interface CheckableTagChangeDetails { reason: 'toggle'; event?: DOMEvent<HTMLSpanElement, MouseEvent> | DOMEvent<HTMLSpanElement, KeyboardEvent>; }

export type CheckableTagProps = BaseCheckableTagProps & ControlledCheckedProps<CheckableTagChangeDetails> &
    ({ children: Child; 'aria-label'?: string } | { children?: never; 'aria-label': string });
