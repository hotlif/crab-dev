import { createContext, useContext, type Context, type Dispatch } from '@crab-dev/aot-dom';
import type { DropdownAction, DropdownState } from './reducer.js';

export interface DropdownContextValue<T extends HTMLElement = HTMLElement> {
    state: DropdownState;
    dispatch: Dispatch<DropdownAction>;
    refs: {
        setReference: (node: T | null) => void;
    };
}

export const DropdownContext: Context<DropdownContextValue | null> = createContext<DropdownContextValue | null>(null);

export function useDropdownContext<T extends HTMLElement = HTMLElement>(): DropdownContextValue<T> {
    const context = useContext(DropdownContext);
    if (!context) {
        throw new Error('useDropdownContext must be used within a DropdownContainer');
    }
    return context as DropdownContextValue<T>;
}
