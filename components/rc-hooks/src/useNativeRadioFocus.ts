import { useCell, type DOMEvent } from '@crab-dev/aot-dom';

// Native arrow navigation moves between separate Radio instances. Remember the
// initiating modality per document, including controls rendered in an iframe.
const keyboardDocuments = new WeakSet<Document>();
const navigationKeys = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter']);

export interface NativeRadioFocus {
    keyboardFocus: boolean;
    onKeyDownCapture: (event: DOMEvent<HTMLElement, KeyboardEvent>) => void;
    onPointerDownCapture: (event: DOMEvent<HTMLElement, PointerEvent>) => void;
    onFocus: (event: DOMEvent<HTMLElement, FocusEvent>) => void;
    onBlur: () => void;
}

/** Internal fallback for engines that lose :focus-visible during native radio navigation. */
export function useNativeRadioFocus(): NativeRadioFocus {
    const [keyboardFocus, setKeyboardFocus] = useCell(false);
    return {
        get keyboardFocus() { return keyboardFocus(); },
        onKeyDownCapture(event: DOMEvent<HTMLElement, KeyboardEvent>) {
            if (event.altKey || event.ctrlKey || event.metaKey || !navigationKeys.has(event.key)) return;
            keyboardDocuments.add(event.currentTarget.ownerDocument);
            setKeyboardFocus(true);
        },
        onPointerDownCapture(event: DOMEvent<HTMLElement, PointerEvent>) {
            keyboardDocuments.delete(event.currentTarget.ownerDocument);
            setKeyboardFocus(false);
        },
        onFocus(event: DOMEvent<HTMLElement, FocusEvent>) {
            setKeyboardFocus(keyboardDocuments.has(event.currentTarget.ownerDocument));
        },
        onBlur() { setKeyboardFocus(false); },
    };
}
