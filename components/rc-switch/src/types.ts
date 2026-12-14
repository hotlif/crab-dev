import type { ControlledCheckedProps } from '@crab-dev/rc-hooks';
import type { Child, ButtonHTMLAttributes, DOMEvent } from '@crab-dev/aot-dom';

interface BaseSwitchProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'role' | 'type' | 'value'
> {
    /**
     * 按钮的大小, 默认为 medium
     */
    size?: 'large' | 'medium' | 'small';

}

export interface SwitchChangeDetails { reason: 'toggle'; event: DOMEvent<HTMLButtonElement, MouseEvent>; }

export type SwitchProps = BaseSwitchProps & ControlledCheckedProps<SwitchChangeDetails> &
    ({ children: Child; 'aria-label'?: string } | { children?: never; 'aria-label': string });
