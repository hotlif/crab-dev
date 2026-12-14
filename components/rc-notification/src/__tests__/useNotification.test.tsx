import { flushSync } from "@crab-dev/aot-dom";
import { afterEach, beforeAll, beforeEach, clock, describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { createPortal } from "@crab-dev/aot-dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import useNotification from "../hooks/useNotification.js";
import type { NotificationHandle } from '../types.js';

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

describe("notification deadlines", () => {
    it('updates a keyed task in place and lets the user select another pending task', async () => {
        let api!: ReturnType<typeof useNotification>[0];
        function Host() {
            const [instance, content] = useNotification({ mode: 'tasks' });
            api = instance;
            return content;
        }
        const view = await render(<Host />);
        const first = flushSync(() => api.open({ taskKey: 'a', title: 'A', description: 'Starting' }));
        flushSync(() => api.open({ taskKey: 'b', title: 'B', description: 'Next' }));
        const status = screen.getByRole('status');
        const updated = flushSync(() => api.open({ taskKey: 'a', title: 'A', description: 'Ready' }));
        expect(updated.id).toBe(first.id);
        expect(screen.getByRole('status')).toBe(status);
        expect(status.textContent).toContain('Ready');
        await fireEvent.click(screen.getByRole('button', { name: 'B' }));
        expect(screen.getByRole('status').textContent).toContain('Next');
        flushSync(() => first.close());
        expect(screen.queryByRole('button', { name: 'A' })).toBeNull();
        await view.unmount();
    });
    it('does not force a local light theme on a body holder without a provider', async () => {
        let api!: ReturnType<typeof useNotification>[0];
        function Host() {
            const [instance, content] = useNotification();
            api = instance;
            return createPortal(content, document.body);
        }
        const view = await render(<Host />);
        flushSync(() => { api.open({ title: 'Unconfigured notification', description: 'Native theme inheritance', duration: 0 }); });
        const holder = screen.getByRole('status').closest('[popover]');
        expect(holder?.parentElement).toBe(document.body);
        expect(holder?.hasAttribute('data-theme')).toBe(false);
        expect(holder?.hasAttribute('data-crab-design')).toBe(false);
        await view.unmount();
    });
    it('keeps the hook design when its holder is portaled to body', async () => {
        let api!: ReturnType<typeof useNotification>[0];
        function Host() {
            const [instance, content] = useNotification();
            api = instance;
            return createPortal(content, document.body);
        }
        function App(props: { design: 'crab' }) {
            return <ConfigProvider designSystem={props.design} colorMode="dark" brandColor="#6750a4"><Host /></ConfigProvider>;
        }
        const view = await renderComponent(App, { design: 'crab' });
        flushSync(() => { api.open({ title: 'Scoped notification', description: 'Scoped design inheritance', duration: 0 }); });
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
    it('updates a persistent notification and closes its handle exactly once', async () => {
        let api!: ReturnType<typeof useNotification>[0];
        let handle!: NotificationHandle;
        const onClose = mock.fn();
        function Host() { const [instance, content] = useNotification(); api = instance; return <>{content}</>; }
        const view = await render(<Host />);
        flushSync(() => { handle = api.open({ title: 'Working', description: 'Pending', duration: 0, onClose }); });
        await advance(5000);
        flushSync(() => handle.update({ title: 'Done', description: 'Saved', duration: 1000 }));
        expect(screen.getByText('Done')).toBeTruthy();
        expect(screen.queryByText('Working')).toBeNull();
        await advance(500);
        flushSync(() => { api.close(handle.id); handle.close(); handle.update({ title: 'Too late' }); });
        await advance(1000);
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(screen.queryByText('Done')).toBeNull();
        expect(screen.queryByText('Too late')).toBeNull();
        await view.unmount();
    });
    it("keeps covered notifications inert and promotes the queue when the front closes", async () => {
        let api!: ReturnType<typeof useNotification>[0];
        function Host() {
            const [instance, content] = useNotification();
            api = instance;
            return <>{content}</>;
        }
        const view = await render(<Host />);
        flushSync(() => {
            for (let index = 1; index <= 4; index += 1) {
                api.open({ title: `Notification ${index}`, description: `Body ${index}`, duration: 0 });
            }
        });
        expect(screen.queryByText("Notification 1")).toBeNull();
        expect(view.container.querySelectorAll('[data-stack]').length).toBe(3);
        for (const covered of view.container.querySelectorAll('[data-stack="2"], [data-stack="3"]')) {
            expect(covered.hasAttribute("inert")).toBe(true);
            expect(covered.getAttribute("aria-hidden")).toBe("true");
        }
        const front = view.container.querySelector('[data-stack="1"]')!;
        expect(front.textContent).toContain("Notification 4");
        expect(front.hasAttribute("inert")).toBe(false);
        await fireEvent.click(front.querySelector('button')!);
        flushSync();
        const promoted = view.container.querySelector('[data-stack="1"]')!;
        expect(promoted.textContent).toContain("Notification 3");
        expect(promoted.hasAttribute("inert")).toBe(false);
        expect(promoted.hasAttribute("aria-hidden")).toBe(false);
        expect(screen.getByText("Notification 1")).toBeTruthy();
        expect(view.container.querySelectorAll('[data-stack]').length).toBe(3);
        await view.unmount();
    });
    it("times directions independently and pauses while a close action has keyboard focus", async () => {
        let api!: ReturnType<typeof useNotification>[0];
        function Host() {
            const [instance, content] = useNotification();
            api = instance;
            return <>{content}</>;
        }
        const view = await render(<Host />);
        flushSync(() => {
            api.open({ title: "Left", description: "Left body", direction: "topLeft", duration: 1000 });
            api.open({ title: "Right", description: "Right body", direction: "bottomRight", duration: 1000 });
        });
        await advance(400);
        const close = screen.getAllByRole("button", { name: "关闭通知" })[0]!;
        flushSync(() => { close.dispatchEvent(new FocusEvent("focus", { bubbles: true })); });
        await advance(600);
        expect(screen.queryByText("Right")).toBeNull();
        expect(screen.getByText("Left")).toBeTruthy();
        await advance(1000);
        flushSync(() => { close.dispatchEvent(new FocusEvent("blur", { bubbles: true })); });
        await advance(599);
        expect(screen.getByText("Left")).toBeTruthy();
        await advance(1);
        expect(screen.queryByText("Left")).toBeNull();
        await view.unmount();
    });
});
