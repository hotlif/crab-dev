import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import ClosableDemo from '../../docs/demos/closable.demo.js';

it('keeps the active editor and its focused tab together on middle and last deletion', async () => {
    await render(<ClosableDemo />);
    const first = screen.getByRole('tab', { name: '编辑器 1' });
    first.focus();
    await fireEvent.keyDown(first, { key: 'ArrowRight' });
    for (const [removed, next] of [[2, 3], [3, 1]]) {
        const tab = screen.getByRole('tab', { name: '编辑器 ' + removed });
        expect(document.activeElement).toBe(tab);
        await fireEvent.keyDown(tab, { key: 'Delete' });
        const target = screen.getByRole('tab', { name: '编辑器 ' + next });
        expect(document.activeElement).toBe(target);
        expect(target.getAttribute('aria-selected')).toBe('true');
        expect(screen.getByRole('tabpanel').textContent).toContain('编辑器 ' + next + ' 的内容');
    }
});
