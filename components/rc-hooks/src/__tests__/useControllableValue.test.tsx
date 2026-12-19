import { flushSync } from "@crab-dev/aot-dom";
import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { renderHook } from "@crab-dev/wake/test/dom";
import { useControllableValue } from "../useControllableValue.js";
import { useControllableOpen } from "../useControllableOpen.js";
describe("useControllableValue", () => {
    it("同步读取更新后的函数值，初始化和写入都不会调用函数", async () => {
        const initial = mock.fn(() => 1);
        const next = mock.fn(() => 2);
        const { result } = await renderHook(() => useControllableValue<() => number>({ defaultValue: initial }));
        const pair = result.current;
        expect(pair[0]).toBe(initial);
        flushSync(() => {
            pair[1](next);
            expect(pair[0]).toBe(next);
        });
        expect(initial).not.toHaveBeenCalled();
        expect(next).not.toHaveBeenCalled();
    });
    it("非受控：以 defaultValue 初始化，setValue 更新内部值并触发 onValueChange", async () => {
        const onValueChange = mock.fn();
        const { result } = await renderHook(() => useControllableValue<number>({ defaultValue: 1, onValueChange }));
        expect(result.current[0]).toBe(1);
        flushSync(() => result.current[1](2));
        expect(result.current[0]).toBe(2);
        expect(onValueChange).toHaveBeenCalledWith(2);
    });
    it("受控：值跟随 props.value，setValue 不改内部值但仍触发 onValueChange", async () => {
        const onValueChange = mock.fn();
        const { result, rerender } = await renderHook((props: {
            value: number;
        }) => useControllableValue<number>({ get value() { return props.value }, onValueChange }), { initialProps: { value: 10 } });
        expect(result.current[0]).toBe(10);
        flushSync(() => result.current[1](20));
        // 受控模式内部状态不动，仍等于 props.value
        expect(result.current[0]).toBe(10);
        expect(onValueChange).toHaveBeenCalledWith(20);
        // 外部更新 value 后才反映
        await rerender({ value: 30 });
        expect(result.current[0]).toBe(30);
    });
    it("受控 → 非受控切换后由内部状态接管", async () => {
        const { result, rerender } = await renderHook((props: {
            value: number | undefined;
        }) => useControllableValue<number>({ get value() { return props.value }, defaultValue: 0 }), { initialProps: { value: 5 as number | undefined } });
        expect(result.current[0]).toBe(5);
        await rerender({ value: undefined });
        flushSync(() => result.current[1](9));
        expect(result.current[0]).toBe(9);
    });
    it("将额外参数原样透传给 onValueChange", async () => {
        const onValueChange = mock.fn();
        const { result } = await renderHook(() => useControllableValue<string, [
            string
        ]>({
            defaultValue: "a",
            onValueChange,
        }));
        flushSync(() => result.current[1]("b", "extra"));
        expect(onValueChange).toHaveBeenCalledWith("b", "extra");
    });
    it("setValue 引用在多次渲染间保持稳定", async () => {
        const { result, rerender } = await renderHook((props: {
            value: number;
        }) => useControllableValue<number>(props), { initialProps: { value: 1 } });
        const first = result.current[1];
        await rerender({ value: 2 });
        expect(result.current[1]).toBe(first);
    });
});
describe("useControllableOpen", () => {
    it("retains the last local open state when an owner rejects a close request", async () => {
        type Details = { reason: "trigger" | "escape" };
        const local = mock.fn();
        const owner = mock.fn();
        const view = await renderHook(props => useControllableOpen<Details>({
            get open() { return props.open; },
            get onOpenChange() { return props.notify; },
        }), { initialProps: { open: undefined as boolean | undefined, notify: local } });
        const request = view.result.current[1];
        flushSync(() => request(true, { reason: "trigger" }));
        expect(view.result.current[0]).toBe(true);
        expect(local).toHaveBeenCalledTimes(1);
        await view.rerender({ open: true, notify: owner });
        flushSync(() => request(false, { reason: "escape" }));
        expect(owner).toHaveBeenCalledWith(false, { reason: "escape" });
        expect(view.result.current[0]).toBe(true);
        await view.rerender({ open: undefined, notify: local });
        expect(view.result.current[0]).toBe(true);
        expect(owner).toHaveBeenCalledTimes(1);
        expect(local).toHaveBeenCalledTimes(1);
    });

    it("默认关闭，可切换并触发 onOpenChange", async () => {
        const onOpenChange = mock.fn();
        const { result } = await renderHook(() => useControllableOpen({ onOpenChange }));
        expect(result.current[0]).toBe(false);
        flushSync(() => result.current[1](true, { reason: "trigger" }));
        expect(result.current[0]).toBe(true);
        expect(onOpenChange).toHaveBeenCalledWith(true, { reason: "trigger" });
    });
    it("受控 open 跟随外部，切换只触发回调", async () => {
        const onOpenChange = mock.fn();
        const { result, rerender } = await renderHook((props: {
            open: boolean;
        }) => useControllableOpen({ get open() { return props.open }, onOpenChange }), { initialProps: { open: false } });
        flushSync(() => result.current[1](true, { reason: "trigger" }));
        expect(result.current[0]).toBe(false);
        expect(onOpenChange).toHaveBeenCalledWith(true, { reason: "trigger" });
        await rerender({ open: true });
        expect(result.current[0]).toBe(true);
    });
    it('passes typed change details without notifying on external updates', async () => {
        const onOpenChange = mock.fn();
        const { result, rerender } = await renderHook((props: { open: boolean }) => useControllableOpen<{ reason: 'escape' }>({ get open() { return props.open }, onOpenChange }), { initialProps: { open: true } });
        flushSync(() => result.current[1](false, { reason: 'escape' }));
        expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'escape' });
        await rerender({ open: false });
        expect(onOpenChange).toHaveBeenCalledTimes(1);
    });
});

describe('semantic state initialization', () => {
    it('reads defaults once and never notifies for initialization or parent updates', async () => {
        const onValueChange = mock.fn();
        const { result, rerender } = await renderHook((props: { value?: string; initial: string }) => useControllableValue<string, [{ reason: 'input' }]>({ get value() { return props.value }, defaultValue: props.initial, onValueChange }), { initialProps: { value: undefined as string | undefined, initial: 'first' } });
        expect(result.current[0]).toBe('first');
        await rerender({ value: undefined, initial: 'later' });
        expect(result.current[0]).toBe('first');
        await rerender({ value: 'parent', initial: 'later' });
        expect(result.current[0]).toBe('parent');
        expect(onValueChange).not.toHaveBeenCalled();
        flushSync(() => result.current[1]('requested', { reason: 'input' }));
        expect(result.current[0]).toBe('parent');
        expect(onValueChange).toHaveBeenCalledWith('requested', { reason: 'input' });
    });
    it('preserves read-only controlled snapshots without requiring a callback', async () => {
        const { result } = await renderHook(() => useControllableOpen<{ reason: 'escape' }>({ open: true }));
        flushSync(() => result.current[1](false, { reason: 'escape' }));
        expect(result.current[0]).toBe(true);
    });
});
