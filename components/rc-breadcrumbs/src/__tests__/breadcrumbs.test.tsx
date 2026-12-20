import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen, userEvent } from "@crab-dev/wake/test/dom";
import Breadcrumbs from '../breadcrumbs.js';
import ConfigProvider from '@crab-dev/rc-config-provider';

describe('Breadcrumbs', () => {
    it('inherits locale changes while preserving explicit navigation labels', async () => {
        const entries = [{ title: 'Home' }, { title: 'Current' }];
        const Demo = (props: { locale: 'en-US' | 'zh-CN'; label?: string }) =>
            <ConfigProvider locale={props.locale}>
                <Breadcrumbs items={entries} aria-label={props.label} />
            </ConfigProvider>;
        const view = await renderComponent(Demo, {locale:'en-US'});
        // Wake 0.1.45's DOM role map omits implicit nav/navigation.
        // Assert the native landmark and its real name until that query mapping is supported.
        const navigation = view.container.querySelector('nav');
        expect(navigation).toBeTruthy();
        expect(navigation?.getAttribute('aria-label')).toBe('Breadcrumb');
        await view.updateProps({locale:'zh-CN'});
        expect(view.container.querySelector('nav')).toBe(navigation);
        expect(navigation?.getAttribute('aria-label')).toBe('面包屑导航');
        await view.updateProps({locale:'en-US',label:'项目路径'});
        expect(view.container.querySelector('nav')).toBe(navigation);
        expect(navigation?.getAttribute('aria-label')).toBe('项目路径');
    });
    it('makes actions focusable native buttons and blocks disabled items', async () => {
        const user = userEvent.setup();
        const onClick = mock.fn();
        const disabledClick = mock.fn();
        await render(<Breadcrumbs items={[
            { title: 'Home', onClick },
            { title: 'Unavailable', disabled: true, onClick: disabledClick },
            { title: 'Current' },
        ]} />);
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Home' }));
        const button = screen.getByRole('button', { name: 'Home' });
        expect(button.tagName).toBe('BUTTON');
        await user.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
        await fireEvent.click(screen.getByRole('button', { name: 'Unavailable' }));
        expect(disabledClick).not.toHaveBeenCalled();
    });
    const items = [
        { title: 'Home', href: '/home' },
        { title: 'Components', href: '/components' },
        { title: 'Breadcrumbs' },
    ];
    it('renders all breadcrumb items', async () => {
        await render(<Breadcrumbs items={items}/>);
        expect(screen.getByText('Home')).toBeTruthy();
        expect(screen.getByText('Components')).toBeTruthy();
        expect(screen.getByText('Breadcrumbs')).toBeTruthy();
    });
    it('renders links for non-last breadcrumb items with href', async () => {
        await render(<Breadcrumbs items={items}/>);
        const links = screen.getAllByRole('link');
        expect(links).toHaveLength(2);
        expect(links[0].getAttribute('href')).toBe('/home');
        expect(links[1].getAttribute('href')).toBe('/components');
    });
    it('marks the last breadcrumb with aria-current=page', async () => {
        await render(<Breadcrumbs items={items}/>);
        expect(screen.getByText('Breadcrumbs').getAttribute('aria-current')).toBe('page');
    });
    it('renders custom separator', async () => {
        const { container } = await render(<Breadcrumbs items={items} separator="→"/>);
        const separators = [...container.querySelectorAll('[aria-hidden="true"]')]
            .filter((element) => element.textContent === '→');
        expect(separators).toHaveLength(2);
    });
    it('calls onClick when clicking breadcrumb item', async () => {
        const onClick = mock.fn();
        await render(<Breadcrumbs items={[
            { title: 'Home', onClick },
            { title: 'Current' },
        ]}/>);
        await fireEvent.click(screen.getByText('Home'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });
    it('collapses middle items when maxCount is set', async () => {
        const { container } = await render(<Breadcrumbs maxCount={4} items={[
            { title: 'Level 1' },
            { title: 'Level 2' },
            { title: 'Level 3' },
            { title: 'Level 4' },
            { title: 'Level 5' },
            { title: 'Level 6' },
        ]}/>);
        expect(screen.getByText('Level 1')).toBeTruthy();
        expect(screen.getByText('Level 2')).toBeTruthy();
        expect(container.textContent).not.toContain('Level 3');
        expect(container.textContent).toContain('...');
        expect(screen.getByText('Level 6')).toBeTruthy();
    });
    it('supports custom aria-label', async () => {
        const { container } = await render(<Breadcrumbs items={items} aria-label="路径导航"/>);
        const nav = container.querySelector('nav');
        expect(nav?.getAttribute('aria-label')).toBe('路径导航');
    });
    it('keeps the current page when only two entries can be displayed', async () => {
        const onClick = mock.fn();
        const { container } = await render(<Breadcrumbs maxCount={2} items={[
            { title: 'Home', href: '/home' },
            { title: 'Components', href: '/components' },
            { title: 'Current', href: '/current', onClick },
        ]} />);
        expect(container.querySelectorAll('li')).toHaveLength(2);
        expect(container.querySelector('[aria-current="page"]')?.textContent).toBe('Current');
        expect(container.querySelector('li[aria-hidden="true"]')?.textContent).toContain('...');
        expect(container.querySelectorAll('a, button')).toHaveLength(0);
        await fireEvent.click(screen.getByText('Current'));
        expect(onClick).not.toHaveBeenCalled();
    });
    it('restores focus inside a shadow root when a hidden path is dismissed', async () => {
        const host = document.createElement('div');
        const shadow = host.attachShadow({ mode: 'open' });
        const container = document.createElement('div');
        shadow.append(container);
        document.body.append(host);
        try {
            await render(<Breadcrumbs maxCount={2} expandCollapsed items={[
                { title: 'Home', href: '/home' },
                { title: 'Devices', href: '/devices' },
                { title: 'Current' },
            ]} />, { container });
            const trigger = container.querySelector('button')!;
            await fireEvent.click(trigger);
            const link = container.querySelector('a')!;
            link.focus();
            expect(shadow.activeElement).toBe(link);
            await fireEvent.keyDown(link, { key: 'Escape' });
            expect(trigger.getAttribute('aria-expanded')).toBe('false');
            expect(shadow.activeElement).toBe(trigger);
        } finally {
            host.remove();
        }
    });
    it('exposes collapsed links in order and returns focus after Escape', async () => {
        const user = userEvent.setup();
        const unavailable = mock.fn();
        await render(<Breadcrumbs maxCount={2} expandCollapsed items={[
            { title: 'Home', href: '/home' },
            { title: 'Unavailable', disabled: true, onClick: unavailable },
            { title: 'Devices', href: '/devices' },
            { title: 'Current' },
        ]} />);
        const toggle = screen.getByRole('button', { name: '查看折叠路径' });
        const list = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
        expect(list?.hidden).toBe(true);
        await user.tab();
        expect(document.activeElement).toBe(toggle);
        await user.click(toggle);
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Home' }));
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Devices' }));
        await fireEvent.keyDown(screen.getByRole('link', { name: 'Devices' }), { key: 'Escape' });
        expect(list?.hidden).toBe(true);
        expect(document.activeElement).toBe(toggle);
        expect(unavailable).not.toHaveBeenCalled();
    });
});
