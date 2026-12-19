import { beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import { bind, flushSync, useCell } from '@crab-dev/aot-dom';
import ConfigProvider from '@crab-dev/rc-config-provider';


let Tooltip: (typeof import('../tooltip.js'))['default'];
beforeAll(async () => {
    const tooltipModule = await mock.import<typeof import('../tooltip.js')>('../tooltip.js');
    Tooltip = tooltipModule.default;
});
describe('Tooltip', () => {
    it('keeps the configured design on its floating element and follows changes', async () => {
        const content = <Tooltip title="提示" open><button>触发</button></Tooltip>;
        let change!: () => void;
        function Page() {
            const [design, setDesign] = useCell<'crab'>('crab');
            change = () => setDesign('crab');
            return <ConfigProvider designSystem={bind(design)}>{content}</ConfigProvider>;
        }
        await render(<Page />);
        expect(screen.getByRole('tooltip').getAttribute('data-crab-design')).toBe('crab');
        const original = screen.getByRole('tooltip');
        flushSync(change);
        expect(screen.getByRole('tooltip')).toBe(original);
        expect(screen.getByRole('tooltip').getAttribute('data-crab-design')).toBe('crab');
    });
    // ─── 基础渲染 ──────────────────────────────────────────────────────────
    it('keeps the explicit trigger unwrapped and merges native descriptions and handlers', async () => {
        const onClick = mock.fn();
        const { container } = await render(<Tooltip title="More" mouseEnterDelay={0}>
            {trigger => <button {...trigger} onClick={onClick} aria-describedby="existing">Save</button>}
        </Tooltip>);
        const button = screen.getByRole('button');
        expect(button.parentElement).toBe(container);
        button.focus();
        flushSync();
        const panel = screen.getByRole('tooltip');
        expect(button.getAttribute('aria-describedby')).toBe('existing ' + panel.id);
        await fireEvent.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
        await fireEvent.keyDown(button, { key: 'Escape' });
        expect(button.getAttribute('aria-describedby')).toBe('existing');
        expect(document.activeElement).toBe(button);
    });
    it('renders trigger element', async () => {
        await render(<Tooltip title="提示">
            <button>触发</button>
        </Tooltip>);
        expect(screen.getByRole('button', { name: '触发' })).toBeTruthy();
    });
    it('does not show tooltip by default', async () => {
        await render(<Tooltip title="提示">
            <button>触发</button>
        </Tooltip>);
        expect(screen.queryByRole('tooltip')).toBeNull();
    });
    // ─── 受控模式 ──────────────────────────────────────────────────────────
    it('shows tooltip when open is true', async () => {
        await render(<Tooltip title="受控提示" open>
            <button>触发</button>
        </Tooltip>);
        expect(screen.getByRole('tooltip')).toBeTruthy();
        expect(screen.getByRole('tooltip').hasAttribute('data-theme')).toBe(false);
        expect(screen.getByRole('tooltip').hasAttribute('data-crab-design')).toBe(false);
        expect(screen.getByText('受控提示')).toBeTruthy();
    });
    it('hides tooltip when open is false', async () => {
        await render(<Tooltip title="受控提示" open={false}>
            <button>触发</button>
        </Tooltip>);
        expect(screen.queryByRole('tooltip')).toBeNull();
    });
    it('supports defaultOpen', async () => {
        await render(<Tooltip title="默认显示" defaultOpen>
            <button>触发</button>
        </Tooltip>);
        expect(screen.getByRole('tooltip')).toBeTruthy();
        expect(screen.getByText('默认显示')).toBeTruthy();
    });
    // ─── 交互触发 ──────────────────────────────────────────────────────────
    it('shows tooltip on pointer enter', async () => {
        await render(<Tooltip title="悬浮提示" mouseEnterDelay={0} mouseLeaveDelay={0}>
            <button>触发</button>
        </Tooltip>);
        const trigger = screen.getByRole('button');
        await fireEvent(trigger, new MouseEvent("mouseover", { bubbles: true }));
        expect(screen.getByRole('tooltip')).toBeTruthy();
        expect(screen.getByText('悬浮提示')).toBeTruthy();
    });
    it('keeps a hover open across the trigger and floating panel and dismisses outside', async () => {
        const change = mock.fn();
        await render(<Tooltip title="Help" mouseEnterDelay={0} mouseLeaveDelay={0} onOpenChange={change}>
            <button>Open help</button>
        </Tooltip>);
        const button = screen.getByRole('button');
        expect(button.parentElement?.style.display).toBe('contents');
        await fireEvent(button, new MouseEvent('mouseover', { bubbles: true }));
        const panel = screen.getByRole('tooltip');
        await fireEvent(button, new MouseEvent('mouseout', { bubbles: true, relatedTarget: panel }));
        await fireEvent(panel, new MouseEvent('mouseover', { bubbles: true, relatedTarget: button }));
        expect(screen.getByRole('tooltip')).toBe(panel);
        expect(change).toHaveBeenCalledTimes(1);
        await fireEvent(document.body, new PointerEvent('pointerdown', { bubbles: true }));
        expect(screen.queryByRole('tooltip')).toBeNull();
        expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: 'outside-press' }));
    });
    it('shows tooltip on focus', async () => {
        await render(<Tooltip title="聚焦提示" mouseEnterDelay={0} mouseLeaveDelay={0}>
            <button>触发</button>
        </Tooltip>);
        await fireEvent(screen.getByRole('button'), new FocusEvent("focusin", { bubbles: true }));
        expect(screen.getByRole('tooltip')).toBeTruthy();
        expect(screen.getByText('聚焦提示')).toBeTruthy();
    });
    it('calls onOpenChange when tooltip opens via focus', async () => {
        const handleOpenChange = mock.fn();
        await render(<Tooltip title="提示" mouseEnterDelay={0} onOpenChange={handleOpenChange}>
            <button>触发</button>
        </Tooltip>);
        await fireEvent(screen.getByRole('button'), new FocusEvent("focusin", { bubbles: true }));
        expect(handleOpenChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: expect.any(String) }));
    });
    it('calls onOpenChange when tooltip closes via escape', async () => {
        const handleOpenChange = mock.fn();
        await render(<Tooltip title="提示" mouseEnterDelay={0} onOpenChange={handleOpenChange}>
            <button>触发</button>
        </Tooltip>);
        await fireEvent(screen.getByRole('button'), new FocusEvent("focusin", { bubbles: true }));
        expect(handleOpenChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: expect.any(String) }));
        handleOpenChange.clear();
        await fireEvent.keyDown(document as unknown as Element, { key: 'Escape' });
        expect(handleOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: expect.any(String) }));
    });
    // ─── 空内容 ────────────────────────────────────────────────────────────
    it('does not show tooltip when title is empty string', async () => {
        await render(<Tooltip title="" open>
            <button>触发</button>
        </Tooltip>);
        expect(screen.queryByRole('tooltip')).toBeNull();
    });
    it('does not show tooltip when title is null', async () => {
        await render(<Tooltip title={null as unknown as string} open>
            <button>触发</button>
        </Tooltip>);
        expect(screen.queryByRole('tooltip')).toBeNull();
    });
    // ─── 箭头 ──────────────────────────────────────────────────────────────
    it('renders an arrow when explicitly requested', async () => {
        await render(<Tooltip title="提示" open arrow>
            <button>触发</button>
        </Tooltip>);
        const tooltip = screen.getByRole('tooltip');
        const arrowEl = tooltip.firstElementChild!.lastElementChild;
        expect(arrowEl).toBeTruthy();
    });
    it('hides arrow when arrow is false', async () => {
        await render(<Tooltip title="提示" open arrow={false}>
            <button>触发</button>
        </Tooltip>);
        const tooltip = screen.getByRole('tooltip');
        const content = tooltip.firstElementChild!;
        expect(content.childElementCount).toBe(0);
    });
    it('uses a plain tooltip without an arrow by default', async () => {
        await render(<Tooltip title="提示" open><button>触发</button></Tooltip>);
        expect(screen.getByRole('tooltip').firstElementChild?.childElementCount).toBe(0);
    });
    // ─── 样式与属性 ────────────────────────────────────────────────────────
    it('applies custom className', async () => {
        await render(<Tooltip title="提示" open className="custom-tooltip">
            <button>触发</button>
        </Tooltip>);
        const tooltip = screen.getByRole('tooltip');
        expect(tooltip.querySelector('.custom-tooltip')).toBeTruthy();
    });
    it('adds aria-describedby to trigger when open', async () => {
        await render(<Tooltip title="提示" open>
            <button>触发</button>
        </Tooltip>);
        const trigger = screen.getByRole('button');
        const describedBy = trigger.getAttribute('aria-describedby');
        expect(describedBy).toBeTruthy();
        const tooltip = screen.getByRole('tooltip');
        expect(tooltip.getAttribute('id')).toBe(describedBy);
    });
    it('renders rich content as title', async () => {
        await render(<Tooltip title={<span data-testid="rich-title">富文本提示</span>} open>
            <button>触发</button>
        </Tooltip>);
        expect(screen.getByTestId('rich-title')).toBeTruthy();
        expect(screen.getByText('富文本提示')).toBeTruthy();
    });

    // ─── dialog 内挂载 ─────────────────────────────────────────────────────

    it('portals tooltip into the enclosing dialog to escape modal top-layer', async () => {
        // 模拟在原生 modal <dialog> 中使用 tooltip 的场景：
        // 浮层必须位于 dialog 子树内，否则会被 top-layer 的 dialog 遮挡且受 inert 屏蔽
        const { container } = await render(
            <dialog open>
                <Tooltip title="对话框内提示" mouseEnterDelay={0}>
                    <button>触发</button>
                </Tooltip>
            </dialog>,
        );
        screen.getByRole('button').focus();
        flushSync();

        const tooltip = screen.getByRole('tooltip');
        const dialog = container.querySelector('dialog') as HTMLDialogElement;
        expect(dialog.contains(tooltip)).toBe(true);
    });

    it('does not portal into a dialog when trigger is outside of one', async () => {
        await render(
            <Tooltip title="普通提示" mouseEnterDelay={0}>
                <button>触发</button>
            </Tooltip>,
        );
        screen.getByRole('button').focus();
        flushSync();

        const tooltip = screen.getByRole('tooltip');
        expect(tooltip.closest('dialog')).toBeNull();
    });
});

describe('Tooltip combined input', () => {
    for (const focusFirst of [true, false]) {
        it('keeps the description until ' + (focusFirst ? 'focus' : 'hover') + ' also ends', async () => {
            await render(<Tooltip title="Help" mouseEnterDelay={0} mouseLeaveDelay={0}>
                <button>Trigger</button>
            </Tooltip>);
            const trigger = screen.getByRole('button');
            if (focusFirst) trigger.focus();
            await fireEvent(trigger, new MouseEvent('mouseover', { bubbles: true }));
            if (!focusFirst) trigger.focus();
            flushSync();
            const panel = screen.getByRole('tooltip');
            const leave = () => fireEvent(trigger, new MouseEvent('mouseout', { bubbles: true }));
            if (focusFirst) await leave();
            else trigger.blur();
            flushSync();
            expect(trigger.getAttribute('aria-describedby')).toBe(panel.id);
            expect(screen.getByRole('tooltip')).toBe(panel);
            if (focusFirst) trigger.blur();
            else await leave();
            flushSync();
            expect(trigger.hasAttribute('aria-describedby')).toBe(false);
        });
    }
});
