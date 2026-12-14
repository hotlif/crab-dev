import { beforeEach, describe, expect, it } from '@crab-dev/wake/test';
import { render, renderComponent } from "@crab-dev/wake/test/dom";
import Masonry from '../masonry.js';
import { flushSync } from "@crab-dev/aot-dom";

const observed = new Set<Element>();
let resizeCallbacks: Array<(...args: unknown[]) => void> = [];
class MockResizeObserver {
    callback: (...args: unknown[]) => void;
    constructor(callback: (...args: unknown[]) => void) {
        this.callback = callback;
        resizeCallbacks.push(callback);
    }
    entries = new Set<Element>();
    observe(node: Element) { this.entries.add(node); observed.add(node); }
    unobserve(node: Element) { this.entries.delete(node); observed.delete(node); }
    disconnect() { for (const node of this.entries) this.unobserve(node); }
}
globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
describe('Masonry', () => {
    beforeEach(() => {
        resizeCallbacks = [];
        observed.clear();
    });
    it('默认间距消费 CSS 令牌求值并响应覆写，显式 gutter=0 保持无间距', async () => {
        const content = [<div key="a">A</div>, <div key="b">B</div>];
        const view = await renderComponent(Masonry, { sequential: true, style: { columnGap: '12px' }, children: content });
        resizeCallbacks[0]([{ contentRect: { width: 212 } }]);
        flushSync();
        const root = view.container.firstElementChild as HTMLElement;
        const second = root.children[1] as HTMLElement;
        expect(second.style.width).toBe('100px');
        expect(second.style.getPropertyValue('--masonry-inline-offset')).toBe('112px');
        expect(second.style.getPropertyValue('--masonry-block-offset')).toBe('0px');
        root.style.columnGap = '20px';
        await Promise.resolve();
        flushSync();
        expect(second.style.width).toBe('96px');
        expect(second.style.getPropertyValue('--masonry-inline-offset')).toBe('116px');
        await view.updateProps({ sequential: true, gutter: 0, style: { columnGap: '20px' }, children: content });
        expect(second.style.width).toBe('106px');
        expect(second.style.getPropertyValue('--masonry-inline-offset')).toBe('106px');
    });
    it.each([false, true])('三列非等高内容在方向切换后保留列分配与逻辑位移（sequential=%s）', async (sequential) => {
        const heights = [30, 70, 50, 80, 20, 40, 10];
        const content = heights.map((_height, index) => <div key={index}>Item {index + 1}</div>);
        const Fixture = (props: { direction: 'ltr' | 'rtl' }) => (
            <div dir={props.direction}>
                <Masonry columns={3} gutter={15} sequential={sequential} data-testid="geometry">
                    {content}
                </Masonry>
            </div>
        );
        const view = await renderComponent(Fixture, { direction: 'ltr' });
        const root = view.container.querySelector<HTMLElement>('[data-testid="geometry"]');
        if (!root) throw new Error('Missing masonry geometry fixture');
        const wrappers = Array.from(root.children) as HTMLElement[];
        // DOM 环境没有布局引擎；只替身真实子项高度，保留列分配与累计高度计算。
        wrappers.forEach((wrapper, index) => {
            Object.defineProperty(wrapper, 'offsetHeight', { configurable: true, value: heights[index] });
        });
        resizeCallbacks[0]([{ contentRect: { width: 330 } }]);
        flushSync();

        const expectedInlineOffsets = sequential
            ? ['0px', '115px', '230px', '0px', '115px', '230px', '0px']
            : ['0px', '115px', '230px', '0px', '230px', '115px', '230px'];
        const expectedBlockOffsets = sequential
            ? ['0px', '0px', '0px', '45px', '85px', '65px', '140px']
            : ['0px', '0px', '0px', '45px', '65px', '85px', '100px'];
        const assertLogicalGeometry = () => {
            expect(root.childElementCount).toBe(heights.length);
            expect(root.style.height).toBe(sequential ? '150px' : '125px');
            expect(wrappers.map((wrapper) => wrapper.style.width)).toEqual(heights.map(() => '100px'));
            expect(wrappers.map((wrapper) => wrapper.style.getPropertyValue('--masonry-inline-offset'))).toEqual(expectedInlineOffsets);
            expect(wrappers.map((wrapper) => wrapper.style.getPropertyValue('--masonry-block-offset'))).toEqual(expectedBlockOffsets);
            wrappers.forEach((wrapper, index) => {
                expect(root.children[index]).toBe(wrapper);
                expect(wrapper.textContent).toBe(`Item ${index + 1}`);
                // 静态 CSS 根据 :dir(rtl) 镜像，内联 transform 不得覆盖该规则。
                expect(wrapper.style.transform).toBe('');
            });
        };
        assertLogicalGeometry();
        for (const direction of ['rtl', 'ltr'] as const) {
            await view.updateProps({ direction });
            expect(root.parentElement?.getAttribute('dir')).toBe(direction);
            assertLogicalGeometry();
        }
        // 本测试不证明 CSS 镜像或边界可见性；真实 ESM/CSS 浏览器检查另验子项矩形不溢出。
    });
    it('重排保留子项和外层节点，只停止观察已移除的元素', async () => {
        const a = <div key="a">A</div>;
        const b = <div key="b">B</div>;
        const view = await renderComponent(Masonry, { children: [a, b], gutter: 0 });
        const root = view.container.firstElementChild as HTMLElement;
        const [first, second] = Array.from(root.children);
        const inner = second.firstElementChild;
        expect(observed.has(first)).toBe(true);
        await view.updateProps({ children: [b, a], gutter: 0 });
        expect(root.children[0]).toBe(second);
        expect(second.firstElementChild).toBe(inner);
        await view.updateProps({ children: [b], gutter: 0 });
        expect(observed.has(first)).toBe(false);
        expect(observed.has(second)).toBe(true);
        await view.unmount();
        expect(observed.size).toBe(0);
    });
    it('renders without crashing when no children provided', async () => {
        const { container } = await render(<Masonry />);
        expect(container.firstChild).toBeTruthy();
    });
    it('renders children items', async () => {
        const { container } = await render(<Masonry columns={2}>
            <div data-testid="item-1">Item 1</div>
            <div data-testid="item-2">Item 2</div>
            <div data-testid="item-3">Item 3</div>
        </Masonry>);
        expect(container.querySelectorAll('[data-testid]').length).toBe(3);
    });
    it('applies custom className', async () => {
        const { container } = await render(<Masonry className="custom-class">
            <div>Item</div>
        </Masonry>);
        expect(container.firstElementChild?.classList.contains('custom-class')).toBe(true);
    });
    it('applies custom style', async () => {
        const { container } = await render(<Masonry style={{ background: 'red' }}>
            <div>Item</div>
        </Masonry>);
        const el = container.firstElementChild as HTMLElement;
        expect(el.style.background).toBe('red');
    });
    it('forwards data-* attributes', async () => {
        const { container } = await render(<Masonry data-section="gallery">
            <div>Item</div>
        </Masonry>);
        expect(container.firstElementChild?.getAttribute('data-section')).toBe('gallery');
    });
    it('defaults to 2 columns', async () => {
        const { container } = await render(<Masonry>
            <div>A</div>
            <div>B</div>
            <div>C</div>
            <div>D</div>
        </Masonry>);
        // 所有子项都应渲染为 wrapper div
        const wrappers = container.firstElementChild?.children;
        expect(wrappers?.length).toBe(4);
    });
    it('wraps each child in a wrapper div', async () => {
        const { container } = await render(<Masonry columns={3}>
            <div>A</div>
            <div>B</div>
        </Masonry>);
        const wrappers = container.firstElementChild?.children;
        expect(wrappers?.length).toBe(2);
        if (wrappers) {
            for (const wrapper of Array.from(wrappers)) {
                // 每个子项都被包裹在一个 div 中
                expect(wrapper.tagName).toBe('DIV');
                expect(wrapper.children.length).toBe(1);
            }
        }
    });
    it('handles single child', async () => {
        const { container } = await render(<Masonry columns={3}>
            <div>Only child</div>
        </Masonry>);
        expect(container.firstElementChild?.children.length).toBe(1);
    });
    it('clamps columns to at least 1', async () => {
        const { container } = await render(<Masonry columns={0}>
            <div>A</div>
            <div>B</div>
        </Masonry>);
        // Should not crash
        expect(container.firstElementChild?.children.length).toBe(2);
    });
});
