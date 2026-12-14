import { createContext, type Context } from '@crab-dev/aot-dom';
import type { ButtonGroupProps, ButtonProps } from './types.js';

export interface ButtonGroupContextValue {
    size?: ButtonProps['size'];
    appearance?: ButtonProps['appearance'];
    danger?: boolean;
    variant?: ButtonGroupProps['variant'];
}

const ButtonGroupContext: Context<ButtonGroupContextValue> = createContext<ButtonGroupContextValue>({});
export default ButtonGroupContext;
