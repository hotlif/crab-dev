import { createContext, type DOMEvent, type Ref } from "@crab-dev/aot-dom";

// One focus request can outlive the surface that opened search. Keep it in the
// stable layout, so native close timing and reduced motion cannot change it.
export const SearchReturnFocusContext = createContext<Ref<boolean> | null>(null);

export function isSearchShortcut(event: DOMEvent<HTMLElement, KeyboardEvent>) {
    return (event.ctrlKey || event.metaKey) && !event.altKey
        && !event.isComposing && event.key.toLowerCase() === "k";
}
