import { useLayoutEffect, useRef, useState, type Ref } from "@crab-dev/aot-dom";

interface FilterRowGeometry {
    filterSizeRef: Ref<HTMLSpanElement | null>;
    filterRowHeight: number;
}

/** CSS owns field sizing; virtual layout reads its measured minimum. */
export function useFilterRowHeight(headerHeight: () => number, explicitHeight: () => number | undefined): FilterRowGeometry {
    const filterSizeRef = useRef<HTMLSpanElement>(null);
    const [minimumHeight, setMinimumHeight] = useState(0);
    useLayoutEffect(() => {
        const element = filterSizeRef.current;
        if (!element) return;
        setMinimumHeight(element.getBoundingClientRect().height);
        const Observer = element.ownerDocument.defaultView?.ResizeObserver;
        if (!Observer) return;
        const observer = new Observer(entries => { setMinimumHeight(entries[0].contentRect.height); });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return { get filterSizeRef() { return filterSizeRef; }, get filterRowHeight() { return explicitHeight() ?? Math.max(headerHeight(), minimumHeight); } };
}
