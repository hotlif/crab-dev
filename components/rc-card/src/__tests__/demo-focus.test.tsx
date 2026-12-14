import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import Demo from '../../docs/demos/basic.demo.js';

it('keeps keyboard focus on the report disclosure when the details change', async () => {
    await render(<Demo />);
    const more = screen.getByRole('button', { name: '更多' });
    more.focus();
    await fireEvent.click(more);
    expect(screen.getByRole('button', { name: '收起' })).toBe(more);
    expect(document.activeElement).toBe(more);
    await fireEvent.click(more);
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(more);
});
