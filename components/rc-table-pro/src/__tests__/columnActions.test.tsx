import { beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from "@crab-dev/wake/test/dom";
import { flushSync } from "@crab-dev/aot-dom";

let ColumnActions: (typeof import('../columnActions.js'))['default'];
let treeModule: typeof import('@crab-dev/rc-tree');
beforeAll(async () => {
    ColumnActions = (await mock.import<typeof import('../columnActions.js')>('../columnActions.js')).default;
    treeModule = await mock.import<typeof import('@crab-dev/rc-tree')>('@crab-dev/rc-tree');
    if (typeof globalThis.ResizeObserver === 'undefined') globalThis.ResizeObserver = class {
        observe() {} unobserve() {} disconnect() {}
    };
});

describe('Column commands', () => {
    it('keeps keyboard navigation and command focus inside an open shadow root', async () => {
        const host = document.createElement('div');
        const root = host.attachShadow({ mode: 'open' });
        const container = document.createElement('div');
        root.append(container);
        document.body.append(host);
        const pin = mock.fn();
        const view = await render(<ColumnActions name="customer" label="客户" sortable={false} onPinChange={pin} onSortableChange={mock.fn()} />, { container });
        try {
            const trigger = root.querySelector<HTMLButtonElement>('button')!;
            await fireEvent.click(trigger);
            const panel = root.querySelector<HTMLElement>('[role="group"]')!;
            const buttons = panel.querySelectorAll<HTMLButtonElement>('button');
            expect(root.activeElement).toBe(buttons[0]);
            await fireEvent.keyDown(buttons[0], { key: 'ArrowDown' });
            expect(root.activeElement).toBe(buttons[1]);
            await fireEvent.click(buttons[1]);
            expect(pin).toHaveBeenCalledWith('customer', 'left');
            expect(root.activeElement).toBe(trigger);
            await fireEvent.click(trigger);
            await fireEvent.keyDown(root.activeElement!, { key: 'Escape', composed: true });
            expect(trigger.getAttribute('aria-expanded')).toBe('false');
            expect(root.activeElement).toBe(trigger);
        } finally {
            await view.unmount();
            host.remove();
        }
    });

    it('preserves native trigger activation inside Tree without intercepting tree navigation', async () => {
        const { default: Tree, NodeType, LoadStateType } = treeModule;
        const select = mock.fn();
        await render(<Tree width={320} height={200} selectedKeys={['customer']} onSelectedKeysChange={select} onTreeNodeChange={mock.fn()} treeData={[
            { id: 'customer', title: <ColumnActions name="customer" label="客户" sortable={false} onSortableChange={mock.fn()} />,
                type: NodeType.FILE, loadState: LoadStateType.LOADING_COMPLETED, parent: null, priority: 0 },
            { id: 'next', title: '下一列', type: NodeType.FILE, loadState: LoadStateType.LOADING_COMPLETED, parent: null, priority: 1 },
        ]} />);
        const trigger = screen.getByRole('button', { name: '客户 列操作' });
        for (const key of ['Enter', ' ']) {
            const event = new globalThis.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
            await fireEvent(trigger, event);
            expect(event.defaultPrevented).toBe(false);
        }
        expect(select).not.toHaveBeenCalled();
        await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
        expect(select).toHaveBeenCalledWith(['next'], expect.objectContaining({ reason: 'select' }));
    });

    it('opens a portalled command group, supports arrows and restores focus after selecting or escaping', async () => {
        const pin = mock.fn(), sort = mock.fn();
        await render(<ColumnActions name="customer" label="客户" sortable={false} onPinChange={pin} onSortableChange={sort} />);
        const trigger = screen.getByRole('button', { name: '客户 列操作' });
        await (async () => { await fireEvent.click(trigger); })(); flushSync();
        expect(document.activeElement).toBe(screen.getByRole('button', { name: '启用排序' }));
        expect(trigger.parentElement?.contains(screen.getByRole('group', { name: '客户 列操作' }))).toBe(false);
        await fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
        expect(document.activeElement).toBe(screen.getByRole('button', { name: '固定到左侧' }));
        await (async () => { await fireEvent.click(document.activeElement!); })(); flushSync();
        expect(pin).toHaveBeenCalledWith('customer', 'left');
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(trigger);
        await (async () => { await fireEvent.click(trigger); })(); flushSync();
        await fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(trigger);
        expect(sort).not.toHaveBeenCalled();
    });
});
