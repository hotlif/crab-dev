import { afterEach, beforeEach, describe, expect, it, mock, clock } from "@crab-dev/wake/test";
import { renderHook } from "@crab-dev/wake/test/dom";
import { useTimeout } from "../useTimeout.js";
import { useInterval } from "../useInterval.js";
describe("useTimeout", () => {
    beforeEach(async () => {
        await clock.fake();
    });
    afterEach(async () => {
        await clock.restore();
    });
    it("delay 后触发一次回调", async () => {
        const cb = mock.fn();
        await renderHook(() => useTimeout(cb, 100));
        expect(cb).not.toHaveBeenCalled();
        await clock.advanceBy(100);
        expect(cb).toHaveBeenCalledTimes(1);
    });
    it("delay 为 null 时不计时", async () => {
        const cb = mock.fn();
        await renderHook(() => useTimeout(cb, null));
        await clock.advanceBy(1000);
        expect(cb).not.toHaveBeenCalled();
    });
    it("延迟可暂停，更换当前回调不重启定时器", async () => {
        const first = mock.fn();
        const last = mock.fn();
        const view = await renderHook((props: { delay: number | null; fire: () => void }) =>
            useTimeout(() => props.fire(), () => props.delay), { initialProps: { delay: null as number | null, fire: first } });
        await clock.advanceBy(500);
        await view.rerender({ delay: 100, fire: first });
        await clock.advanceBy(60);
        await view.rerender({ delay: 100, fire: last });
        await clock.advanceBy(40);
        expect(first).not.toHaveBeenCalled();
        expect(last).toHaveBeenCalledTimes(1);
    });
    it("卸载后清理，不再触发", async () => {
        const cb = mock.fn();
        const { unmount } = await renderHook(() => useTimeout(cb, 100));
        await unmount();
        await clock.advanceBy(100);
        expect(cb).not.toHaveBeenCalled();
    });
});
describe("useInterval", () => {
    beforeEach(async () => {
        await clock.fake();
    });
    afterEach(async () => {
        await clock.restore();
    });
    it("按 delay 周期性触发", async () => {
        const cb = mock.fn();
        await renderHook(() => useInterval(cb, 100));
        await clock.advanceBy(300);
        expect(cb).toHaveBeenCalledTimes(3);
    });
    it("keeps the cadence across callback changes, pauses, resumes and clears on unmount", async () => {
        const first = mock.fn();
        const latest = mock.fn();
        const view = await renderHook(props => useInterval(() => props.fire(), () => props.delay), {
            initialProps: { delay: 100 as number | null, fire: first },
        });
        await clock.advanceBy(60);
        await view.rerender({ delay: 100, fire: latest });
        await clock.advanceBy(40);
        expect(first).not.toHaveBeenCalled();
        expect(latest).toHaveBeenCalledTimes(1);
        await view.rerender({ delay: null, fire: latest });
        await clock.advanceBy(500);
        expect(latest).toHaveBeenCalledTimes(1);
        await view.rerender({ delay: 50, fire: latest });
        await clock.advanceBy(100);
        expect(latest).toHaveBeenCalledTimes(3);
        await view.unmount();
        await clock.advanceBy(500);
        expect(latest).toHaveBeenCalledTimes(3);
    });
    it("delay 为 null 时不计时", async () => {
        const cb = mock.fn();
        await renderHook(() => useInterval(cb, null));
        await clock.advanceBy(1000);
        expect(cb).not.toHaveBeenCalled();
    });
});
