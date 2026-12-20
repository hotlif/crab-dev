import { describe, expect, it } from '@crab-dev/wake/test';
import { bind } from '@crab-dev/aot-dom';
import { render, screen } from '@crab-dev/wake/test/dom';
import { mountState } from './mountState.js';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Button from '../button.js';
import ButtonGroup from '../buttonGroup.js';

describe('Button global size', () => {
    it('keeps toggle state and focus when grouped actions switch to a connected layout', async () => {
        const { update } = await mountState(false, connected =>
            <ButtonGroup appearance="primary" variant={bind(() => connected() ? 'connected' : 'standard')}>
                <Button shape="square" isSelected={bind(connected)}>Pinned</Button>
                <Button shape="round" danger isSelected={bind(() => !connected())}>Archived</Button>
            </ButtonGroup>,
        );
        const pinned = screen.getByRole('button', { name: 'Pinned', pressed: false });
        const archived = screen.getByRole('button', { name: 'Archived', pressed: true });
        const initialStyle = pinned.className;
        pinned.focus();
        update(true);
        expect(screen.getByRole('button', { name: 'Pinned', pressed: true })).toBe(pinned);
        expect(screen.getByRole('button', { name: 'Archived', pressed: false })).toBe(archived);
        expect(pinned.parentElement?.getAttribute('data-variant')).toBe('connected');
        expect(pinned.className).not.toBe(initialStyle);
        expect(archived.getAttribute('data-tone')).toBe('danger');
        expect(document.activeElement).toBe(pinned);
        update(false);
        expect(pinned.parentElement?.getAttribute('data-variant')).toBe('standard');
        expect(pinned.className).toBe(initialStyle);
    });
    it('inherits danger from the group and lets a child opt out', async () => {
        const { rerender } = await render(<ButtonGroup danger appearance="text">
            <Button>Remove</Button><Button danger={false}>Cancel</Button>
        </ButtonGroup>);
        expect(screen.getByText('Remove').closest('button')?.getAttribute('data-tone')).toBe('danger');
        expect(screen.getByText('Remove').closest('button')?.hasAttribute('danger')).toBe(false);
        expect(screen.getByText('Cancel').closest('button')?.hasAttribute('data-tone')).toBe(false);
        await rerender(<ButtonGroup danger={false}><Button>Remove</Button></ButtonGroup>);
        expect(screen.getByText('Remove').closest('button')?.hasAttribute('data-tone')).toBe(false);
    });
    it('inherits all five appearances while explicit children take precedence', async () => {
        const { rerender } = await render(<>
            <Button appearance="tonal">Tonal reference</Button>
            <Button appearance="outlined">Outlined reference</Button>
            <ButtonGroup appearance="tonal"><Button>Inherited appearance</Button><Button appearance="outlined">Explicit appearance</Button></ButtonGroup>
        </>);
        const tonal = screen.getByText('Tonal reference').closest('button')?.className;
        const outlined = screen.getByText('Outlined reference').closest('button')?.className;
        expect(tonal).not.toBe(outlined);
        expect(screen.getByText('Inherited appearance').closest('button')?.className).toBe(tonal);
        expect(screen.getByText('Explicit appearance').closest('button')?.className).toBe(outlined);
        for (const appearance of ['elevated', 'primary', 'tonal', 'outlined', 'text'] as const) {
            await rerender(<>
                <Button appearance={appearance}>Reference</Button>
                <ButtonGroup appearance={appearance}><Button>Inherited appearance</Button><Button appearance="outlined">Explicit appearance</Button></ButtonGroup>
            </>);
            expect(screen.getByText('Inherited appearance').closest('button')?.className).toBe(screen.getByText('Reference').closest('button')?.className);
            expect(screen.getByText('Explicit appearance').closest('button')?.className).toBe(outlined);
        }
    });
    it('resolves explicit size before group size before provider size', async () => {
        const example = (size: () => 'small' | 'large') => (
            <ConfigProvider size={bind(size)}>
                <Button>Inherited</Button>
                <ButtonGroup><Button>Inherited group</Button></ButtonGroup>
                <Button size="m">Large</Button>
                <Button size="xs">Small</Button>
                <ButtonGroup size="xs">
                    <Button>Grouped</Button>
                    <Button size="m">Explicit</Button>
                </ButtonGroup>
            </ConfigProvider>
        );
        const { update } = await mountState<'small' | 'large'>('large', example);
        const large = screen.getByText('Large').closest('button')?.className;
        const small = screen.getByText('Small').closest('button')?.className;
        expect(large).not.toBe(small);
        const inherited = screen.getByText('Inherited').closest('button')!;
        const inheritedLarge = inherited.className;
        expect(inheritedLarge).not.toBe(large);
        expect(screen.getByText('Inherited group').closest('button')?.className).toBe(inheritedLarge);
        expect(screen.getByText('Grouped').closest('button')?.className).toBe(small);
        expect(screen.getByText('Explicit').closest('button')?.className).toBe(large);
        update('small');
        expect(screen.getByText('Inherited').closest('button')).toBe(inherited);
        expect(inherited.className).not.toBe(inheritedLarge);
    });

    it('keeps group spacing consistent with inherited size', async () => {
        const { container } = await render(
            <ConfigProvider size="large">
                <ButtonGroup><Button>Inherited</Button></ButtonGroup>
                <ButtonGroup size="m"><Button>Explicit</Button></ButtonGroup>
            </ConfigProvider>,
        );
        const groups = container.querySelector('[data-theme]')?.children;
        expect(groups?.[0].className).toBe(groups?.[1].className);
    });
});
