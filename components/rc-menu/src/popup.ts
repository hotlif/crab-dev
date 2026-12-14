import { useCell, useEffect, useLayoutEffect, useRef, type Ref } from '@crab-dev/aot-dom';
import { autoUpdate, computePosition, flip, offset, shift, type Placement } from '@floating-ui/dom';
import { registerOverlayLayer } from '@crab-dev/rc-hooks/internal';

interface PopupOptions {
    open: () => boolean;
    placement: () => Placement;
    collapsed?: boolean;
    onOpenChange: (next: boolean, event?: Event, reason?: 'hover' | 'outside-press') => void;
}

interface MenuPopup {
    reference: (node: HTMLElement | null) => void;
    floating: (node: HTMLElement | null) => void;
    trigger: Ref<HTMLDivElement | null>;
}

/** Submenus stay inside their li. This keeps native event ancestry and keyboard order intact. */
export function useMenuPopup(options: PopupOptions): MenuPopup {
    const [reference, setReference] = useCell<HTMLElement | null>(null);
    const [floating, setFloating] = useCell<HTMLElement | null>(null);
    const trigger = useRef<HTMLDivElement>(null);
    let restore = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cancel = () => { clearTimeout(timer); timer = undefined; };
    useEffect(() => cancel, []);

    useLayoutEffect(() => {
        const anchor = reference();
        if (!anchor) return;
        const inside = (node: EventTarget | null) => {
            const NodeClass = anchor.ownerDocument.defaultView?.Node;
            return NodeClass && node instanceof NodeClass && anchor.contains(node);
        };
        const enter = (event: MouseEvent) => {
            if (inside(event.relatedTarget)) return;
            cancel();
            if (options.open()) return;
            const show = () => options.onOpenChange(true, event, 'hover');
            if (options.collapsed) timer = setTimeout(show, 60);
            else show();
        };
        const leave = (event: MouseEvent) => {
            if (inside(event.relatedTarget)) return;
            cancel();
            if (!options.open()) return;
            // The small gap to a side panel is outside the li. Re-entering the
            // floating descendant cancels this close without blocking pointers.
            timer = setTimeout(() => options.onOpenChange(false, event, 'hover'), 120);
        };
        anchor.addEventListener('mouseenter', enter);
        anchor.addEventListener('mouseover', enter);
        anchor.addEventListener('mouseout', leave);
        return () => {
            cancel();
            anchor.removeEventListener('mouseenter', enter);
            anchor.removeEventListener('mouseover', enter);
            anchor.removeEventListener('mouseout', leave);
        };
    }, () => [reference()]);

    useLayoutEffect(() => {
        const anchor = reference();
        const panel = floating();
        if (!anchor || !panel || !options.open()) return;
        const document = panel.ownerDocument;
        restore = false;
        const outside = (event: PointerEvent) => {
            if (event.composedPath().includes(anchor)) return;
            cancel();
            options.onOpenChange(false, event, 'outside-press');
        };
        document.addEventListener('pointerdown', outside, true);
        const layer = registerOverlayLayer(panel, event => {
            cancel();
            restore = panel.getAttribute('role') !== 'tooltip';
            options.onOpenChange(false, event);
        }, trigger.current);
        return () => {
            cancel();
            document.removeEventListener('pointerdown', outside, true);
            layer.release({ restoreFocus: restore });
        };
    }, () => [reference(), floating(), options.open()]);

    useLayoutEffect(() => {
        const anchor = reference();
        const panel = floating();
        if (!anchor || !panel) return;
        const dpr = anchor.ownerDocument.defaultView?.devicePixelRatio || 1;
        const round = (value: number) => Math.round(value * dpr) / dpr;
        const placement = options.placement();
        let revision = 0;
        Object.assign(panel.style, { position: 'fixed', left: '0px', top: '0px' });
        const stop = autoUpdate(anchor, panel, () => {
            const current = ++revision;
            void computePosition(anchor, panel, {
                placement, strategy: 'fixed',
                middleware: [options.collapsed && offset(8), flip(), shift({ padding: 8 })],
            }).then(({ x, y }) => {
                if (current !== revision || !panel.isConnected) return;
                panel.style.transform = 'translate(' + round(x) + 'px, ' + round(y) + 'px)';
            });
        });
        return () => { ++revision; stop(); };
    }, () => [reference(), floating(), options.placement()]);
    return { reference: setReference, floating: setFloating, trigger };
}
