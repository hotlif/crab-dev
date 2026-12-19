import { bind } from '@crab-dev/aot-dom';
import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, screen } from '@crab-dev/wake/test/dom';
import { mountState } from './mountState.js';
import Button from '../button.js';

describe('Button activation during pending work', () => {
    it('prevents middle-click navigation while disabled, loading or waiting for an activation', async () => {
        const pending = Promise.withResolvers<void>();
        const capture = mock.fn();
        const bubble = mock.fn();
        const parent = mock.fn();
        const { update } = await mountState<'disabled' | 'loading' | 'ready'>('disabled', state =>
            <div onAuxClick={parent}>
                <Button href="#open" disabled={bind(() => state() === 'disabled')} loading={bind(() => state() === 'loading')}
                    onAuxClickCapture={capture} onAuxClick={bubble}
                    onClick={event => { event.preventDefault(); return pending.promise; }}>Open</Button>
            </div>,
        );
        const link = screen.getByRole('link', { name: 'Open' });
        const middleClick = () => {
            const event = new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true });
            link.dispatchEvent(event);
            return event.defaultPrevented;
        };
        expect(middleClick()).toBe(true);
        update('loading');
        expect(middleClick()).toBe(true);
        update('ready');
        await fireEvent.click(link);
        expect(middleClick()).toBe(true);
        expect(capture).not.toHaveBeenCalled();
        expect(bubble).not.toHaveBeenCalled();
        expect(parent).not.toHaveBeenCalled();
        pending.resolve();
        await pending.promise;
        expect(middleClick()).toBe(false);
        expect(capture).toHaveBeenCalledTimes(1);
        expect(bubble).toHaveBeenCalledTimes(1);
        expect(parent).toHaveBeenCalledTimes(1);
    });

    it('allows the first submit, blocks repeat activation, then permits submission again', async () => {
        const saving = Promise.withResolvers<void>();
        const save = mock.fn(() => saving.promise);
        const submit = mock.fn((event: SubmitEvent) => event.preventDefault());
        await render(<form onSubmit={submit}>
            <Button type="submit" onClick={save}>Save</Button>
        </form>);
        const button = screen.getByRole('button', { name: 'Save' });
        await fireEvent.click(button, { detail: 1 });
        expect(submit).toHaveBeenCalledTimes(1);
        await fireEvent.click(button, { detail: 0 });
        saving.resolve();
        await saving.promise;
        expect(save).toHaveBeenCalledTimes(1);
        expect(submit).toHaveBeenCalledTimes(1);
        await fireEvent.click(button);
        expect(save).toHaveBeenCalledTimes(2);
        expect(submit).toHaveBeenCalledTimes(2);
    });

    it('prevents native link navigation and ancestor clicks on a repeat activation', async () => {
        const opening = Promise.withResolvers<void>();
        const parent = mock.fn();
        const open = mock.fn((event: MouseEvent) => {
            event.preventDefault();
            return opening.promise;
        });
        await render(<div onClick={parent}>
            <Button href="#details" onClick={open}>Open</Button>
        </div>);
        const link = screen.getByRole('link', { name: 'Open' });
        await fireEvent.click(link, { detail: 0 });
        const repeat = new MouseEvent('click', { cancelable: true, bubbles: true, detail: 1 });
        link.dispatchEvent(repeat);
        expect(open).toHaveBeenCalledTimes(1);
        opening.resolve();
        await opening.promise;
        expect(repeat.defaultPrevented).toBe(true);
        expect(parent).toHaveBeenCalledTimes(1);
    });

    it('retains focus and busy state without letting a loading transition release an unresolved click', async () => {
        const pending = Promise.withResolvers<void>();
        const save = mock.fn(() => pending.promise);
        const { update } = await mountState(false, loading => (
            <Button type="button" loading={bind(loading)} onClick={save}>Save</Button>
        ));
        const button = screen.getByRole('button', { name: 'Save' });
        button.focus();
        await fireEvent.click(button, { detail: 0 });
        update(true);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute('aria-busy')).toBe('true');
        expect(button.getAttribute('aria-disabled')).toBe('true');
        await fireEvent.click(button);
        update(false);
        expect(screen.getByRole('button', { name: 'Save' })).toBe(button);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute('aria-busy')).toBe('false');
        await fireEvent.click(button, { detail: 0 });
        expect(save).toHaveBeenCalledTimes(1);
        pending.reject(new Error('cancelled'));
        await Promise.resolve();
        await fireEvent.click(button, { detail: 0 });
        expect(save).toHaveBeenCalledTimes(2);
    });

    it('keeps the initial submit default when capture takes the lock and suppresses only later events', async () => {
        const pending = Promise.withResolvers<void>();
        const capture = mock.fn(() => pending.promise);
        const bubble = mock.fn();
        const submit = mock.fn((event: SubmitEvent) => event.preventDefault());
        await render(<form onSubmit={submit}>
            <Button type="submit" onClickCapture={capture} onClick={bubble}>Send</Button>
        </form>);
        const button = screen.getByRole('button', { name: 'Send' });
        await fireEvent.click(button);
        expect(submit).toHaveBeenCalledTimes(1);
        await fireEvent.click(button);
        pending.resolve();
        await pending.promise;
        expect(capture).toHaveBeenCalledTimes(1);
        expect(bubble).not.toHaveBeenCalled();
        expect(submit).toHaveBeenCalledTimes(1);
    });

    it('does not release a replacement button lock when an old unmounted request settles', async () => {
        const first = Promise.withResolvers<void>();
        const second = Promise.withResolvers<void>();
        const { unmount } = await render(<Button onClick={() => first.promise}>Save</Button>);
        await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        await unmount();

        const save = mock.fn(() => second.promise);
        await render(<Button onClick={save}>Save</Button>);
        const replacement = screen.getByRole('button', { name: 'Save' });
        await fireEvent.click(replacement);
        first.resolve();
        await first.promise;
        await fireEvent.click(replacement);
        expect(save).toHaveBeenCalledTimes(1);
        second.resolve();
        await second.promise;
        await fireEvent.click(replacement);
        expect(save).toHaveBeenCalledTimes(2);
    });
});
