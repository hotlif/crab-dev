import { createContext, useContext, type Context } from '@crab-dev/aot-dom';

type PositionReferenceSetter = (control: HTMLElement | null) => void;

export const DropdownPositionReference: Context<PositionReferenceSetter | null> = createContext<PositionReferenceSetter | null>(null);

/** Use the control for positioning when the interaction target includes the whole field. */
export function useDropdownPositionReference(): PositionReferenceSetter {
    const setPosition = useContext(DropdownPositionReference);
    if (!setPosition) throw new Error('Position reference requires a DropdownContainer');
    return setPosition;
}
