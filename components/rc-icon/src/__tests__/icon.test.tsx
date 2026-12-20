import { describe, expect, it } from '@crab-dev/wake/test';
import { render, renderComponent, screen } from '@crab-dev/wake/test/dom';
import Icon from '../icon.js';
import { SearchIcon, SuccessIcon } from '../glyphs.js';

describe('Icon', () => {
    it('draws a decorative search glyph even without a stylesheet', async () => {
        const { container } = await render(<SearchIcon />);
        const svg = container.querySelector('svg')!;
        expect(svg.getAttribute('width')).toBe('1em');
        expect(svg.getAttribute('height')).toBe('1em');
        expect(svg.getAttribute('focusable')).toBe('false');
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.getAttribute('fill')).toBe('none');
        expect(svg.getAttribute('stroke')).toBe('currentColor');
        expect(svg.querySelector('path')?.getAttribute('d')).toBeTruthy();
        expect(screen.queryByRole('img')).toBeNull();
    });

    it('supports standalone, named status glyphs with transparent cutouts', async () => {
        await render(<SuccessIcon label="已保存" size={20} color="green" />);
        const svg = screen.getByRole('img', { name: '已保存' });
        expect(svg.hasAttribute('aria-hidden')).toBe(false);
        expect(svg.getAttribute('width')).toBe('20');
        expect(svg.getAttribute('height')).toBe('20');
        expect(svg.getAttribute('color')).toBe('green');
        expect(svg.getAttribute('fill')).toBe('currentColor');
        expect(svg.getAttribute('stroke')).toBe('none');
        expect(svg.querySelector('path')?.getAttribute('fill-rule')).toBe('evenodd');
    });

    it('switches name, size, color and weight without replacing the SVG', async () => {
        const { container, updateProps } = await renderComponent(SearchIcon, { label: '查找', size: 16 });
        const svg = screen.getByRole('img', { name: '查找' });
        await updateProps({ label: '  ', size: '2em', color: 'blue', strokeWidth: 3 });
        expect(container.querySelector('svg')).toBe(svg);
        expect(screen.queryByRole('img')).toBeNull();
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.hasAttribute('aria-label')).toBe(false);
        expect(svg.getAttribute('width')).toBe('2em');
        expect(svg.getAttribute('color')).toBe('blue');
        expect(svg.getAttribute('stroke-width')).toBe('3');
    });

    it('exposes the actual graphic and releases it on unmount', async () => {
        const ref = { current: null as SVGSVGElement | null };
        const { container, unmount } = await render(<SearchIcon ref={ref} />);
        expect(ref.current).toBe(container.querySelector('svg'));
        await unmount();
        expect(ref.current).toBeNull();
    });

    it('renders custom vector data and respects its viewBox', async () => {
        const { container, updateProps } = await renderComponent(Icon, { path: 'M1 1L9 9', viewBox: '0 0 10 10', className: 'custom' });
        const svg = container.querySelector('svg')!;
        expect(svg.classList.contains('custom')).toBe(true);
        expect(svg.getAttribute('viewBox')).toBe('0 0 10 10');
        const path = svg.querySelector('path')!;
        expect(path.getAttribute('d')).toBe('M1 1L9 9');
        await updateProps({ path: 'M2 2H8V8Z', filled: true });
        expect(path.getAttribute('d')).toBe('M2 2H8V8Z');
        expect(svg.getAttribute('fill')).toBe('currentColor');
        expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    });
});
