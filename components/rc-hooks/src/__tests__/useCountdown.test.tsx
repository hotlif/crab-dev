import { afterEach, beforeEach, clock, describe, expect, it, mock } from "@crab-dev/wake/test";
import { flushSync, useCell } from "@crab-dev/aot-dom";
import { renderHook } from "@crab-dev/wake/test/dom";
import { useCountdown } from "../useCountdown.js";

beforeEach(async () => { await clock.fake(); });
afterEach(async () => { await clock.restore(); });
const advance = (time: number) => clock.advanceBy(time);

describe("useCountdown", () => {
    it("publishes zero before notifying completion even when paused stays false", async () => {
        const seen: number[] = [];
        const view = await renderHook(() => {
            const remaining = useCountdown(100, false, () => seen.push(remaining()));
            return remaining;
        });
        expect(view.result.current()).toBe(100);
        await advance(100);
        expect(seen).toEqual([0]);
        expect(view.result.current()).toBe(0);
    });

    it("keeps the next countdown when the completion callback immediately restarts it", async () => {
        const completions: number[] = [];
        await renderHook(() => {
            const [key, setKey] = useCell(1);
            useCountdown(100, false, () => {
                completions.push(key());
                if (key() === 1) flushSync(() => setKey(2));
            }, key);
        });
        await advance(100);
        expect(completions).toEqual([1]);
        await advance(99);
        expect(completions).toEqual([1]);
        await advance(1);
        expect(completions).toEqual([1, 2]);
    });

    it("finishes once per deadline even when pause toggles after expiry", async () => {
        const finish = mock.fn();
        const view = await renderHook(props => useCountdown(100, () => props.paused, finish, () => props.key), {
            initialProps: { paused: false, key: 1 },
        });
        await advance(100);
        expect(finish).toHaveBeenCalledTimes(1);
        await view.rerender({ paused: true, key: 1 });
        await view.rerender({ paused: false, key: 1 });
        await advance(100);
        expect(finish).toHaveBeenCalledTimes(1);
        await view.rerender({ paused: false, key: 2 });
        await advance(99);
        expect(finish).toHaveBeenCalledTimes(1);
        await advance(1);
        expect(finish).toHaveBeenCalledTimes(2);
    });

    it("pauses, resumes the remaining time and reads the latest callback", async () => {
        const first = mock.fn();
        const latest = mock.fn();
        const view = await renderHook(props => useCountdown(1000, () => props.paused, () => props.callback()), {
            initialProps: { paused: false, callback: first },
        });
        await advance(400);
        await view.rerender({ paused: true, callback: latest });
        expect(view.result.current()).toBe(600);
        await advance(2000);
        expect(first).not.toHaveBeenCalled();
        expect(latest).not.toHaveBeenCalled();
        await view.rerender({ paused: false, callback: latest });
        await advance(599);
        expect(latest).not.toHaveBeenCalled();
        await advance(1);
        expect(latest).toHaveBeenCalledTimes(1);
        await view.unmount();
    });

    it("resets a changed duration, supports persistent notices and clears on unmount", async () => {
        const finish = mock.fn();
        const view = await renderHook(props => useCountdown(() => props.duration, false, finish), { initialProps: { duration: 1000 } });
        await advance(400);
        await view.rerender({ duration: 2000 });
        await advance(1999);
        expect(finish).not.toHaveBeenCalled();
        await view.rerender({ duration: 0 });
        await advance(5000);
        expect(finish).not.toHaveBeenCalled();
        await view.rerender({ duration: 100 });
        await view.unmount();
        await advance(1000);
        expect(finish).not.toHaveBeenCalled();
    });
});
