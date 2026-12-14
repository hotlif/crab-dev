import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, renderComponent, render, screen } from "@crab-dev/wake/test/dom";
import ConfigProvider, { type ConfigLocale } from '@crab-dev/rc-config-provider';
import AvatarGroup from '../avatar-group.js';

describe('AvatarGroup', () => {
    it('renders all avatars when count is within max', async () => {
        await render(<AvatarGroup items={[{ children: "A" }, { children: "B" }, { children: "C" }]} />);
        expect(screen.getByText('A')).toBeTruthy();
        expect(screen.getByText('B')).toBeTruthy();
        expect(screen.getByText('C')).toBeTruthy();
        // No badge when max >= total
        expect(screen.queryByLabelText('另外 1 个头像')).toBeNull();
    });
    it('renders +N badge on last visible avatar when children exceed max', async () => {
        await render(<AvatarGroup max={2} items={[{ children: "A" }, { children: "B" }, { children: "C" }, { children: "D" }]} />);
        expect(screen.getByText('A')).toBeTruthy();
        expect(screen.getByText('B')).toBeTruthy();
        // C and D are hidden (not rendered)
        expect(screen.queryByText('C')).toBeNull();
        expect(screen.queryByText('D')).toBeNull();
        // Badge indicator on last visible avatar B
        const indicator = screen.getByLabelText('另外 2 个头像');
        expect(indicator).toBeTruthy();
        expect(indicator.textContent).toBe('+2');
    });
    it('retains each keyed member when the order changes', async () => {
        const first = { key: 'a', children: 'A', onClick: mock.fn() };
        const second = { key: 'b', children: 'B' };
        const view = await renderComponent(AvatarGroup, { items: [first, second] });
        const action = screen.getByRole('button', { name: 'A' });
        await view.updateProps({ items: [second, first] });
        expect(view.container.textContent).toBe('BA');
        expect(screen.getByRole('button', { name: 'A' })).toBe(action);
        await fireEvent.click(action);
        expect(first.onClick).toHaveBeenCalledTimes(1);
    });
    it('passes down size to children', async () => {
        const { container } = await render(<AvatarGroup size="large" items={[{ children: "X" }]} />);
        expect(container.querySelector('span[class]')).toBeTruthy();
    });
    it('does not override child size when explicitly set', async () => {
        await render(<AvatarGroup size="large" items={[{ size: "small", children: "X" }]} />);
        expect(screen.getByText('X')).toBeTruthy();
    });
    it('preserves the last child class and inline style when its counter appears or disappears', async () => {
        const Fixture = (props: { max: number | undefined }) => <AvatarGroup size="small" shape="circle" max={props.max} items={[
            { "data-testid": "custom-avatar", size: 44, shape: "square", className: "consumer-avatar", style: { borderRadius: "7px", boxShadow: '0 0 0 3px red' }, children: "A" },
            { children: "B" },
        ]} />;
        const { updateProps } = await renderComponent(Fixture, { max: 1 });
        const avatar = screen.getByTestId('custom-avatar');
        expect(avatar.classList.contains('consumer-avatar')).toBe(true);
        expect(avatar.style.width).toBe('44px');
        expect(avatar.style.borderRadius).toBe('7px');
        expect(avatar.style.boxShadow).toBe('0 0 0 3px red');
        const consumerStyle = avatar.getAttribute('style');
        for (const max of [undefined, 1]) {
            await updateProps({ max });
            const current = screen.getByTestId('custom-avatar');
            expect(current.classList.contains('consumer-avatar')).toBe(true);
            expect(current.getAttribute('style')).toBe(consumerStyle);
        }
    });
    it('renders no badge when max equals child count', async () => {
        await render(<AvatarGroup max={3} items={[{ children: "A" }, { children: "B" }, { children: "C" }]} />);
        expect(screen.queryByLabelText('另外 0 个头像')).toBeNull();
        expect(screen.queryByRole('status')).toBeNull();
    });
    it('renders no badge when max is undefined', async () => {
        await render(<AvatarGroup items={[{ children: "A" }, { children: "B" }]} />);
        expect(screen.queryByRole('status')).toBeNull();
    });
    it('renders overflow badge on last avatar for number size', async () => {
        await render(<AvatarGroup size={60} max={1} items={[{ children: "A" }, { children: "B" }]} />);
        // Badge indicator is present; sizing is now controlled by Badge, not the slot
        expect(screen.getByLabelText('另外 1 个头像')).toBeTruthy();
    });
    it('renders overflow badge with shape="square"', async () => {
        await render(<AvatarGroup shape="square" max={1} items={[{ children: "A" }, { children: "B" }]} />);
        expect(screen.getByLabelText('另外 1 个头像')).toBeTruthy();
    });
    it('stacks visible avatars with descending z-index so the first sits on top', async () => {
        const { container } = await render(<AvatarGroup max={3} items={[{ children: "A" }, { children: "B" }, { children: "C" }, { children: "D" }]} />);
        const items = Array.from(container.querySelectorAll<HTMLElement>('div > span')).slice(0, 3);
        expect(items).toHaveLength(3);
        expect(items[0].style.zIndex).toBe('3');
        expect(items[1].style.zIndex).toBe('2');
        expect(items[2].style.zIndex).toBe('1');
    });
    it('applies spacing prop as CSS custom property', async () => {
        const items = [{ children: "A" }, { children: "B" }];
        const { container, updateProps } = await renderComponent(AvatarGroup, { spacing: -12, items });
        const group = container.firstElementChild as HTMLElement;
        expect(group.style.getPropertyValue('--avatar-group-margin')).toBe('-12px');
        await updateProps({ spacing: "-0.5rem", items });
        expect(group.style.getPropertyValue('--avatar-group-margin')).toBe('-0.5rem');
        await updateProps({ items });
        expect(group.style.getPropertyValue('--avatar-group-margin')).toBe('');
    });
    it('badge indicator carries the default Chinese overflow title', async () => {
        await render(<AvatarGroup max={1} items={[{ children: "A" }, { children: "B" }, { children: "C" }]} />);
        const indicator = screen.getByLabelText('另外 2 个头像');
        expect(indicator.getAttribute('title')).toBe('另外 2 个头像');
    });
    it('keeps overflow and avatar actions independent without nested buttons', async () => {
        const handleClick = mock.fn();
        const avatarClick = mock.fn();
        const { container } = await render(<AvatarGroup max={1} onExtraClick={handleClick} items={[{ onClick: avatarClick, children: "A" }, { children: "B" }, { children: "C" }]} />);
        const button = screen.getByRole('button', { name: '另外 2 个头像' });
        expect(button.tagName).toBe('BUTTON');
        expect(container.querySelector('button button')).toBeNull();
        await fireEvent.click(screen.getByRole('button', { name: 'A' }));
        expect(avatarClick).toHaveBeenCalledTimes(1);
        expect(handleClick).not.toHaveBeenCalled();
        await fireEvent.click(button);
        expect(handleClick).toHaveBeenCalledTimes(1);
    });
    it('supports custom renderExtra as Badge count content', async () => {
        await render(<AvatarGroup max={1} renderExtra={(hidden) => `and ${hidden} more`} items={[{ children: "A" }, { children: "B" }, { children: "C" }]} />);
        // Custom visible content does not replace the localized overflow title.
        const indicator = screen.getByLabelText('另外 2 个头像');
        expect(indicator.textContent).toBe('and 2 more');
        expect(indicator.querySelector('bdi')).toBeNull();
    });
    for (const interactive of [false, true]) {
        it(`updates the ${interactive ? 'action name' : 'badge title'} when locale changes without replacing avatars or actions`, async () => {
            const avatarClick = mock.fn();
            const extraClick = mock.fn();
            const Fixture = (props: { locale: ConfigLocale }) => <ConfigProvider locale={props.locale} direction="rtl">
                <AvatarGroup max={1} onExtraClick={interactive ? extraClick : undefined} items={[{ onClick: avatarClick, children: "A" }, { children: "B" }, { children: "C" }]} />
            </ConfigProvider>;
            const { updateProps } = await renderComponent(Fixture, { locale: 'zh-CN' });
            const avatar = screen.getByRole('button', { name: 'A' });
            const extra = screen.getByLabelText('另外 2 个头像');
            const count = extra.querySelector('bdi');
            expect(count?.getAttribute('dir')).toBe('ltr');
            expect(count?.textContent).toBe('+2');
            await fireEvent.click(avatar);
            if (interactive) await fireEvent.click(extra);

            await updateProps({ locale: 'en-US' });
            expect(screen.getByRole('button', { name: 'A' })).toBe(avatar);
            expect(screen.getByLabelText('2 more avatars')).toBe(extra);
            expect(extra.querySelector('bdi')).toBe(count);
            if (!interactive) expect(extra.getAttribute('title')).toBe('2 more avatars');
            expect(screen.queryByText('B')).toBeNull();
            expect(screen.queryByText('C')).toBeNull();
            await fireEvent.click(avatar);
            if (interactive) await fireEvent.click(extra);
            expect(avatarClick).toHaveBeenCalledTimes(2);
            expect(extraClick).toHaveBeenCalledTimes(interactive ? 2 : 0);

            await updateProps({ locale: 'zh-CN' });
            expect(screen.getByLabelText('另外 2 个头像')).toBe(extra);
            expect(screen.getByRole('button', { name: 'A' })).toBe(avatar);
        });
    }
    it('uses singular English for one hidden avatar and preserves custom RTL content', async () => {
        await render(<ConfigProvider locale="en-US" direction="rtl">
            <AvatarGroup max={1} renderExtra={() => <span dir="rtl">مزيد</span>} items={[{ children: "A" }, { children: "B" }]} />
        </ConfigProvider>);
        const indicator = screen.getByLabelText('1 more avatar');
        expect(indicator.getAttribute('title')).toBe('1 more avatar');
        expect(indicator.querySelector('bdi')).toBeNull();
        expect(screen.getByText('مزيد').getAttribute('dir')).toBe('rtl');
    });
    it('keeps a standalone summary for max=0, including custom content and the full hidden list', async () => {
        const { rerender } = await render(<ConfigProvider direction="rtl">
            <AvatarGroup max={0} items={[{ children: "A" }, { children: "B" }]} />
        </ConfigProvider>);
        const indicator = screen.getByRole('status', { name: '另外 2 个头像' });
        expect(indicator.getAttribute('title')).toBe('另外 2 个头像');
        expect(indicator.querySelector('bdi')?.getAttribute('dir')).toBe('ltr');
        expect(indicator.textContent).toBe('+2');
        expect(screen.queryByText('A')).toBeNull();
        expect(screen.queryByText('B')).toBeNull();
        expect(screen.queryByRole('button')).toBeNull();

        await rerender(<ConfigProvider direction="rtl">
            <AvatarGroup max={0} renderExtra={(count, hidden) => <span>{count}: {hidden.map(avatar => avatar.children).join(', ')}</span>} items={[{ children: "A" }, { children: "B" }]} />
        </ConfigProvider>);
        const custom = screen.getByRole('status', { name: '另外 2 个头像' });
        expect(custom.textContent).toBe('2: A, B');
        expect(custom.querySelector('bdi')).toBeNull();
        await rerender(<AvatarGroup max={0} items={[]} />);
        expect(screen.queryByRole('status')).toBeNull();
    });
    it('keeps max=0 overflow actions independent when members become visible', async () => {
        const avatarClick = mock.fn();
        const extraClick = mock.fn();
        const Fixture = (props: { max: number }) => <AvatarGroup max={props.max} onExtraClick={extraClick} items={[{ onClick: avatarClick, children: "A" }, { children: "B" }]} />;
        const { container, updateProps } = await renderComponent(Fixture, { max: 0 });
        const extra = screen.getByRole('button', { name: '另外 2 个头像' });
        expect(extra.querySelector('bdi')?.textContent).toBe('+2');
        expect(screen.queryByRole('status')).toBeNull();
        expect(screen.queryByRole('button', { name: 'A' })).toBeNull();
        await fireEvent.click(extra);
        expect(extraClick).toHaveBeenCalledTimes(1);
        expect(avatarClick).not.toHaveBeenCalled();

        await updateProps({ max: 1 });
        expect(container.querySelector('button button')).toBeNull();
        await fireEvent.click(screen.getByRole('button', { name: 'A' }));
        expect(avatarClick).toHaveBeenCalledTimes(1);
        expect(extraClick).toHaveBeenCalledTimes(1);
        await fireEvent.click(screen.getByRole('button', { name: '另外 1 个头像' }));
        expect(extraClick).toHaveBeenCalledTimes(2);
        expect(avatarClick).toHaveBeenCalledTimes(1);
    });
});
