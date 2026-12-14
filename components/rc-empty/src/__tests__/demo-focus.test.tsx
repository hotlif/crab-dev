import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import Demo from '../../docs/demos/with-action.demo.js';

it('moves focus to the next action after creating and resetting a project', async () => {
    await render(<Demo />);
    const create = screen.getByRole('button', { name: '立即创建' });
    expect(document.activeElement).not.toBe(create);
    create.focus();
    await fireEvent.click(create);
    const reset = screen.getByRole('button', { name: '重置演示' });
    expect(document.activeElement).toBe(reset);
    await fireEvent.click(reset);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '立即创建' }));
});
