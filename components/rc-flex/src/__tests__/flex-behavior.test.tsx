import { flushSync } from '@crab-dev/aot-dom';
import { beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import compiledCss from '../../.cache/browser-css.json';

// Wake Test cannot extract source CSS. Keep the real class combiner and leave
// all layout assertions to flex.test.tsx, which loads the published CSS and ESM.
mock.module('@crab-dev/css', async () => ({
    ...await mock.actual<typeof import('@crab-dev/css')>('@crab-dev/css'),
    css: () => 'flex-behavior',
}));
let Flex: typeof import('../flex.js')['default'];
beforeAll(async () => {
    Flex = (await mock.import<typeof import('../flex.js')>('../flex.js')).default;
});

const virtual = {
    itemCount: 30,
    itemHeight: 32,
    overscan: 0,
    getItemKey: (index: number) => index,
    renderItem: (index: number) => String(index + 1),
};

async function measuredList(container: HTMLElement) {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    flushSync();
    const root = container.querySelector<HTMLElement>('[role="list"]');
    if (!root) throw new Error('Missing virtual list');
    return root;
}

function press(root: HTMLElement, key: string, init: KeyboardEventInit = {}) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    root.dispatchEvent(event);
    flushSync();
    return event.defaultPrevented;
}

function records(root: HTMLElement) {
    return Array.from(root.querySelectorAll('[role="listitem"]'), node => node.textContent);
}

describe('Flex behavior', () => {
    it('updates gap units without replacing the focused child', async () => {
        const Layout = ({ gap }: { gap: number | string }) => (
            <Flex gap={gap}><input aria-label="Draft" /></Flex>
        );
        const view = await renderComponent(Layout, { gap: 12 });
        const input = view.container.querySelector('input');
        const root = input?.parentElement;
        if (!input || !root) throw new Error('Missing draft input');
        input.focus();
        input.value = 'unsaved';
        expect(root.style.gap).toBe('12px');
        await view.updateProps({ gap: '1em' });
        expect(root.style.gap).toBe('1em');
        expect(document.activeElement).toBe(input);
        expect(input.value).toBe('unsaved');
    });

    it('moves by one row or one page and respects canceled and modified keys', async () => {
        const view = await render(<>
            <style>{compiledCss}</style>
            <Flex gap={8} style={{ width: '300px', height: '120px' }} virtual={virtual}
                onKeyDown={event => { if (event.key === 'End') event.preventDefault(); }} />
        </>);
        const root = await measuredList(view.container);
        root.focus();
        expect(records(root)).toEqual(['1', '2', '3']);
        expect(press(root, 'End')).toBe(true);
        expect(press(root, 'ArrowDown', { ctrlKey: true })).toBe(false);
        expect(press(root, 'Tab')).toBe(false);
        expect(records(root)).toEqual(['1', '2', '3']);
        expect(press(root, 'ArrowDown')).toBe(true);
        expect(records(root)).toEqual(['2', '3', '4']);
        press(root, 'PageDown');
        expect(records(root)).toEqual(['5', '6', '7']);
        press(root, 'PageUp');
        expect(records(root)).toEqual(['2', '3', '4']);
        press(root, 'ArrowUp');
        expect(records(root)).toEqual(['1', '2', '3']);
    });

    it('stops requesting items with invalid dimensions and recovers at the start', async () => {
        const renderItem = mock.fn(virtual.renderItem);
        const Fixture = ({ itemHeight }: { itemHeight: number }) => <>
            <style>{compiledCss}</style>
            <Flex style={{ width: '240px', height: '96px' }} virtual={{ ...virtual, itemHeight, renderItem }} />
        </>;
        const view = await renderComponent(Fixture, { itemHeight: 0 });
        const root = await measuredList(view.container);
        expect(renderItem).toHaveBeenCalledTimes(0);
        expect(press(root, 'End')).toBe(false);
        await view.updateProps({ itemHeight: 32 });
        press(root, 'End');
        expect(records(root)).toEqual(['28', '29', '30']);
        await view.updateProps({ itemHeight: Number.NaN });
        expect(records(root)).toEqual([]);
        await view.updateProps({ itemHeight: 32 });
        expect(records(root)).toEqual(['1', '2', '3']);
        press(root, 'ArrowDown');
        expect(records(root)).toEqual(['2', '3', '4']);
    });
});
