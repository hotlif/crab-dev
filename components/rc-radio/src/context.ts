import { createContext, useContext } from '@crab-dev/aot-dom';
import type { RadioGroupContextValue } from './types.js';

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export const useRadioGroup = () => useContext(RadioGroupContext);
