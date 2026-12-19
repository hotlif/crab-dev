import { expect, it } from '@crab-dev/wake/test';
import { fireEvent, render, screen, waitFor } from '@crab-dev/wake/test/dom';
import ValidationDemo from '../../docs/demos/validation.demo.js';

it('uses native submission and focuses the first invalid field in the registration demo', async () => {
    await render(<ValidationDemo />);
    const submit = screen.getByRole('button', { name: '注册' }) as HTMLButtonElement;
    expect(submit.type).toBe('submit');
    const account = submit.form!.querySelector('input')!;
    await fireEvent.submit(submit.form!);
    await waitFor(() => expect(document.activeElement).toBe(account));
    expect(account.getAttribute('aria-invalid')).toBe('true');
});
