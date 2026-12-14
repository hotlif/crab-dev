import { bind } from '@crab-dev/aot-dom';
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { renderComponent } from '@crab-dev/wake/test/dom';
import { usePresence } from '../../usePresence.js';

function Subject(props: {
    open: boolean; offset?: number; reduced?: boolean; complete: () => void;
}) {
    const presence = usePresence<HTMLDivElement>(() => props.open, () => props.complete());
    return bind(() => presence.present ? <div ref={presence.ref} data-state={bind(() => presence.state)} style={bind(() => ({
        opacity: props.open ? 1 : 0,
        translate: props.open ? '0 0' : `0 ${props.offset ?? 8}px`,
        transition: props.reduced ? 'none' : 'opacity 80ms linear, translate 180ms linear',
    }))}><span>Content</span></div> : null, () => [presence.present]);
}

const frame = async () => {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
};

async function settle(element: HTMLElement) {
    await Promise.allSettled(element.getAnimations().map(animation => animation.finished));
    await Promise.resolve();
}

describe('native presence lifecycle', () => {
    it('waits for a replacement exit and ignores an infinite child animation', async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const element = view.container.firstElementChild as HTMLElement;
        const child = element.firstElementChild!;
        const loop = child.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 100, iterations: Infinity });
        try {
            await frame();
            await view.updateProps({ open: false, complete });
            await frame();
            expect(element.getAnimations().length).toBeGreaterThan(0);
            await view.updateProps({ open: false, offset: 24, complete });
            await frame();
            expect(view.container.firstElementChild).toBe(element);
            expect(complete).not.toHaveBeenCalled();
            await settle(element);
            expect(complete).toHaveBeenCalledTimes(1);
            expect(view.container.firstElementChild).toBeNull();
            expect(loop.playState).not.toBe('finished');
        } finally { loop.cancel(); }
    });

    it('keeps the node on rapid reopening and completes immediately when motion is removed', async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const element = view.container.firstElementChild as HTMLElement;
        await frame();
        await view.updateProps({ open: false, complete });
        await frame();
        await view.updateProps({ open: true, complete });
        await settle(element);
        expect(view.container.firstElementChild).toBe(element);
        expect(complete).not.toHaveBeenCalled();
        await view.updateProps({ open: false, complete });
        await frame();
        await view.updateProps({ open: false, reduced: true, complete });
        await settle(element);
        expect(complete).toHaveBeenCalledTimes(1);
        expect(view.container.firstElementChild).toBeNull();
    });
});
