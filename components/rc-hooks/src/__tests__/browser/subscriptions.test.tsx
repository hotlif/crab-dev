import { useEffect, useRef } from '@crab-dev/aot-dom';
import { expect, it, mock } from '@crab-dev/wake/test';
import { renderComponent } from '@crab-dev/wake/test/dom';
import { createFrameTask } from '../../resources.js';
import { useIsomorphicLayoutEffect } from '../../useIsomorphicLayoutEffect.js';
import { useResizeObserver, useSize } from '../../useResizeObserver.js';

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

it('observes committed native focus in passive effects and releases the previous layout effect first', async () => {
    const order: string[] = [];
    function Fields(props: { selected: number }) {
        const group = useRef<HTMLDivElement>(null);
        useIsomorphicLayoutEffect(() => {
            const field = group.current?.querySelectorAll('input')[props.selected];
            if (!field) throw Error('Missing committed input');
            field.focus();
            return () => { order.push('release ' + field.name); };
        }, () => [props.selected]);
        useEffect(() => {
            order.push(props.selected + ':focus ' + document.activeElement?.getAttribute('name'));
        });
        return <div ref={group}><input name="first" /><input name="second" /></div>;
    }
    const view = await renderComponent(Fields, { selected: 0 });
    await view.updateProps({ selected: 1 });
    await view.unmount();
    expect(order).toEqual(['0:focus first', 'release first', '1:focus second', 'release second']);
});

it('follows a new ResizeObserver target and stops measuring on unmount', async () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    first.style.width = '100px';
    second.style.width = '180px';
    document.body.append(first, second);
    const widths: number[] = [];
    function Measure(props: { target: { current: HTMLDivElement } }) {
        useResizeObserver(props.target, entry => {
            widths.push(entry.contentRect.width);
        });
        return null;
    }
    try {
        const view = await renderComponent(Measure, { target: { current: first } });
        await nextFrame();
        await nextFrame();
        expect(widths).toEqual([100]);
        await view.updateProps({ target: { current: second } });
        first.style.width = '120px';
        await nextFrame();
        await nextFrame();
        expect(widths).toEqual([100, 180]);
        await view.unmount();
        second.style.width = '200px';
        await nextFrame();
        await nextFrame();
        expect(widths).toEqual([100, 180]);
    } finally {
        first.remove();
        second.remove();
    }
});

it('clears a detached size and measures only the replacement content box', async () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    first.style.cssText = 'box-sizing: content-box; width: 100px';
    second.style.cssText = 'box-sizing: border-box; width: 180.5px; padding: 8px; border: 2px solid';
    document.body.append(first, second);
    function Preview(props: { current: HTMLDivElement | null }) {
        const size = useSize(props);
        return <output>{() => size()?.width ?? 'pending'}</output>;
    }
    try {
        const view = await renderComponent(Preview, { current: first });
        await nextFrame();
        await nextFrame();
        expect(view.container.textContent).toBe('100');
        await view.updateProps({ current: null });
        first.style.width = '240px';
        await nextFrame();
        await nextFrame();
        expect(view.container.textContent).toBe('pending');
        await view.updateProps({ current: second });
        await nextFrame();
        await nextFrame();
        expect(view.container.textContent).toBe('160.5');
        await view.unmount();
    } finally {
        first.remove();
        second.remove();
    }
});

it('coalesces invalidations and can be scheduled again after cancellation', async () => {
    const draw = mock.fn();
    const task = createFrameTask(draw);
    task.schedule();
    task.cancel();
    task.cancel();
    await nextFrame();
    expect(draw).not.toHaveBeenCalled();
    task.schedule();
    task.schedule();
    await nextFrame();
    expect(draw).toHaveBeenCalledTimes(1);
    task.schedule();
    await nextFrame();
    expect(draw).toHaveBeenCalledTimes(2);
});
