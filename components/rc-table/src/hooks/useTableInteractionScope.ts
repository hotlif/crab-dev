import { useEffect, useRef } from "@crab-dev/aot-dom";

const activeTableOwners = new WeakMap<Document, symbol>();

/**
 * 让页面中的多个 Table 共享唯一的快捷键所有者。
 * 单元格拖选会主动 blur 当前焦点，因此不能只依赖 document.activeElement。
 */
export interface TableInteractionScope {
    rootRef: import("@crab-dev/aot-dom").Ref<HTMLDivElement | null>;
    activateInteraction: () => void;
    isInteractionActive: () => boolean;
}

export function useTableInteractionScope(): TableInteractionScope {
    // 例外白名单：稳定实例身份与根 DOM 均属于跨事件可变状态，不参与渲染。
    const ownerRef = useRef(Symbol("rc-table-interaction-owner"));
    const rootRef = useRef<HTMLDivElement>(null);

    const activateInteraction = () => {
        const document = rootRef.current?.ownerDocument;
        if (document) activeTableOwners.set(document, ownerRef.current);
    };

    const isInteractionActive = () => {
        const document = rootRef.current?.ownerDocument;
        return document !== undefined && activeTableOwners.get(document) === ownerRef.current;
    };

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const document = root.ownerDocument;
        const clearWhenOutside = (target: EventTarget | null) => {
            if (activeTableOwners.get(document) !== ownerRef.current) return;
            const NodeConstructor = document.defaultView?.Node ?? Node;
            if (target instanceof NodeConstructor && root.contains(target)) return;
            activeTableOwners.delete(document);
        };
        const handleMouseDown = (event: MouseEvent) => clearWhenOutside(event.composedPath?.()[0] ?? event.target);
        const handlePointerDown = (event: PointerEvent) => clearWhenOutside(event.composedPath?.()[0] ?? event.target);
        const handleFocusIn = (event: FocusEvent) => clearWhenOutside(event.composedPath?.()[0] ?? event.target);

        document.addEventListener("mousedown", handleMouseDown, true);
        document.addEventListener("pointerdown", handlePointerDown, true);
        document.addEventListener("focusin", handleFocusIn, true);
        return () => {
            document.removeEventListener("mousedown", handleMouseDown, true);
            document.removeEventListener("pointerdown", handlePointerDown, true);
            document.removeEventListener("focusin", handleFocusIn, true);
            if (activeTableOwners.get(document) === ownerRef.current) activeTableOwners.delete(document);
        };
    }, []);

    return { get rootRef() { return rootRef; }, get activateInteraction() { return activateInteraction; }, get isInteractionActive() { return isInteractionActive; } };
}
