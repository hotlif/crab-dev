import { beforeAll, beforeEach, describe, expect, it, mock } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { bind, flushSync } from "@crab-dev/aot-dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
const cssExitTestState: { deferExit: boolean; finishExit?: () => void } = { deferExit: false };
import Drawer from "../drawer.js";
import NestedDemo from "../../docs/demos/nested.demo.js";
beforeAll(() => {
    // The DOM runner has no CSS engine: model only native animation completion.
    Object.defineProperty(HTMLElement.prototype, "getAnimations", {
        configurable: true,
        value: () => cssExitTestState.deferExit ? [{
            playState: "running",
            finished: new Promise<void>(resolve => {
                cssExitTestState.finishExit = () => { cssExitTestState.deferExit = false; resolve(); };
            }),
        }] : [],
    });
});

async function finishAnimation(finish?: () => void) {
    finish?.();
    await Promise.resolve();
    await Promise.resolve();
    flushSync();
}
let showModalSpy = mock.fn(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
});
let closeSpy = mock.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
});
beforeEach(() => {
    cssExitTestState.deferExit = false;
    cssExitTestState.finishExit = undefined;
    showModalSpy = mock.fn(function (this: HTMLDialogElement) {
        this.setAttribute("open", "");
    });
    closeSpy = mock.fn(function (this: HTMLDialogElement) {
        this.removeAttribute("open");
    });
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
        configurable: true,
        writable: true,
        value: showModalSpy,
    });
    Object.defineProperty(HTMLDialogElement.prototype, "close", {
        configurable: true,
        writable: true,
        value: closeSpy,
    });
});
describe("Drawer", () => {
    it('keeps the configured design on its top-layer element', async () => {
        const content = <Drawer open onOpenChange={() => {}} title="Scoped drawer">Content</Drawer>;
        const view = await renderComponent((props: { design: 'crab' }) =>
            <ConfigProvider designSystem={bind(() => props.design)}>{content}</ConfigProvider>, { design: "crab" });
        const boundary = view.container.querySelector('dialog');
        expect(boundary?.getAttribute('data-crab-design')).toBe('crab');
        await view.updateProps({ design: "crab" });
        expect(boundary?.getAttribute('data-crab-design')).toBe('crab');
    });
    it("names the dialog from its title and preserves an explicit accessible name", async () => {
        const view = await renderComponent(Drawer, { title: "项目详情", open: true, children: "Content" });
        // Wake's DOM role matcher does not infer native dialog names; verify
        // the actual labelling relationship (browser coverage checks its AX name).
        const dialog = view.container.querySelector('dialog')!;
        const titleId = dialog.getAttribute('aria-labelledby');
        expect(dialog.hasAttribute('open')).toBe(true);
        expect(view.container.querySelector(`[id="${titleId}"]`)?.textContent).toBe('项目详情');
        await view.updateProps({ open: true, title: "项目详情", "aria-label": "编辑项目", children: "Content" });
        expect(dialog.getAttribute('aria-label')).toBe('编辑项目');
        expect(dialog.hasAttribute('aria-labelledby')).toBe(false);
    });
    it("keeps background scroll locked through exit and releases it on unmount", async () => {
        cssExitTestState.deferExit = true;
        const view = await renderComponent(Drawer, { open: true, children: "Content" });
        expect(document.body.style.overflow).toBe("hidden");
        await view.updateProps({ open: false, children: "Content" });
        expect(document.body.style.overflow).toBe("hidden");
        expect(closeSpy).not.toHaveBeenCalled();
        expect(cssExitTestState.finishExit).toBeDefined();
        await finishAnimation(cssExitTestState.finishExit);
        expect(document.body.style.overflow).toBe("");
        expect(closeSpy).toHaveBeenCalled();
        await view.updateProps({ open: true, children: "Content" });
        await view.unmount();
        expect(document.body.style.overflow).toBe("");
    });
    it("renders title and content when open", async () => {
        await render(<Drawer open onOpenChange={() => { }} title="详情">
            <p>Hello world</p>
        </Drawer>);
        expect(screen.getByText("详情")).toBeTruthy();
        expect(screen.getByText("Hello world")).toBeTruthy();
    });
    it("keeps content through exit and ignores a stale exit after reopening", async () => {
        cssExitTestState.deferExit = true;
        const view = await renderComponent(Drawer, { open: true, children: "Content" });
        const panel = screen.getByRole("document");
        const close = screen.getByRole("button", { name: "关闭" });
        close.focus();
        await view.updateProps({ open: false, children: "Content" });
        close.blur();
        const finishExit = cssExitTestState.finishExit;
        expect(panel.getAttribute("data-state")).toBe("closed");
        expect(screen.getByText("Content")).toBeTruthy();
        await view.updateProps({ open: true, children: "Content" });
        expect(screen.getByRole("document")).toBe(panel);
        expect(document.activeElement).toBe(close);
        await finishAnimation(finishExit);
        expect(panel.getAttribute("data-state")).toBe("open");
        expect(closeSpy).not.toHaveBeenCalled();
        expect(document.body.style.overflow).toBe("hidden");
        await view.unmount();
    });
    it("resets content only after exiting and mounts it on the next open", async () => {
        cssExitTestState.deferExit = true;
        const view = await renderComponent(Drawer, { open: true, children: "Content" });
        const previousContent = screen.getByText("Content");
        await view.updateProps({ open: false, children: "Content" });
        expect(screen.getByText("Content")).toBe(previousContent);
        await finishAnimation(cssExitTestState.finishExit);
        expect(screen.queryByText("Content")).toBeNull();
        await view.updateProps({ open: true, children: "Content" });
        expect(screen.getByText("Content")).not.toBe(previousContent);
        await view.unmount();
    });
    it("retains content across closing and reopening when reset is disabled", async () => {
        const view = await renderComponent(Drawer, { open: true, shouldResetContent: false, children: "Content" });
        const content = screen.getByText("Content");
        await view.updateProps({ open: false, shouldResetContent: false, children: "Content" });
        expect(screen.getByText("Content")).toBe(content);
        await view.updateProps({ open: true, shouldResetContent: false, children: "Content" });
        expect(screen.getByText("Content")).toBe(content);
        await view.unmount();
    });
    it("calls showModal when open becomes true", async () => {
        const view = await renderComponent(Drawer, { open: false, children: "content" });
        expect(showModalSpy).not.toHaveBeenCalled();
        await view.updateProps({ open: true, children: "content" });
        expect(showModalSpy).toHaveBeenCalledTimes(1);
    });
    it("calls close after exit animation when open becomes false", async () => {
        const view = await renderComponent(Drawer, { open: true, children: "content" });
        await view.updateProps({ open: false, children: "content" });
        expect(closeSpy).toHaveBeenCalled();
    });
    it("invokes onOpenChange(false) when close button is clicked", async () => {
        const handleOpenChange = mock.fn();
        await render(<Drawer open onOpenChange={handleOpenChange} title="Header">
            <p>content</p>
        </Drawer>);
        await fireEvent.click(screen.getByRole("button", { name: "关闭" }));
        await Promise.resolve();
        expect(handleOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("supports synthesized activation and preserves a rejected close", async () => {
        const handleOpenChange = mock.fn();
        const handleClose = mock.fn(() => false);
        const view = await renderComponent(Drawer, { open: true, onClose: handleClose, onOpenChange: handleOpenChange, title: "Header", children: "Content" });
        const closeButton = screen.getByRole("button", { name: "关闭" });
        closeButton.focus();
        // The DOM runner cannot perform native Enter/Space activation; their
        // synthesized click has detail=0, as do assistive-technology clicks.
        await fireEvent.click(closeButton, { detail: 0 });
        expect(handleClose).toHaveBeenCalledTimes(1);
        expect(handleOpenChange).not.toHaveBeenCalled();
        await view.updateProps({ open: true, onOpenChange: handleOpenChange, title: "Header", children: "Content" });
        await fireEvent.click(closeButton, { detail: 0 });
        expect(handleOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("ignores a pending close from an earlier opening and accepts the new request", async () => {
        const first = Promise.withResolvers<boolean>();
        const second = Promise.withResolvers<boolean>();
        const onOpenChange = mock.fn();
        const props = { open: true, title: "Edit", onOpenChange, onClose: () => first.promise };
        const view = await renderComponent(Drawer, props);
        await fireEvent.click(screen.getByTestId("drawer-overlay"));
        await view.updateProps({ ...props, open: false });
        await view.updateProps({ ...props, onClose: () => second.promise });
        await fireEvent.click(screen.getByTestId("drawer-overlay"));
        first.resolve(true);
        await Promise.resolve();
        expect(onOpenChange).not.toHaveBeenCalled();
        second.resolve(true);
        await Promise.resolve();
        expect(onOpenChange).toHaveBeenCalledTimes(1);
    });
    it("shares a pending request across close sources and allows another after a veto", async () => {
        const first = Promise.withResolvers<boolean>();
        const onClose = mock.fn(() => first.promise);
        const onOpenChange = mock.fn();
        await render(<Drawer open title="Edit" onClose={onClose} onOpenChange={onOpenChange} />);
        await fireEvent.click(screen.getByTestId("drawer-overlay"));
        await fireEvent.click(screen.getByRole("button", { name: "关闭" }));
        expect(onClose).toHaveBeenCalledTimes(1);
        first.resolve(false);
        await Promise.resolve();
        await fireEvent.click(screen.getByRole("button", { name: "关闭" }));
        expect(onClose).toHaveBeenCalledTimes(2);
        expect(onOpenChange).not.toHaveBeenCalled();
    });
    it("closes when overlay is clicked and maskClosable is true", async () => {
        const handleOpenChange = mock.fn();
        await render(<Drawer open onOpenChange={handleOpenChange}>
            <p>content</p>
        </Drawer>);
        await fireEvent.click(screen.getByTestId("drawer-overlay"));
        await Promise.resolve();
        expect(handleOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("does not close when maskClosable is false", async () => {
        const handleOpenChange = mock.fn();
        await render(<Drawer open maskClosable={false} onOpenChange={handleOpenChange}>
            <p>content</p>
        </Drawer>);
        await fireEvent.click(screen.getByTestId("drawer-overlay"));
        await Promise.resolve();
        expect(handleOpenChange).not.toHaveBeenCalled();
    });
    it("does not render close button when closable is false", async () => {
        await render(<Drawer open closable={false} onOpenChange={() => { }} title="x">
            <p>content</p>
        </Drawer>);
        expect(screen.queryByRole("button", { name: "关闭" })).toBeNull();
    });
    it("renders footer slot when provided", async () => {
        await render(<Drawer open onOpenChange={() => { }} footer={<span>footer</span>}>
            <p>content</p>
        </Drawer>);
        expect(screen.getByText("footer")).toBeTruthy();
    });
    it("applies placement data attribute", async () => {
        await render(<Drawer open onOpenChange={() => { }} placement="left">
            <p>content</p>
        </Drawer>);
        const panel = screen.getByRole("document");
        expect(panel.getAttribute("data-placement")).toBe("left");
    });
    it("blocks close when onClose resolves false", async () => {
        const handleOpenChange = mock.fn();
        const handleClose = mock.fn(() => false);
        await render(<Drawer open onClose={handleClose} onOpenChange={handleOpenChange}>
            <p>content</p>
        </Drawer>);
        await fireEvent.click(screen.getByTestId("drawer-overlay"));
        await Promise.resolve();
        expect(handleClose).toHaveBeenCalled();
        expect(handleOpenChange).not.toHaveBeenCalled();
    });
});

describe('Drawer default state and localization', () => {
    it('supports a self-owned initial open state with typed close metadata', async () => {
        const onOpenChange = mock.fn();
        const view = await renderComponent(Drawer, { defaultOpen: true, title: "Initial", onOpenChange, children: "Content" });
        await view.updateProps({ defaultOpen: false, title: "Initial", onOpenChange, children: "Content" });
        expect(onOpenChange).not.toHaveBeenCalled();
        await fireEvent.click(screen.getByRole('button', { name: '关闭' }));
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: 'close-button' }));
        expect(closeSpy).toHaveBeenCalled();
    });
    it('inherits English close label and document direction', async () => {
        const view = await render(<ConfigProvider locale="en-US" direction="rtl"><Drawer open title="Localized" /></ConfigProvider>);
        expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
        expect(view.container.querySelector('dialog')?.getAttribute('dir')).toBe('rtl');
    });
});
describe('native style boundary', () => {
    it('re-establishes custom brand and density on the native root and removes a reset brand', async () => {
        const view = await renderComponent((props: { brand: string | null }) =>
            <ConfigProvider designSystem="crab" brandColor={bind(() => props.brand)} density="compact" nonce="brand-drawer"><Drawer open title="Branded" /></ConfigProvider>,
        { brand: "#6750a4" });
        const modal = view.container.querySelector('dialog');
        const scope = modal?.getAttribute('data-crab-brand');
        const sheet = modal?.querySelector('style[data-crab-brand-style]');
        expect(scope).toBeTruthy();
        expect(sheet?.getAttribute('data-crab-brand-style')).toBe(scope);
        expect(sheet?.getAttribute('nonce')).toBe('brand-drawer');
        expect(sheet?.textContent).toContain(`[data-crab-brand="${scope}"][data-theme="light"][data-crab-design="crab"]`);
        expect(modal?.getAttribute('data-crab-density')).toBe('compact');
        await view.updateProps({ brand: null });
        expect(modal?.getAttribute('data-crab-brand')).toBeNull();
        expect(modal?.querySelector('style[data-crab-brand-style]')).toBeNull();
    });
});

describe('native modal ownership', () => {
    it('restores the opener and ignores a pending action on unmount', async () => {
        const trigger = document.createElement('button');
        document.body.append(trigger);
        trigger.focus();
        try {
            let finish!: (allow: boolean) => void;
            const onOpenChange = mock.fn();
            const request = () => new Promise<boolean>(resolve => { finish = resolve; });
            const view = await render(<Drawer open title="Pending" onClose={request} onOpenChange={onOpenChange} />);
            const action = screen.getByRole('button', { name: '关闭' });
            action.focus();
            action.click();
            expect(document.activeElement).toBe(action);
            expect(document.body.style.overflow).toBe('hidden');
            await view.unmount();
            expect(document.activeElement).toBe(trigger);
            expect(document.body.style.overflow).toBe('');
            finish(true);
            await Promise.resolve();
            flushSync();
            expect(onOpenChange).not.toHaveBeenCalled();
        } finally {
            trigger.remove();
        }
    });
});

it('keeps the nested drawer opener mounted for focus restoration', async () => {
    await render(<NestedDemo />);
    const root = screen.getByRole('button', { name: '打开第 1 层' });
    root.focus();
    await fireEvent.click(root);
    const trigger = screen.getByRole('button', { name: '打开第 2 层' });
    trigger.focus();
    await fireEvent.click(trigger);
    expect(trigger.isConnected).toBe(true);
    const closers = screen.getAllByRole('button', { name: '关闭当前层' });
    const close = closers[closers.length - 1];
    const child = close.closest('dialog');
    close.focus();
    cssExitTestState.deferExit = true;
    await fireEvent.click(close);
    flushSync();
    expect(child?.isConnected).toBe(true);
    expect(cssExitTestState.finishExit).toBeDefined();
    await finishAnimation(cssExitTestState.finishExit);
    expect(child?.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
});
