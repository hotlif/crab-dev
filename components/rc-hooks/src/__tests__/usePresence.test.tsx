import { flushSync } from "@crab-dev/aot-dom";
import { bind } from '@crab-dev/aot-dom';
import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { renderComponent } from "@crab-dev/wake/test/dom";
import { usePresence } from "../usePresence.js";

function Subject(props: { open: boolean; complete: () => void }) {
    const presence = usePresence<HTMLDivElement>(() => props.open, () => props.complete());
    return bind(() => presence.present ? <div ref={presence.ref} data-state={bind(() => presence.state)}>Content</div> : null, () => [presence.present]);
}

describe("usePresence", () => {
    it("waits for all own CSS animations and ignores a stale exit after reopening", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const element = view.container.firstElementChild!;
        const first = Promise.withResolvers<void>();
        const second = Promise.withResolvers<void>();
        let finished = false;
        Object.defineProperty(element, "getAnimations", {
            value: () => finished ? [] : [{ playState: "running", finished: first.promise }, { playState: "running", finished: second.promise }],
        });
        await view.updateProps({ open: false, complete });
        expect(element.getAttribute("data-state")).toBe("closed");
        first.resolve();
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).not.toHaveBeenCalled();
        await view.updateProps({ open: true, complete });
        second.resolve();
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).not.toHaveBeenCalled();
        expect(view.container.firstElementChild).toBe(element);
        finished = true;
        await view.updateProps({ open: false, complete });
        expect(complete).toHaveBeenCalledTimes(1);
        expect(view.container.firstElementChild).toBeNull();
    });

    it("keeps content until the final transition finishes", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const opacity = Promise.withResolvers<void>();
        const translate = Promise.withResolvers<void>();
        Object.defineProperty(view.container.firstElementChild, "getAnimations", {
            value: () => [{ finished: opacity.promise }, { finished: translate.promise }],
        });
        await view.updateProps({ open: false, complete });
        opacity.resolve();
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).not.toHaveBeenCalled();
        translate.resolve();
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).toHaveBeenCalledTimes(1);
        expect(view.container.firstElementChild).toBeNull();
    });

    it("settles cancelled CSS transitions and supports no-animation exits", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const exit = Promise.withResolvers<void>();
        Object.defineProperty(view.container.firstElementChild, "getAnimations", {
            value: () => [{ playState: "running", finished: exit.promise }],
        });
        await view.updateProps({ open: false, complete });
        exit.reject(new Error("CSS transition cancelled"));
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).toHaveBeenCalledTimes(1);
        await view.updateProps({ open: true, complete });
        await view.updateProps({ open: false, complete });
        expect(complete).toHaveBeenCalledTimes(2);
    });

    it("does not complete after its owner unmounts", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const exit = Promise.withResolvers<void>();
        Object.defineProperty(view.container.firstElementChild, "getAnimations", {
            value: () => [{ playState: "running", finished: exit.promise }],
        });
        await view.updateProps({ open: false, complete });
        await view.unmount();
        exit.resolve();
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).not.toHaveBeenCalled();
    });

    it("finishes an exit when the node stops animating before its finished promise settles", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const element = view.container.firstElementChild!;
        const exit = Promise.withResolvers<void>();
        Object.defineProperty(element, "getAnimations", {
            value: () => element.hasAttribute("style") ? [] : [{ playState: "running", finished: exit.promise }],
        });
        await view.updateProps({ open: false, complete });
        expect(complete).not.toHaveBeenCalled();
        element.setAttribute("style", "transition: none");
        await Promise.resolve();
        flushSync();
        expect(view.container.firstElementChild).toBeNull();
        exit.resolve();
        await Promise.resolve();
        await Promise.resolve();
        expect(complete).toHaveBeenCalledTimes(1);
    });

    it("waits for replacement transitions after an exiting theme changes", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const element = view.container.firstElementChild!;
        const original = Promise.withResolvers<void>();
        const replacement = Promise.withResolvers<void>();
        let finished = original.promise;
        Object.defineProperty(element, "getAnimations", {
            value: () => [{ playState: "running", finished }],
        });
        await view.updateProps({ open: false, complete });
        finished = replacement.promise;
        original.reject(new Error("Theme replaced transition"));
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).not.toHaveBeenCalled();
        expect(view.container.firstElementChild).toBe(element);
        replacement.resolve();
        await Promise.resolve();
        await Promise.resolve();
        flushSync();
        expect(complete).toHaveBeenCalledTimes(1);
        expect(view.container.firstElementChild).toBeNull();
    });

    it("ignores finished, idle and infinite animations without waiting for children", async () => {
        const complete = mock.fn();
        const view = await renderComponent(Subject, { open: true, complete });
        const getAnimations = mock.fn(() => [
            { playState: "finished" },
            { playState: "idle" },
            { playState: "running", effect: { getTiming: () => ({ iterations: Infinity }) } },
        ]);
        Object.defineProperty(view.container.firstElementChild, "getAnimations", { value: getAnimations });
        await view.updateProps({ open: false, complete });
        expect(complete).toHaveBeenCalledTimes(1);
        expect(getAnimations).toHaveBeenCalledWith();
        expect(view.container.firstElementChild).toBeNull();
    });
});
