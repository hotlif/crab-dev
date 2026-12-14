import { useCell, useLayoutEffect, useRef } from '@crab-dev/aot-dom';

export interface FrameData { images: ImageBitmap[] }
export interface PreparedFrame<T extends FrameData> {
    id: number; slot: number; key: string; owner: object; data: T; attached: boolean; dispose: () => void;
}
export interface FrameBuffer<T extends FrameData> {
    front: PreparedFrame<T> | undefined; back: PreparedFrame<T> | undefined; slots: (PreparedFrame<T> | undefined)[];
    ready: boolean; failed: boolean;
    present: (frame: PreparedFrame<T>) => void; reject: (frame: PreparedFrame<T>, error: unknown) => void; retry: () => void;
}

/** CPU 解码与可见画面分离；只有 Canvas 报告绘制完成才能提升待显示帧。
 * 两个槽位的 Canvas 持续挂载，按文档和版本选择帧。取消过期请求，旧帧在交接后才释放。 */
export function useFrameBuffer<T extends FrameData>(readOwner: () => object, inputKey: () => string, load: (signal: AbortSignal) => Promise<T>, onError: (error: unknown) => void): FrameBuffer<T> {
    const [frames, setFrames] = useCell<{ front?: PreparedFrame<T>; slots: (PreparedFrame<T> | undefined)[] }>({ slots: [undefined, undefined] });
    const [attempt, setAttempt] = useCell(0);
    const [failed, setFailed] = useCell(false);
    // 可变实例状态：请求编号仅在 effect 中分配，用于保持两张 Canvas 的挂载身份。
    const sequence = useRef(0);
    const frontSlot = useRef<number | undefined>(undefined);
    const readKey = () => inputKey() + "/" + attempt();
    useLayoutEffect(() => {
        const owner = readOwner(), key = readKey();
        const abort = new AbortController();
        let resource: PreparedFrame<T> | undefined;
        setFailed(false);
        void load(abort.signal).then(data => {
            let closed = false;
            resource = { id: ++sequence.current, slot: frontSlot.current === 0 ? 1 : 0, owner, key, data, attached: false, dispose: () => {
                if (!closed) { closed = true; data.images.forEach(image => image.close()); }
            } };
            if (abort.signal.aborted) resource.dispose();
            else setFrames(previous => ({ front: previous.front, slots: previous.slots.map((value, slot) => slot === resource!.slot ? resource : value) }));
        }).catch(error => { if (!abort.signal.aborted) { setFailed(true); onError(error); } });
        return () => { abort.abort(); if (resource && !resource.attached) resource.dispose(); };
    }, () => [readOwner(), readKey()]);
    const back = () => {
        const state = frames();
        return state.slots.find(frame => frame && frame !== state.front && frame.owner === readOwner() && frame.key === readKey());
    };
    function present(frame: PreparedFrame<T>) {
        if (frame !== back()) return;
        frontSlot.current = frame.slot;
        setFrames({ front: frame, slots: [0, 1].map(slot => slot === frame.slot ? frame : undefined) });
    }
    function reject(frame: PreparedFrame<T>, error: unknown) {
        if (frame !== back()) return;
        setFrames(previous => ({ front: previous.front, slots: previous.slots.map(value => value === frame ? undefined : value) })); setFailed(true); onError(error);
    }
    return {
        get front() { return frames().front; },
        get back() { return back(); },
        get slots() { return frames().slots; },
        get ready() {
            const front = frames().front;
            return front?.owner === readOwner() && front.key === readKey();
        },
        get failed() { return failed(); },
        present, reject, retry: () => setAttempt(value => value + 1),
    };
}

/** 旧场景从缓冲画布移除后才关闭位图；Canvas 持续复用并释放旧 GPU 纹理。 */
export function useFrameLease<T extends FrameData>(read: () => PreparedFrame<T> | undefined): void {
    useLayoutEffect(() => {
        const frame = read();
        if (!frame) return;
        frame.attached = true;
        return () => {
            frame.attached = false;
            // 同一提交中可重新接管该帧。等待所有旧图元和纹理移除，再释放位图。
            queueMicrotask(() => { if (!frame.attached) frame.dispose(); });
        };
    }, () => [read()]);
}
