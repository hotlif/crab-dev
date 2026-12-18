import { useEffect, useRef, useCell } from "@crab-dev/aot-dom";

export function usePreviewModule<T extends object>(load: () => Promise<T>, margin: number, anchor = "#component-preview") {
    const placeholder = useRef<HTMLDivElement>(null);
    const [loaded, setLoaded] = useCell<T>();
    const [startedAt, setStartedAt] = useCell<number | null>(null);
    const [failed, setFailed] = useCell(false);
    const [attempt, setAttempt] = useCell(0);
    const retry = () => {
        setStartedAt(null);
        setFailed(false);
        setAttempt(value => value + 1);
    };
    useEffect(() => {
        const element = placeholder.current;
        if (!element || loaded()) return;
        let active = true;
        let observer: IntersectionObserver | undefined;
        const start = () => {
            observer?.disconnect();
            setStartedAt(performance.now());
            void load().then(module => {
                if (active) setLoaded(module);
            }, () => {
                if (active) setFailed(true);
            });
        };
        if (attempt() || typeof IntersectionObserver === "undefined" || window.location.hash === anchor) {
            start();
        } else {
            observer = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) start();
            }, { rootMargin: margin + "px 0px" });
            observer.observe(element);
        }
        return () => {
            active = false;
            observer?.disconnect();
        };
    });
    return { placeholder, startedAt, loaded, failed, retry };
}
