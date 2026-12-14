import { useLayoutEffect, useRef, type Key, type Ref } from "@crab-dev/aot-dom";

/** Recover only focus lost when an editor is actually removed from this table. */
export function useEditFocus(editingKey: () => Key | null | undefined, rootRef: Ref<HTMLElement | null>, isActive: () => boolean): Ref<HTMLElement | null> {
    const focusRef = useRef<HTMLElement | null>(null);
    useLayoutEffect(() => {
        const previous = focusRef.current;
        if (editingKey() != null) {
            if (previous && !previous.isConnected) focusRef.current = null;
            return;
        }
        focusRef.current = null;
        const root = rootRef.current;
        if (!previous || previous.isConnected || !root?.isConnected || !isActive()) return;
        const document = root.ownerDocument;
        // A controlled owner may reject closing, move focus or replace the table.
        if (document.activeElement === document.body || document.activeElement === document.documentElement) {
            root.focus({ preventScroll: true });
        }
    }, () => [editingKey(), rootRef, isActive]);
    return focusRef;
}
