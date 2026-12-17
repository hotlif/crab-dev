import { createContext, useContext, type Context } from '@crab-dev/aot-dom';
import type { VirtualElement } from '@floating-ui/dom';

interface FieldReference extends VirtualElement {
    observeValidation(update: () => void): () => void;
}

type PositionReferenceSetter = (element: FieldReference | null) => void;

export const DropdownPositionReference: Context<PositionReferenceSetter | null> = createContext<PositionReferenceSetter | null>(null);

/** Anchor on the actual control. Only validation extends its lower edge. */
export function useDropdownPositionReference(
    fieldOf?: (control: HTMLElement) => HTMLElement | null,
): (node: HTMLElement | null) => void {
    const setPosition = useContext(DropdownPositionReference);
    if (!setPosition) throw new Error('Position reference requires a DropdownContainer');
    return control => {
        if (!control) return setPosition(null);
        const getField = () => fieldOf ? fieldOf(control) : control.parentElement;
        const support = () => getField()?.querySelector<HTMLElement>(':scope > [data-field-support]');
        setPosition({
            contextElement: control,
            getBoundingClientRect() {
                const rect = control.getBoundingClientRect();
                const status = control.dataset.status;
                if (status !== 'error' && status !== 'warning') return rect;
                const message = support();
                if (!message) return rect;
                const bottom = Math.max(rect.bottom, message.getBoundingClientRect().bottom);
                return new globalThis.DOMRect(rect.left, rect.top, rect.width, bottom - rect.top);
            },
            // Floating UI observes the control. A validation message can wrap
            // independently, or replace help text without changing its height.
            observeValidation(update) {
                const resize = new ResizeObserver(update);
                const observe = () => {
                    resize.disconnect();
                    const message = support();
                    if (message) resize.observe(message);
                };
                const changes = new MutationObserver(() => {
                    observe();
                    update();
                });
                const field = getField();
                if (field) changes.observe(field, { childList: true });
                changes.observe(control, { attributes: true, attributeFilter: ['data-status'] });
                observe();
                return () => {
                    changes.disconnect();
                    resize.disconnect();
                };
            },
        });
    };
}

export type { FieldReference };
