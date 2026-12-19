import { flushSync, mount, useCell } from '@crab-dev/aot-dom';
import { jsx } from '@crab-dev/aot-dom/jsx-runtime';
import { expect, it } from '@crab-dev/wake/test';
import { CanvasPaletteContext } from '../../context/palette-context.js';
import { DEFAULT_CANVAS_PALETTE } from '../../palette.js';
import Minimap from '../../shapes/minimap.js';

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

it('Minimap 保持逻辑尺寸，原位更新定位、主题像素和显示分辨率', async () => {
    const host = document.createElement('div');
    host.style.cssText = 'position:relative;width:500px;height:350px';
    document.body.append(host);
    const original = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
    let ratio = 2;
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => ratio });
    let move: () => void;
    let changeTheme: () => void;
    function Scene() {
        const [moved, setMoved] = useCell(false);
        const [changed, setChanged] = useCell(false);
        move = () => setMoved(true);
        changeTheme = () => setChanged(true);
        return jsx(CanvasPaletteContext.Provider, {
            get value() {
                return {
                    revision: changed() ? 1 : 0,
                    palette: {
                        ...DEFAULT_CANVAS_PALETTE,
                        minimapBackground: changed() ? '#00ff00' : '#ff0000',
                        minimapBorder: changed() ? '#0000ff' : '#000000',
                        minimapShadow: changed() ? 'none' : '0 2px 4px black',
                    },
                };
            },
            children: jsx(Minimap, {
                get position() { return moved() ? 'top-left' as const : undefined; },
                get padding() { return moved() ? 7 : undefined; },
                get width() { return moved() ? 156 : undefined; },
                get height() { return moved() ? 100 : undefined; },
            }),
        });
    }
    let dispose: (() => void) | undefined;
    try {
        dispose = mount(host, jsx(Scene, {}));
        const canvas = host.querySelector('canvas')!;
        const ctx = canvas.getContext('2d')!;
        const pixel = () => [...ctx.getImageData(canvas.width - 2, canvas.height - 2, 1, 1).data];
        const bounds = host.getBoundingClientRect();
        await nextFrame();
        expect([canvas.width, canvas.height]).toEqual([360, 240]);
        const initial = getComputedStyle(canvas);
        expect([initial.width, initial.height, initial.borderRadius]).toEqual(['180px', '120px', '6px']);
        expect(bounds.right - canvas.getBoundingClientRect().right).toBe(12);
        expect(bounds.bottom - canvas.getBoundingClientRect().bottom).toBe(12);
        expect(pixel()).toEqual([255, 0, 0, 255]);

        move!();
        flushSync();
        await nextFrame();
        expect(host.querySelector('canvas')).toBe(canvas);
        expect(canvas.getBoundingClientRect().left - bounds.left).toBe(7);
        expect(canvas.getBoundingClientRect().top - bounds.top).toBe(7);
        expect([canvas.style.right, canvas.style.bottom]).toEqual(['', '']);
        expect([canvas.width, canvas.height]).toEqual([312, 200]);
        expect(pixel()).toEqual([255, 0, 0, 255]);

        // A marker survives idle frames, then the theme invalidation repaints it.
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        await nextFrame();
        await nextFrame();
        expect(pixel()).toEqual([0, 0, 0, 0]);

        changeTheme!();
        flushSync();
        await nextFrame();
        expect(host.querySelector('canvas')).toBe(canvas);
        expect(getComputedStyle(canvas).borderColor).toBe('rgb(0, 0, 255)');
        expect(getComputedStyle(canvas).boxShadow).toBe('none');
        expect(pixel()).toEqual([0, 255, 0, 255]);

        ratio = 1.5;
        window.dispatchEvent(new Event('resize'));
        flushSync();
        await nextFrame();
        expect([canvas.width, canvas.height]).toEqual([234, 150]);
        expect([canvas.style.width, canvas.style.height]).toEqual(['156px', '100px']);
        expect(ctx.getTransform().a).toBe(1.5);
        expect(pixel()).toEqual([0, 255, 0, 255]);
    } finally {
        dispose?.();
        if (original) Object.defineProperty(window, 'devicePixelRatio', original);
        else Reflect.deleteProperty(window, 'devicePixelRatio');
        host.remove();
    }
});

it('Minimap 仅跟踪发起拖动的指针，失去捕获后结束拖动', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const dispose = mount(host, jsx(Minimap, {}));
    try {
        const canvas = host.querySelector('canvas')!;
        const captured = new Set<number>();
        // 合成指针不具备原生捕获资格，仅替身浏览器捕获操作。
        canvas.setPointerCapture = id => { captured.add(id); };
        canvas.hasPointerCapture = id => captured.has(id);
        canvas.releasePointerCapture = id => { captured.delete(id); };
        const point = (type: string, pointerId: number) => {
            canvas.dispatchEvent(new PointerEvent(type, { bubbles: true, button: 0, pointerId, clientX: 20, clientY: 40 }));
        };
        point('pointerdown', 1);
        point('pointerdown', 2);
        point('pointerup', 2);
        expect([...captured]).toEqual([1]);
        expect(canvas.style.cursor).toBe('grabbing');
        captured.delete(1);
        point('lostpointercapture', 1);
        expect(canvas.style.cursor).not.toBe('grabbing');
        point('pointerdown', 3);
        point('pointercancel', 3);
        expect(captured.size).toBe(0);
        expect(canvas.style.cursor).not.toBe('grabbing');
    } finally {
        dispose();
        host.remove();
    }
});
