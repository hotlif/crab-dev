import { beforeAll, beforeEach, describe, expect, it, mock } from "@crab-dev/wake/test";
import { render, renderComponent } from "@crab-dev/wake/test/dom";
import { bind, flushSync, useEffect } from "@crab-dev/aot-dom";
import useConfirm from "../hooks/useConfirm.js";
import ConfigProvider from '@crab-dev/rc-config-provider';
const cssExitTestState: { deferExit: boolean; finishExit?: () => void } = { deferExit: false };
import type { DialogProps } from "../dialog.js";
import Dialog from "../dialog.js";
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
type ControlledDialogProps = Omit<DialogProps, "open" | "defaultOpen"> & { open: boolean };
type PartialDialogProps = Partial<ControlledDialogProps>;
interface RenderDialogResult {
    container: HTMLDivElement;
    rerender: (nextProps?: PartialDialogProps) => Promise<void>;
    unmount: () => Promise<void>;
    getDialog: () => HTMLDialogElement;
}
const flush = async () => {
    await Promise.resolve();
    flushSync();
};
const findButton = (container: HTMLElement, text: string): HTMLButtonElement => {
    const buttons = Array.from(container.querySelectorAll("button"));
    const target = buttons.find((button) => button.textContent?.includes(text));
    if (!target) {
        throw new Error(`button not found: ${text}`);
    }
    return target;
};
const renderDialog = async (props: PartialDialogProps = {}): Promise<RenderDialogResult> => {
    let currentProps: ControlledDialogProps = {
        open: false,
        onOpenChange: mock.fn(),
        title: "Dialog Title",
        children: <div>Dialog Content</div>,
        ...props,
    };
    const renderResult = await renderComponent(Dialog, currentProps);
    return {
        container: renderResult.container as HTMLDivElement,
        rerender: async (nextProps = {}) => {
            currentProps = {
                ...currentProps,
                ...nextProps,
            };
            await renderResult.updateProps(currentProps);
            flushSync();
        },
        unmount: async () => {
            await renderResult.unmount();
        },
        getDialog: () => renderResult.container.querySelector("dialog") as HTMLDialogElement,
    };
};
beforeEach(() => {
    cssExitTestState.deferExit = false;
    cssExitTestState.finishExit = undefined;
    if (!HTMLDialogElement.prototype.showModal) {
        HTMLDialogElement.prototype.showModal = () => { };
    }
    if (!HTMLDialogElement.prototype.close) {
        HTMLDialogElement.prototype.close = () => { };
    }
    mock.spyOn(HTMLDialogElement.prototype, "showModal").implement(function (this: HTMLDialogElement) { this.open = true; });
    mock.spyOn(HTMLDialogElement.prototype, "close").implement(function (this: HTMLDialogElement) { this.open = false; });
});
describe("Dialog", () => {
    it('keeps the configured design on its top-layer element', async () => {
        const content = <Dialog open onOpenChange={() => {}} title="Scoped dialog">Content</Dialog>;
        const view = await renderComponent((props: { design: 'crab' }) =>
            <ConfigProvider designSystem={bind(() => props.design)}>{content}</ConfigProvider>, { design: "crab" });
        const boundary = view.container.querySelector('dialog');
        expect(boundary?.getAttribute('data-crab-design')).toBe('crab');
        await view.updateProps({ design: "crab" });
        expect(boundary?.getAttribute('data-crab-design')).toBe('crab');
    });
    it("supports composed header and actions without leaking default controls", async () => {
        const { container, getDialog, rerender } = await renderDialog({ open: true, header: null, footer: null, 'aria-label': '选择时间' });
        expect(container.querySelector('button')).toBeNull();
        expect(getDialog().getAttribute('aria-labelledby')).toBeNull();
        expect(getDialog().getAttribute('aria-label')).toBe('选择时间');
        expect(container.textContent).toContain('Dialog Content');
        await rerender({ header: <h2>Custom heading</h2>, footer: <button type="button">Custom action</button> });
        expect(container.textContent).toContain('Custom heading');
        expect(container.querySelectorAll('button').length).toBe(1);
    });
    it("renders title, content and default i18n texts", async () => {
        const { container } = await renderDialog({ open: true });
        expect(container.textContent).toContain("Dialog Title");
        expect(container.textContent).toContain("Dialog Content");
        expect(container.textContent).toContain("取消");
        expect(container.textContent).toContain("确定");
    });
    it("renders custom i18n texts", async () => {
        const { container } = await renderDialog({
            open: true,
            i18n: {
                cancelText: "Cancel",
                confirmText: "Confirm",
            },
        });
        expect(container.textContent).toContain("Cancel");
        expect(container.textContent).toContain("Confirm");
        expect(container.querySelector('svg[data-icon="close"]')?.closest('button')?.getAttribute('aria-label')).toBe('关闭');
    });
    it("keeps default texts when i18n is partially provided", async () => {
        const { container } = await renderDialog({
            open: true,
            i18n: {
                confirmText: "OK",
            },
        });
        expect(container.textContent).toContain("OK");
        expect(container.textContent).toContain("取消");
    });
    it("labels the dialog and exposes a named keyboard close action", async () => {
        const { container, getDialog } = await renderDialog({ open: true });
        const dialog = getDialog();
        const labelledBy = dialog.getAttribute("aria-labelledby");
        expect(labelledBy).toBeTruthy();
        const titleElement = container.querySelector(`[id="${labelledBy}"]`);
        expect(titleElement?.textContent).toBe("Dialog Title");
        const closeIcon = container.querySelector('svg[data-icon="close"]') as SVGElement;
        const closeTrigger = closeIcon.closest("button") as HTMLButtonElement;
        expect(closeTrigger.getAttribute("aria-label")).toBe("关闭");
        expect(closeTrigger.tabIndex).toBe(0);
        expect(closeTrigger.closest('[aria-hidden="true"]')).toBe(null);
    });
    it("exposes the dialog element through the ref prop", async () => {
        const refCallback = mock.fn();
        const { getDialog, unmount } = await renderDialog({
            open: true,
            ref: refCallback,
        } as PartialDialogProps);
        expect(refCallback).toHaveBeenCalledWith(getDialog());
        await unmount();
        expect(refCallback).toHaveBeenLastCalledWith(null);
    });
    it("calls showModal when open=true and close via onExitComplete when open=false", async () => {
        const { rerender } = await renderDialog({ open: true });
        expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
        await rerender({ open: false });
        expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
    });
    it("locks body scroll while open and restores it after close", async () => {
        const { rerender } = await renderDialog({ open: true });
        expect(document.body.style.overflow).toBe("hidden");
        await rerender({ open: false });
        expect(document.body.style.overflow).toBe("");
    });
    it("keeps scroll locked until the exit finishes and restores it on unmount", async () => {
        cssExitTestState.deferExit = true;
        const { rerender, unmount } = await renderDialog({ open: true });
        await rerender({ open: false });
        expect(document.body.style.overflow).toBe("hidden");
        expect(HTMLDialogElement.prototype.close).not.toHaveBeenCalled();
        expect(cssExitTestState.finishExit).toBeDefined();
        await finishAnimation(cssExitTestState.finishExit);
        expect(document.body.style.overflow).toBe("");
        expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
        await rerender({ open: true });
        expect(document.body.style.overflow).toBe("hidden");
        await unmount();
        expect(document.body.style.overflow).toBe("");
    });
    it("clicking close icon without onCancel closes dialog", async () => {
        const onOpenChange = mock.fn();
        const { container } = await renderDialog({ open: true, onOpenChange });
        const closeIcon = container.querySelector('svg[data-icon="close"]') as SVGElement;
        const closeTrigger = closeIcon.closest("button") as HTMLButtonElement;
        flushSync(() => {
            closeTrigger.click();
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("clicking cancel button handles onCancel true/false branches", async () => {
        const onOpenChange = mock.fn();
        const onCancel = mock.fn<() => Promise<boolean>>()
            .resolveOnce(false)
            .resolveOnce(true);
        const { container } = await renderDialog({ open: true, onOpenChange, onCancel });
        flushSync(() => {
            findButton(container, "取消").click();
        });
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
        flushSync(() => {
            findButton(container, "取消").click();
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("clicking confirm button handles onConfirm true/false branches", async () => {
        const onOpenChange = mock.fn();
        const onConfirm = mock.fn<() => Promise<boolean>>()
            .resolveOnce(false)
            .resolveOnce(true);
        const { container } = await renderDialog({ open: true, onOpenChange, onConfirm });
        flushSync(() => {
            findButton(container, "确定").click();
        });
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
        flushSync(() => {
            findButton(container, "确定").click();
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("clicking confirm button does nothing when onConfirm is missing", async () => {
        const onOpenChange = mock.fn();
        const { container } = await renderDialog({
            open: true,
            onOpenChange,
            onConfirm: undefined,
        });
        flushSync(() => {
            findButton(container, "确定").click();
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("retains confirm focus and ignores re-entry while onConfirm is pending", async () => {
        let resolveConfirm: (value: boolean) => void = () => { };
        const onOpenChange = mock.fn();
        const onConfirm = mock.fn<() => Promise<boolean>>().implement(() => new Promise<boolean>((resolve) => {
            resolveConfirm = resolve;
        }));
        const { container, getDialog } = await renderDialog({ open: true, onOpenChange, onConfirm });
        flushSync(() => {
            findButton(container, "确定").focus();
            findButton(container, "确定").click();
        });
        await flush();
        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(findButton(container, "确定").disabled).toBe(false);
        expect(findButton(container, "确定").getAttribute("aria-disabled")).toBe("true");
        expect(document.activeElement).toBe(findButton(container, "确定"));
        flushSync(() => { findButton(container, "确定").click(); });
        expect(findButton(container, "取消").disabled).toBe(true);
        // pending 期间 ESC（原生 cancel）也应被忽略
        flushSync(() => {
            getDialog().dispatchEvent(new Event("cancel", { bubbles: false, cancelable: true }));
        });
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
        flushSync(() => {
            resolveConfirm(true);
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
        expect(onConfirm).toHaveBeenCalledTimes(1);
    });
    it("isolates pending actions when a controlled dialog is closed and reopened", async () => {
        const first = Promise.withResolvers<boolean>();
        const second = Promise.withResolvers<boolean>();
        const onOpenChange = mock.fn();
        const view = await renderDialog({ open: true, onOpenChange, onConfirm: () => first.promise });
        flushSync(() => findButton(view.container, "确定").click());
        await view.rerender({ open: false });
        await view.rerender({ open: true, onConfirm: () => second.promise });
        flushSync(() => findButton(view.container, "确定").click());
        first.resolve(true);
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(view.getDialog().getAttribute("aria-busy")).toBe("true");
        second.resolve(true);
        await flush();
        expect(onOpenChange).toHaveBeenCalledTimes(1);
    });
    it("retains the initiating cancel action while an async cancellation is pending", async () => {
        let resolveCancel: (value: boolean) => void = () => { };
        const onCancel = mock.fn<() => Promise<boolean>>().implement(() => new Promise(resolve => {
            resolveCancel = resolve;
        }));
        const onOpenChange = mock.fn();
        const { container, getDialog } = await renderDialog({ open: true, onCancel, onOpenChange });
        const cancelButton = findButton(container, "取消");
        flushSync(() => {
            cancelButton.focus();
            cancelButton.click();
            // A second event before the next DOM update must not start a second request.
            cancelButton.click();
        });
        await flush();
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(cancelButton);
        expect(cancelButton.disabled).toBe(false);
        expect(cancelButton.getAttribute("aria-busy")).toBe("true");
        expect(findButton(container, "确定").disabled).toBe(true);
        flushSync(() => resolveCancel(false));
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(cancelButton.getAttribute("aria-busy")).toBe("false");
        expect(document.activeElement).toBe(cancelButton);
        flushSync(() => {
            findButton(container, "确定").focus();
            getDialog().dispatchEvent(new Event("cancel", { cancelable: true }));
        });
        await flush();
        expect(document.activeElement).toBe(cancelButton);
        expect(cancelButton.getAttribute("aria-busy")).toBe("true");
        flushSync(() => resolveCancel(false));
        await flush();
    });
    it("pressing ESC (native cancel) is intercepted and routed through onOpenChange", async () => {
        const onOpenChange = mock.fn();
        const { getDialog } = await renderDialog({ open: true, onOpenChange });
        const dialog = getDialog();
        const cancelEvent = new Event("cancel", { bubbles: false, cancelable: true });
        flushSync(() => {
            dialog.dispatchEvent(cancelEvent);
        });
        await flush();
        // 原生关闭被拦截，改走受控关闭；否则 open 会与 DOM 失步、无法再次打开
        expect(cancelEvent.defaultPrevented).toBe(true);
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("pressing ESC respects onCancel returning false", async () => {
        const onOpenChange = mock.fn();
        const onCancel = mock.fn<() => Promise<boolean>>().resolve(false);
        const { getDialog } = await renderDialog({ open: true, onOpenChange, onCancel });
        flushSync(() => {
            getDialog().dispatchEvent(new Event("cancel", { bubbles: false, cancelable: true }));
        });
        await flush();
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onOpenChange).not.toHaveBeenCalled();
    });
    it("syncs controlled state when the dialog is force-closed (native close)", async () => {
        const onOpenChange = mock.fn();
        const { getDialog } = await renderDialog({ open: true, onOpenChange });
        // Chrome 连续第二次 ESC 会强制关闭且不可 preventDefault，只会触发 close 事件
        flushSync(() => {
            getDialog().close();
            getDialog().dispatchEvent(new Event("close", { bubbles: false }));
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    it("ignores the previous native close event delivered after reopening", async () => {
        const onOpenChange = mock.fn();
        const view = await renderDialog({ open: true, onOpenChange });
        await view.rerender({ open: false });
        expect(view.getDialog().open).toBe(false);
        await view.rerender({ open: true });
        expect(view.getDialog().open).toBe(true);
        view.getDialog().dispatchEvent(new Event("close"));
        await flush();
        expect(onOpenChange).not.toHaveBeenCalled();
    });
    it("clicking overlay does NOT close by default (maskClosable=false)", async () => {
        const onClick = mock.fn();
        const onOpenChange = mock.fn();
        const onCancel = mock.fn<() => Promise<boolean>>().resolve(true);
        const { getDialog } = await renderDialog({ open: true, onClick, onOpenChange, onCancel });
        const overlay = getDialog().firstElementChild as HTMLElement;
        flushSync(() => {
            overlay.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        });
        await flush();
        expect(onCancel).not.toHaveBeenCalled();
        expect(onOpenChange).not.toHaveBeenCalled();
        // 遮罩点击也不应冒泡触发透传给 <dialog> 的 onClick
        expect(onClick).not.toHaveBeenCalled();
    });
    it("clicking overlay triggers cancel when maskClosable is true", async () => {
        const onClick = mock.fn();
        const onOpenChange = mock.fn();
        const { getDialog } = await renderDialog({
            open: true,
            onClick,
            onOpenChange,
            maskClosable: true,
        });
        const overlay = getDialog().firstElementChild as HTMLElement;
        flushSync(() => {
            overlay.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        });
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
        expect(onClick).not.toHaveBeenCalled();
    });
    it("clicking dialog content fires pass-through onClick without closing", async () => {
        const onClick = mock.fn();
        const onOpenChange = mock.fn();
        const { getDialog } = await renderDialog({ open: true, onClick, onOpenChange });
        const content = getDialog().children[1] as HTMLElement;
        flushSync(() => {
            content.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        });
        await flush();
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onOpenChange).not.toHaveBeenCalled();
    });
    it("resets content when shouldResetContent is true and keeps content when false", async () => {
        const mountCounter = {
            value: 0,
        };
        const Child = () => {
            useEffect(() => {
                mountCounter.value += 1;
            }, []);
            return <div>Counter Child</div>;
        };
        const withReset = await renderDialog({
            shouldResetContent: true,
            open: true,
            children: <Child />,
        });
        expect(mountCounter.value).toBe(1);
        await withReset.rerender({ open: false });
        await withReset.rerender({ open: true });
        expect(mountCounter.value).toBe(2);
        await withReset.unmount();
        const withoutReset = await renderDialog({
            shouldResetContent: false,
            open: true,
            children: <Child />,
        });
        expect(mountCounter.value).toBe(3);
        await withoutReset.rerender({ open: false });
        await withoutReset.rerender({ open: true });
        expect(mountCounter.value).toBe(3);
        await withoutReset.unmount();
    });
});

describe('shared modal lifecycle', () => {
    it('notifies typed user requests in uncontrolled mode and reads defaultOpen once', async () => {
        const onOpenChange = mock.fn();
        const view = await renderComponent(Dialog, { defaultOpen: true, title: "Uncontrolled", onOpenChange, children: "Content" });
        await view.updateProps({ defaultOpen: false, title: "Uncontrolled", onOpenChange, children: "Content" });
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(document.body.style.overflow).toBe('hidden');
        findButton(view.container, '确定').click();
        await flush();
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: 'confirm' }));
        expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
    });
    it('balances scroll ownership across repeated mounts and disposal', async () => {
        const previous = document.body.style.overflow;
        for (let cycle = 0; cycle < 2; cycle++) {
            const view = await render(<Dialog open title="Modal" />);
            expect(document.body.style.overflow).toBe("hidden");
            await view.unmount();
            expect(document.body.style.overflow).toBe(previous);
        }
    });
    it('closes only the top modal and keeps locks during an out-of-order parent exit', async () => {
        const outer = mock.fn(); const inner = mock.fn();
        const view = await renderComponent((props: { outerOpen: boolean }) =>
            <><Dialog open={props.outerOpen} onOpenChange={outer} title="Outer" /><Dialog open onOpenChange={inner} title="Inner" /></>, { outerOpen: true });
        view.container.querySelectorAll('dialog')[1]?.dispatchEvent(new Event('cancel', { cancelable: true }));
        await flush();
        expect(inner).toHaveBeenCalledWith(false, expect.objectContaining({ reason: 'escape', event: expect.any(Event) }));
        expect(outer).not.toHaveBeenCalled();
        await view.updateProps({ outerOpen: false });
        expect(document.body.style.overflow).toBe('hidden');
        await view.unmount();
        expect(document.body.style.overflow).toBe('');
    });
    it('inherits English actions, direction and nonce without explicit local labels', async () => {
        const view = await render(<ConfigProvider locale="en-US" direction="rtl" nonce="modal-nonce"><Dialog open title="Localized modal" /></ConfigProvider>);
        const modal = view.container.querySelector('dialog');
        expect(modal?.getAttribute('dir')).toBe('rtl');
        expect(modal?.getAttribute('nonce')).toBe('modal-nonce');
        expect(findButton(view.container, 'Cancel')).toBeTruthy();
        expect(findButton(view.container, 'Confirm')).toBeTruthy();
    });
});

describe('nested native events', () => {
    it('re-establishes custom brand and density on a native dialog and clears an explicit brand reset', async () => {
        const view = await renderComponent((props: { brand: string | null }) =>
            <ConfigProvider designSystem="crab" brandColor={bind(() => props.brand)} density="compact" nonce="brand-modal"><Dialog open title="Branded" /></ConfigProvider>,
        { brand: "#6750a4" });
        const modal = view.container.querySelector('dialog');
        const scope = modal?.getAttribute('data-crab-brand');
        const sheet = modal?.querySelector('style[data-crab-brand-style]');
        expect(scope).toBeTruthy();
        expect(sheet?.getAttribute('data-crab-brand-style')).toBe(scope);
        expect(sheet?.getAttribute('nonce')).toBe('brand-modal');
        expect(sheet?.textContent).toContain(`[data-crab-brand="${scope}"][data-theme="light"][data-crab-design="crab"]`);
        expect(modal?.getAttribute('data-crab-density')).toBe('compact');
        await view.updateProps({ brand: null });
        expect(modal?.getAttribute('data-crab-brand')).toBeNull();
        expect(modal?.querySelector('style[data-crab-brand-style]')).toBeNull();
    });
    it('does not treat a nested dialog close event as closing its parent', async () => {
        const onOpenChange = mock.fn();
        const view = await render(<Dialog open onOpenChange={onOpenChange} title="Parent"><dialog data-testid="nested-native" /></Dialog>);
        const child = view.container.querySelector('[data-testid="nested-native"]');
        flushSync(() => { child?.dispatchEvent(new Event('close', { bubbles: true })); });
        expect(onOpenChange).not.toHaveBeenCalled();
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
            const view = await render(<Dialog open title="Pending" onConfirm={request} onOpenChange={onOpenChange} />);
            const action = findButton(view.container, '确定');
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

describe('useConfirm ownership', () => {
    it('settles an interrupted request and cancels the current request on unmount', async () => {
        let confirm!: ReturnType<typeof useConfirm>[1];
        function Host() {
            const [content, request] = useConfirm();
            confirm = request;
            return content;
        }
        const view = await render(<Host />);
        let resolveFirst!: (allow: boolean) => void;
        const first = flushSync(() => confirm({ title: 'First', content: 'Old',
            onConfirm: () => new Promise<boolean>(resolve => { resolveFirst = resolve; }),
        }));
        expect(view.container.textContent).toContain('Old');
        flushSync(() => findButton(view.container, '确定').click());
        const second = flushSync(() => confirm({ title: 'Second', content: 'Current' }));
        expect(await first).toBe(false);
        resolveFirst(true);
        await flush();
        await flush();
        expect(view.container.textContent).toContain('Current');
        expect(view.container.textContent).not.toContain('Old');
        await view.unmount();
        expect(await second).toBe(false);
        expect(document.body.style.overflow).toBe('');
    });
});
