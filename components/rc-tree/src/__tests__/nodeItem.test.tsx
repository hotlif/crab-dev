import { beforeAll, describe, expect, it, mock } from "@crab-dev/wake/test";
import { render, fireEvent, screen } from "@crab-dev/wake/test/dom";
import ConfigProvider from '@crab-dev/rc-config-provider';

import type { Node, OverState } from "../type.js";
import { flushSync } from "@crab-dev/aot-dom";
import { renderComponent } from "@crab-dev/wake/test/dom";
let NodeType: (typeof import("../type.js"))["NodeType"];
let OverStateEnum: (typeof import("../type.js"))["OverStateEnum"];
let LoadStateType: (typeof import("../type.js"))["LoadStateType"];
let NodeEditStateType: (typeof import("../type.js"))["NodeEditStateType"];
let NodeItem: (typeof import("../nodeItem.js"))["default"];
beforeAll(async () => {
    const typeModule = await mock.import<typeof import("../type.js")>("../type.js");
    const nodeItemModule = await mock.import<typeof import("../nodeItem.js")>("../nodeItem.js");
    NodeType = typeModule.NodeType;
    OverStateEnum = typeModule.OverStateEnum;
    LoadStateType = typeModule.LoadStateType;
    NodeEditStateType = typeModule.NodeEditStateType;
    NodeItem = nodeItemModule.default;
});
const createNode = (id: string | number, overrides: Partial<Node> = {}): Node => ({
    id,
    type: NodeType.FOLDER,
    title: `Node ${id}`,
    parent: null,
    loadState: LoadStateType.UNLOADED,
    ...overrides,
});
describe("NodeItem", () => {
    for (const key of ['Enter', 'Escape'] as const) {
        for (const composition of [{ isComposing: true }, { keyCode: 229 }]) {
            it(`keeps ${key} inside IME composition (${JSON.stringify(composition)}) before one explicit edit action`, async () => {
                const node = createNode('ime-title', { title: '文档', editState: NodeEditStateType.UPDATE });
                const edited = mock.fn();
                const ancestorKey = mock.fn();
                await render(<div onKeyDown={ancestorKey}>
                    <NodeItem node={node} overState={null} expanded={false} loading={false} onEditEnd={edited} />
                </div>);
                const input = screen.getByRole('textbox', { name: '文档' }) as HTMLInputElement;
                const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
                if (!setValue) throw new Error('Native input value setter unavailable');
                setValue.call(input, '新的文档');
                await fireEvent.input(input);
                await fireEvent(input, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...composition }));
                expect(edited).not.toHaveBeenCalled();
                expect(ancestorKey).not.toHaveBeenCalled();
                expect(document.activeElement).toBe(input);
                expect(input.value).toBe('新的文档');
                expect(screen.getByRole('textbox', { name: '文档' })).toBe(input);
                await fireEvent.keyDown(input, { key });
                expect(edited).toHaveBeenCalledTimes(1);
                expect(edited).toHaveBeenCalledWith(node, key === 'Enter' ? '新的文档' : '', key === 'Escape');
                await fireEvent(input, new FocusEvent('focusout', { bubbles: true }));
                expect(edited).toHaveBeenCalledTimes(1);
            });
        }
    }
    it('names the default editor from its title and preserves the field across locale changes and cancellation', async () => {
        const node = createNode('edit-title', { title: '文档', editState: NodeEditStateType.UPDATE });
        const onEditEnd = mock.fn();
        const Field = ({ locale, item }: { locale: 'zh-CN' | 'en-US'; item: Node }) => <ConfigProvider locale={locale}>
            <NodeItem node={item} overState={null} expanded={false} loading={false} onEditEnd={onEditEnd} />
        </ConfigProvider>;
        const view = await renderComponent(Field, { locale: 'zh-CN', item: node });
        const editor = screen.getByRole('textbox', { name: '文档' }) as HTMLInputElement;
        expect(editor.value).toBe('文档');
        expect(document.activeElement).toBe(editor);
        const labelId = editor.getAttribute('aria-labelledby')!;

        await view.updateProps({ locale: 'en-US', item: node });
        expect(screen.getByRole('textbox', { name: '文档' })).toBe(editor);
        expect(editor.value).toBe('文档');
        expect(onEditEnd).not.toHaveBeenCalled();

        await fireEvent.keyDown(editor, { key: 'Escape' });
        expect(onEditEnd).toHaveBeenCalledTimes(1);
        expect(onEditEnd).toHaveBeenCalledWith(node, '', true);
        await view.updateProps({ locale: 'en-US', item: { ...node, editState: undefined } });
        expect(screen.queryByRole('textbox')).toBeNull();
        expect(document.getElementById(labelId)).toBeNull();
        expect(screen.getByText('文档')).toBeTruthy();
    });
    it('associates the default editor with rich title markup and preserves its decorative exclusion', async () => {
        const node = createNode('rich-edit-title', {
            title: <span><span aria-hidden="true">装饰图标</span><strong>使用指南</strong></span>,
            editState: NodeEditStateType.UPDATE,
        });
        await render(<NodeItem node={node} overState={null} expanded={false} loading={false} />);
        // Wake 0.1.45 computes aria-labelledby from raw textContent and does not
        // exclude aria-hidden descendants. Verify this DOM layer's real linkage;
        // the candidate03 Chrome AX special verifies the actual computed name.
        const editor = screen.getByRole('textbox') as HTMLInputElement;
        const labelId = editor.getAttribute('aria-labelledby');
        expect(typeof labelId).toBe('string');
        expect(labelId?.trim().length).toBeGreaterThan(0);
        const label = document.getElementById(labelId!);
        expect(label?.querySelector('strong')?.textContent).toBe('使用指南');
        expect(label?.querySelector('[aria-hidden="true"]')?.textContent).toBe('装饰图标');
        expect(label?.getAttribute('aria-hidden')).not.toBe('true');
        expect(editor.value).toBe('');
        expect(editor.getAttribute('aria-label')).toBeNull();
    });
    it('leaves a custom editor in charge of its name, focus and cancellation', async () => {
        const node = createNode('custom-edit-title', { title: '业务标题', editState: NodeEditStateType.UPDATE });
        const onEditEnd = mock.fn();
        await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onEditEnd={onEditEnd}
            renderEditInput={({ onCancel }) => <>
                <input aria-label="自定义名称" defaultValue="业务草稿" />
                <button type="button" onClick={onCancel}>取消自定义</button>
            </>} />);
        const editor = screen.getByRole('textbox', { name: '自定义名称' }) as HTMLInputElement;
        expect(editor.getAttribute('aria-labelledby')).toBeNull();
        expect(editor.value).toBe('业务草稿');
        expect(screen.queryByRole('textbox', { name: '业务标题' })).toBeNull();
        expect(document.activeElement).not.toBe(editor);
        await fireEvent.click(screen.getByRole('button', { name: '取消自定义' }));
        expect(onEditEnd).toHaveBeenCalledTimes(1);
        expect(onEditEnd).toHaveBeenCalledWith(node, '', true);
    });
    it("keeps non-draggable nodes selectable and exposes tree state", async () => {
        const node = createNode('accessible');
        const view = await renderComponent(NodeItem, { node, overState: null, expanded: true, loading: false, selectedKeys: [node.id] });
        const item = view.container.querySelector('[role="treeitem"]')!;
        expect(item.getAttribute('aria-disabled')).toBe('false');
        expect(item.getAttribute('aria-selected')).toBe('true');
        expect(item.getAttribute('aria-expanded')).toBe('true');
        expect(item.getAttribute('aria-level')).toBe('1');
        await view.updateProps({ node: { ...node, disabled: true }, overState: null, expanded: false, loading: false });
        expect(item.getAttribute('aria-disabled')).toBe('true');
    });
    it("renders a folder node with title", async () => {
        const node = createNode("1");
        await render(<NodeItem node={node} overState={null} expanded={false} loading={false}/>);
        expect(screen.getByText("Node 1")).toBeTruthy();
    });
    it("keeps the expansion control usable while children load", async () => {
        const node = createNode("1");
        const onExpanded = mock.fn();
        const props = { node, overState: null, expanded: true, loading: true, onExpanded };
        const view = await renderComponent(NodeItem, props);
        const control = view.container.querySelector('[data-expanded]');
        const spinner = view.container.querySelector('[data-loading-indicator]');
        expect(control?.getAttribute('aria-busy')).toBe('true');
        expect(spinner?.querySelector('svg')).toBeTruthy();
        await fireEvent(spinner!, new PointerEvent('pointerup', { bubbles: true }));
        expect(onExpanded).toHaveBeenCalledWith(expect.objectContaining({ node }));
        await view.updateProps({ ...props, loading: false, expanded: false });
        flushSync();
        expect(view.container.querySelector('[data-loading-indicator]')).toBeNull();
        expect(view.container.querySelector('[data-expanded]')).toBe(control);
        expect(control?.getAttribute('data-expanded')).toBe('false');
    });
    it("renders ChevronRight icon for collapsed folder", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false}/>);
            container = result.container;
        })(); flushSync();
        // collapsed folder should show caret right icon
        const svgs = container!.querySelectorAll("svg");
        expect(svgs.length).toBeGreaterThanOrEqual(1);
    });
    it("renders ChevronRight icon for expanded folder", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={true} loading={false}/>);
            container = result.container;
        })(); flushSync();
        const svgs = container!.querySelectorAll("svg");
        expect(svgs.length).toBeGreaterThanOrEqual(1);
    });
    it("renders no icon for FILE type node", async () => {
        const node = createNode("1", { type: NodeType.FILE });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false}/>);
            container = result.container;
        })(); flushSync();
        // FILE nodes should not render any expand/collapse icon SVG
        const svgs = container!.querySelectorAll("svg");
        expect(svgs.length).toBe(0);
    });
    it("calls onExpanded when pointer-up on collapsed folder icon", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        // PointerUp on the icon span (parent of svg)
        const svg = container!.querySelector("svg");
        const iconSpan = svg?.parentElement;
        if (iconSpan) {
            await fireEvent(iconSpan, new PointerEvent("pointerup", { bubbles: true }));
        }
        expect(onExpanded).toHaveBeenCalledWith(expect.objectContaining({ node }));
    });
    it("calls onExpanded when pointer-up on expanded folder icon", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={true} loading={false} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        const svg = container!.querySelector("svg");
        const iconSpan = svg?.parentElement;
        if (iconSpan) {
            await fireEvent(iconSpan, new PointerEvent("pointerup", { bubbles: true }));
        }
        expect(onExpanded).toHaveBeenCalledWith(expect.objectContaining({ node }));
    });
    it("calls onExpanded when pointer-up on row title (expandOnTitleClick=true, FOLDER)", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} expandOnTitleClick={true} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        await fireEvent(rootDiv, new PointerEvent("pointerup", { bubbles: true, button: 0 }));
        expect(onExpanded).toHaveBeenCalledWith(expect.objectContaining({ node }));
    });
    it("does NOT call onExpanded on right-click (button=2)", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const onExpanded = mock.fn();
        const onTitleClick = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} expandOnTitleClick={true} onExpanded={onExpanded} onTitleClick={onTitleClick}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        await (async () => {
            const event = new PointerEvent("pointerup", { bubbles: true, button: 2 });
            await fireEvent(rootDiv, event);
        })(); flushSync();
        expect(onExpanded).not.toHaveBeenCalled();
        expect(onTitleClick).not.toHaveBeenCalled();
    });
    it("does NOT call onExpanded when expandOnTitleClick=false and clicking row", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} expandOnTitleClick={false} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        await fireEvent(rootDiv, new PointerEvent("pointerup", { bubbles: true }));
        expect(onExpanded).not.toHaveBeenCalled();
    });
    it("does NOT call onExpanded when row click on FILE node", async () => {
        const node = createNode("1", { type: NodeType.FILE });
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        await fireEvent(rootDiv, new PointerEvent("pointerup", { bubbles: true }));
        expect(onExpanded).not.toHaveBeenCalled();
    });
    it("disabled node: does NOT call onExpanded or onTitleClick on row click", async () => {
        const node = createNode("1", { type: NodeType.FOLDER, disabled: true });
        const onExpanded = mock.fn();
        const onTitleClick = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onExpanded={onExpanded} onTitleClick={onTitleClick}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        await fireEvent(rootDiv, new PointerEvent("pointerup", { bubbles: true }));
        expect(onExpanded).not.toHaveBeenCalled();
        expect(onTitleClick).not.toHaveBeenCalled();
    });
    it("disabled node: has data-disabled=true attribute", async () => {
        const node = createNode("1", { disabled: true });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        expect(rootDiv.getAttribute("data-disabled")).toBe("true");
    });
    it("leaves delayed expansion to the active drag target", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const overState: OverState = { id: "other", state: OverStateEnum.INSIDE };
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={overState} expanded={false} loading={false} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        const svg = container!.querySelector("svg");
        const iconSpan = svg?.parentElement;
        if (iconSpan) {
            await fireEvent(iconSpan, new MouseEvent("mouseenter"));
        }
        expect(onExpanded).not.toHaveBeenCalled();
    });
    it("does NOT call onExpanded on mouseEnter when overState is null", async () => {
        const node = createNode("1", { type: NodeType.FOLDER });
        const onExpanded = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onExpanded={onExpanded}/>);
            container = result.container;
        })(); flushSync();
        const svg = container!.querySelector("svg");
        const iconSpan = svg?.parentElement;
        if (iconSpan) {
            await fireEvent(iconSpan, new MouseEvent("mouseenter"));
        }
        // Only click should trigger, not mouseEnter without overState
        expect(onExpanded).not.toHaveBeenCalled();
    });
    it("calls onTitleClick on pointer up", async () => {
        const node = createNode("1");
        const onTitleClick = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onTitleClick={onTitleClick}/>);
            container = result.container;
        })(); flushSync();
        // The root div receives onPointerUp
        const rootDiv = container!.firstElementChild as HTMLElement;
        await fireEvent(rootDiv, new PointerEvent("pointerup", { bubbles: true, button: 0 }));
        expect(onTitleClick).toHaveBeenCalled();
    });
    it("calls onTitleContextMenu on context menu", async () => {
        const node = createNode("1");
        const onTitleContextMenu = mock.fn();
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} onTitleContextMenu={onTitleContextMenu}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        await fireEvent(rootDiv, new MouseEvent("contextmenu", { bubbles: true }));
        expect(onTitleContextMenu).toHaveBeenCalled();
    });
    it("sets data-selected attribute when node is in selectedKeys", async () => {
        const node = createNode("1");
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} selectedKeys={["1"]}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        expect(rootDiv.getAttribute("data-selected")).toBe("true");
    });
    it("sets data-selected to false when node not in selectedKeys", async () => {
        const node = createNode("1");
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} selectedKeys={["2"]}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        expect(rootDiv.getAttribute("data-selected")).toBe("false");
    });
    it("applies UPWARD over state style", async () => {
        const node = createNode("1");
        const overState: OverState = { id: "1", state: OverStateEnum.UPWARD };
        await render(<NodeItem node={node} overState={overState} expanded={false} loading={false}/>);
        expect(screen.getByText("Node 1")).toBeTruthy();
    });
    it("applies DOWN over state style", async () => {
        const node = createNode("1");
        const overState: OverState = { id: "1", state: OverStateEnum.DOWN };
        await render(<NodeItem node={node} overState={overState} expanded={false} loading={false}/>);
        expect(screen.getByText("Node 1")).toBeTruthy();
    });
    it("applies INSIDE over state style", async () => {
        const node = createNode("1");
        const overState: OverState = { id: "1", state: OverStateEnum.INSIDE };
        await render(<NodeItem node={node} overState={overState} expanded={false} loading={false}/>);
        expect(screen.getByText("Node 1")).toBeTruthy();
    });
    it("does not apply over state style when overState id does not match node id", async () => {
        const node = createNode("1");
        const overState: OverState = { id: "other", state: OverStateEnum.UPWARD };
        await render(<NodeItem node={node} overState={overState} expanded={false} loading={false}/>);
        expect(screen.getByText("Node 1")).toBeTruthy();
    });
    it("renders indent lines when showLine is true", async () => {
        const parent = createNode("p");
        const child = createNode("c", { parent });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={child} overState={null} expanded={false} loading={false} showLine={true}/>);
            container = result.container;
        })(); flushSync();
        // Should have indent line span(s)
        const spans = container!.querySelectorAll("span");
        // At least 1 indent + the title span
        expect(spans.length).toBeGreaterThanOrEqual(2);
    });
    it("does not render indent lines when showLine is false", async () => {
        const parent = createNode("p");
        const child = createNode("c", { parent });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={child} overState={null} expanded={false} loading={false} showLine={false}/>);
            container = result.container;
        })(); flushSync();
        let rootContainer: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={parent} overState={null} expanded={false} loading={false} showLine={false}/>);
            rootContainer = result.container;
        })(); flushSync();
        // A nested node has the same direct-span structure as a root node when
        // guide lines are disabled, so no depth-dependent indent span was added.
        const rootDiv = container!.firstElementChild as HTMLElement;
        const parentDiv = rootContainer!.firstElementChild as HTMLElement;
        expect(rootDiv.querySelectorAll(":scope > span")).toHaveLength(parentDiv.querySelectorAll(":scope > span").length);
    });
    it("applies node.height to style", async () => {
        const node = createNode("1", { height: 40 });
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false}/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        expect(rootDiv.style.height).toBe("40px");
    });
    it("renders with custom className", async () => {
        const node = createNode("1");
        let container: HTMLElement;
        await (async () => {
            const result = await render(<NodeItem node={node} overState={null} expanded={false} loading={false} className="custom-class"/>);
            container = result.container;
        })(); flushSync();
        const rootDiv = container!.firstElementChild as HTMLElement;
        expect(rootDiv.className).toContain("custom-class");
    });
    it("renders deeply nested node with showLine", async () => {
        const root = createNode("root");
        const mid = createNode("mid", { parent: root });
        const leaf = createNode("leaf", { parent: mid });
        await render(<NodeItem node={leaf} overState={null} expanded={false} loading={false} showLine={true}/>);
        // depth=2, so should have 2 indent spans + icon span + title span
        expect(screen.getByText("Node leaf")).toBeTruthy();
    });
});
