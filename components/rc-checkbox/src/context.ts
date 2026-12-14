import { createContext, useContext } from '@crab-dev/aot-dom';
import type { CheckboxGroupContextValue } from './types.js';

export const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);

export const useCheckboxGroup = () => useContext(CheckboxGroupContext);
