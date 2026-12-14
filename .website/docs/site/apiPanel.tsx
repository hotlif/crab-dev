import { bind, createContext, createPortal, useContext, type Child } from "@crab-dev/aot-dom";

export const ApiPanelHost = createContext<(() => HTMLElement | null) | null>(null);

// Keep Wake's generated heading, search anchors and native attribute groups together.
export default function ApiPanel({ children }: { children: Child }) {
    const host = useContext(ApiPanelHost);
    if (!host) return children;
    return bind(() => {
        const element = host();
        return element && createPortal(children, element);
    }, () => [host()]);
}
