import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen, waitFor } from '@crab-dev/wake/test/dom';
import Demo from '../../docs/demos/closable.demo.js';

it('passes focus through the alerts, reset and first restored alert', async () => {
    await render(<Demo />);
    const close = () => screen.getAllByRole('button', { name: '关闭' });
    const messages = close().map(button => button.closest('[role="alert"]')?.textContent);
    expect(messages).toHaveLength(4);
    close()[0]!.focus();
    for (const [index, message] of messages.entries()) {
        const remaining = close();
        expect(remaining).toHaveLength(messages.length - index);
        expect(document.activeElement).toBe(remaining[0]);
        expect(document.activeElement?.closest('[role="alert"]')?.textContent).toBe(message);
        await fireEvent.click(remaining[0]!);
    }
    expect(screen.queryAllByRole('button', { name: '关闭' })).toHaveLength(0);
    const reset = screen.getByRole('button', { name: '重新显示全部' });
    expect(document.activeElement).toBe(reset);
    await fireEvent.click(reset);
    expect(close()).toHaveLength(messages.length);
    await waitFor(() => expect(document.activeElement).toBe(close()[0]));
});
