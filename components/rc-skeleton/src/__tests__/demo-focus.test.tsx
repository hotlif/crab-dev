import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import Demo from '../../docs/demos/loaded.demo.js';

it('marks reload as busy without losing the focused button', async () => {
    await render(<Demo />);
    const reload = screen.getByRole('button', { name: '重新加载' });
    reload.focus();
    await fireEvent.click(reload);
    expect(reload.getAttribute('aria-busy')).toBe('true');
    expect(reload.hasAttribute('disabled')).toBe(false);
    expect(document.activeElement).toBe(reload);
});
