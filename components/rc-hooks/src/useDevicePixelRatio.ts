import { useCell, type Ref } from '@crab-dev/aot-dom';
import { readSource, type Source } from './source.js';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect.js';

/** Internal raster resolution follows the element's actual document and display. Omit enabled to track changes by default. */
export function useDevicePixelRatio(target: Ref<Element | null>, enabled?: Source<boolean>): () => number {
    const active = () => enabled === undefined || readSource(enabled);
    const [ratio, setRatio] = useCell(() => typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1);
    useIsomorphicLayoutEffect(() => {
        if (!active()) return;
        const view = target.current?.ownerDocument.defaultView ?? (typeof window === 'undefined' ? undefined : window);
        if (!view) return;
        let media: MediaQueryList | undefined;
        let previous = Number.NaN;
        const update = () => {
            const next = view.devicePixelRatio || 1;
            setRatio(next);
            if (previous === next) return;
            previous = next;
            media?.removeEventListener('change', update);
            media = typeof view.matchMedia === 'function' ? view.matchMedia(`(resolution: ${next}dppx)`) : undefined;
            media?.addEventListener('change', update);
        };
        update();
        view.addEventListener('resize', update);
        return () => { view.removeEventListener('resize', update); media?.removeEventListener('change', update); };
    }, () => [target.current, active()]);
    return ratio;
}
