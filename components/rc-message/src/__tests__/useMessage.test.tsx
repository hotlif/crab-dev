import { flushSync } from "@crab-dev/aot-dom";
import { afterEach, beforeAll, beforeEach, clock, describe, expect, it, mock } from "@crab-dev/wake/test";
import { render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { createPortal } from "@crab-dev/aot-dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import useMessage from "../hooks/useMessage.js";
import type { MessageInstance, MessageHandle } from "../types.js";

beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, "showPopover", { configurable: true, value: () => {} });
});
beforeEach(async () => { await clock.fake(); });
afterEach(async () => { await clock.restore(); });
async function advance(time: number) {
    await clock.advanceBy(time);
    // The exit layout effect commits the removal after the closing state.
    flushSync();
}

async function host() {
    let api!: MessageInstance;
    function Host() {
        const [instance, content] = useMessage();
        api = instance;
        return <>{content}</>;
    }
    const view = await render(<Host />);
    return { api, view };
}

describe("useMessage CSS lifecycle", () => {
    it('merges queue entries without resetting the deadline and promotes the next message', async () => {
        let api!: MessageInstance;
        function Host() {
            const [instance, content] = useMessage({ mode: 'queue' });
            api = instance;
            return content;
        }
        const view = await render(<Host />);
        const first = flushSync(() => api.open({ content: 'Saving', duration: 500, mergeKey: 'save' }));
        const status = screen.getByRole('status');
        await advance(300);
        const duplicate = flushSync(() => api.open({ content: 'Saving', duration: 500, mergeKey: 'save' }));
        flushSync(() => api.info('Next', 0));
        expect(duplicate.id).toBe(first.id);
        expect(screen.getByRole('status')).toBe(status);
        expect(status.textContent).toContain('×2');
        expect(screen.queryByText('Next')).toBeNull();
        await advance(200);
        expect(screen.getByRole('status').textContent).toContain('Next');
        expect(screen.queryByText('Saving')).toBeNull();
        await view.unmount();
    });
    it('does not force a local light theme on a body holder without a provider', async () => {
        let api!: MessageInstance;
        function Host() {
            const [instance, content] = useMessage();
            api = instance;
            return createPortal(content, document.body);
        }
        const view = await render(<Host />);
        flushSync(() => { api.info('Unconfigured message', 0); });
        const holder = screen.getByRole('status').closest('[popover]');
        expect(holder?.parentElement).toBe(document.body);
        expect(holder?.hasAttribute('data-theme')).toBe(false);
        expect(holder?.hasAttribute('data-crab-design')).toBe(false);
        await view.unmount();
    });
    it('keeps the hook design when its holder is portaled to body', async () => {
        let api!: MessageInstance;
        function Host() {
            const [instance, content] = useMessage();
            api = instance;
            return createPortal(content, document.body);
        }
        function App(props: { design: 'crab' }) {
            return <ConfigProvider designSystem={props.design} colorMode="dark" brandColor="#6750a4"><Host /></ConfigProvider>;
        }
        const view = await renderComponent(App, { design: 'crab' });
        flushSync(() => { api.info('Scoped message', 0); });
        const holder = screen.getByRole('status').closest('[popover]');
        expect(holder?.parentElement).toBe(document.body);
        expect(holder?.getAttribute('data-crab-design')).toBe('crab');
        expect(holder?.getAttribute('data-theme')).toBe('dark');
        expect(holder?.getAttribute('data-crab-brand')).toBeTruthy();
        expect(holder?.querySelector('[data-crab-brand-style]')?.textContent).toContain('--token-semantic-color-brand-primary:');
        await view.updateProps({ design: 'crab' });
        expect(holder?.getAttribute('data-crab-design')).toBe('crab');
        await view.unmount();
    });
    it('updates loading in place, restarts the same deadline and ignores expired handles', async () => {
        const { api, view } = await host();
        let handle!: MessageHandle;
        const onClose = mock.fn();
        flushSync(() => { handle = api.loading('Working', 0); });
        await advance(5000);
        flushSync(() => handle.update({ type: 'success', content: 'Saved', duration: 1000, onClose }));
        expect(screen.queryByText('Working')).toBeNull();
        expect(screen.getAllByRole('status').length).toBe(1);
        await advance(600);
        flushSync(() => api.update(handle.id, { content: 'Done', duration: 1000 }));
        await advance(999);
        expect(screen.getByText('Done')).toBeTruthy();
        expect(onClose).not.toHaveBeenCalled();
        await advance(1);
        expect(onClose).toHaveBeenCalledTimes(1);
        flushSync(() => { handle.close(); api.close(handle.id); handle.update({ content: 'Too late' }); });
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(screen.queryByText('Too late')).toBeNull();
        await view.unmount();
    });
    it("pauses on hover and resumes the remaining deadline once", async () => {
        const { api, view } = await host();
        const onClose = mock.fn();
        flushSync(() => api.open({ content: "Timed", duration: 1000, onClose }));
        await advance(400);
        flushSync(() => { screen.getByRole("status").dispatchEvent(new MouseEvent("mouseenter", { bubbles: true })); });
        await advance(2000);
        expect(screen.getByText("Timed")).toBeTruthy();
        flushSync(() => { screen.getByRole("status").dispatchEvent(new MouseEvent("mouseleave", { bubbles: true })); });
        await advance(599);
        expect(onClose).not.toHaveBeenCalled();
        await advance(1);
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(screen.queryByText("Timed")).toBeNull();
        await view.unmount();
    });

    it("pauses older stacked messages, keeps duration zero and clears timers on unmount", async () => {
        const { api, view } = await host();
        const firstClose = mock.fn();
        flushSync(() => api.open({ content: "First", duration: 1000, onClose: firstClose }));
        await advance(400);
        flushSync(() => api.info("Second", 1000));
        await advance(1000);
        expect(screen.queryByText("Second")).toBeNull();
        expect(firstClose).not.toHaveBeenCalled();
        await advance(599);
        expect(firstClose).not.toHaveBeenCalled();
        await advance(1);
        expect(firstClose).toHaveBeenCalledTimes(1);
        flushSync(() => api.info("Persistent", 0));
        await advance(5000);
        expect(screen.getByText("Persistent")).toBeTruthy();
        expect(view.container.querySelector('[data-paused]')).toBeNull();
        const onClose = mock.fn();
        flushSync(() => api.open({ content: "Unmounted", duration: 100, onClose }));
        await view.unmount();
        await advance(1000);
        expect(onClose).not.toHaveBeenCalled();
    });
});
