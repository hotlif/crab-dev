import { expect, fireEvent, it, mock, render, renderComponent, screen, waitFor } from '@crab-dev/wake/test/dom';
import { flushSync, useState } from '@crab-dev/aot-dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Upload from '../upload.js';
import type { UploadFile, UploadRequestOptions } from '../types.js';

const text = (name = 'notes.txt') => new File(['hello'], name, { type: 'text/plain' });

async function choose(container: HTMLElement, ...files: File[]) {
    const input = container.querySelector('input[type=file]')!;
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    await fireEvent.change(input);
}

it('selects and removes local files without sending requests, associating hints with the button', async () => {
    const onValueChange = mock.fn();
    const { container } = await render(<Upload multiple description="添加报告" onValueChange={onValueChange} />);
    const trigger = screen.getByRole('button', { name: '选择文件' });
    const hint = document.getElementById(trigger.getAttribute('aria-describedby')!);
    expect(hint?.textContent).toBe('添加报告');
    await choose(container, text(), text('other.txt'));
    expect(container.querySelectorAll('li').length).toBe(2);
    await fireEvent.click(screen.getByRole('button', { name: '移除 notes.txt' }));
    expect(container.querySelectorAll('li').length).toBe(1);
    expect(container.textContent).toContain('other.txt');
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(trigger);
});

it('pauses and retries, ignores stale progress, and aborts active transfers on unmount', async () => {
    const requests: (UploadRequestOptions & PromiseWithResolvers<string>)[] = [];
    const request = (options: UploadRequestOptions) => {
        const pending = Promise.withResolvers<string>();
        requests.push({ ...pending, ...options });
        return pending.promise;
    };
    const { container, unmount } = await render(<Upload request={request} />);
    await choose(container, text());
    await waitFor(() => expect(requests.length).toBe(1));
    await fireEvent.click(screen.getByRole('button', { name: '暂停 notes.txt' }));
    expect(requests[0].signal.aborted).toBe(true);
    await fireEvent.click(screen.getByRole('button', { name: '继续 notes.txt' }));
    requests[0].resolve('stale');
    requests[1].reject(new Error('offline'));
    await waitFor(() => expect(container.textContent).toContain('offline'));
    await fireEvent.click(screen.getByRole('button', { name: '重试 notes.txt' }));
    expect(requests.length).toBe(3);
    await unmount();
    expect(requests[2].signal.aborted).toBe(true);
});

it('applies the same rules to drops and paste, without mutating the accepted list on rejection', async () => {
    const onReject = mock.fn();
    const { container } = await render(<Upload multiple accept=".txt" maxSize={5} maxCount={2} onReject={onReject} />);
    const trigger = screen.getByRole('button', { name: '选择文件' });
    const transfer = { files: [text(), text('rejected.js')], types: ['Files'] };
    await fireEvent(trigger, Object.assign(new Event('dragover', { bubbles: true }), { dataTransfer: transfer }));
    expect(container.querySelector('[data-dragging]')).toBeTruthy();
    await fireEvent(trigger, Object.assign(new Event('drop', { bubbles: true }), { dataTransfer: transfer }));
    expect(container.querySelector('[data-dragging]')).toBeNull();
    expect(screen.getByRole('alert').textContent).toContain('不支持此文件类型');
    const clipboardData = { files: [text('second.txt')] };
    await fireEvent(trigger, Object.assign(new Event('paste', { bubbles: true }), { clipboardData }));
    expect(screen.queryByRole('alert')).toBeNull();
    await choose(container, text('third.txt'));
    expect(screen.getByRole('alert').textContent).toContain('超出文件数量上限');
    expect(container.querySelectorAll('li').length).toBe(2);
    expect(onReject).toHaveBeenCalledTimes(2);
});

it('uses the current language, updates directory mode and disables all entry points', async () => {
    const onValueChange = mock.fn();
    const Demo = ({ directory, disabled }: { directory: boolean; disabled: boolean }) =>
        <ConfigProvider locale="en-US"><Upload directory={directory} disabled={disabled} onValueChange={onValueChange} /></ConfigProvider>;
    const view = await renderComponent(Demo, { directory: true, disabled: true });
    const input = view.container.querySelector('input[type=file]')!;
    expect(input.hasAttribute('webkitdirectory')).toBe(true);
    const trigger = screen.getByRole('button', { name: 'Choose folder' });
    expect(trigger.hasAttribute('disabled')).toBe(true);
    await choose(view.container, text());
    await fireEvent(trigger, Object.assign(new Event('drop', { bubbles: true }), { dataTransfer: { files: [text()] } }));
    await fireEvent(trigger, Object.assign(new Event('paste', { bubbles: true }), { clipboardData: { files: [text()] } }));
    expect(onValueChange).not.toHaveBeenCalled();
    await view.updateProps({ directory: false, disabled: false });
    expect(input.hasAttribute('webkitdirectory')).toBe(false);
    expect(screen.getByRole('button', { name: 'Choose files' })).toBeTruthy();
});

it('does not send files that a controlled owner rejects', async () => {
    const request = mock.fn(async () => 'ok');
    const onValueChange = mock.fn();
    const { container } = await render(<Upload request={request} value={[]} onValueChange={onValueChange} />);
    await choose(container, text());
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(container.querySelector('li')).toBeNull();
    expect(request).not.toHaveBeenCalled();
});

it('retains both completed rows when a controlled owner receives concurrent updates', async () => {
    const request = mock.fn(async () => 'ok');
    const Owner = () => {
        const [files, setFiles] = useState<UploadFile[]>([]);
        return <Upload multiple value={files} onValueChange={setFiles} request={request} />;
    };
    const { container } = await render(<Owner />);
    await choose(container, text(), text('second.txt'));
    await waitFor(() => expect(container.querySelectorAll('li[data-status=success]').length).toBe(2));
    expect(request).toHaveBeenCalledTimes(2);
});

it('starts manually, preserves focus and siblings on progress, then cancels or retries', async () => {
    const requests: (UploadRequestOptions & PromiseWithResolvers<string>)[] = [];
    const request = (options: UploadRequestOptions) => {
        const pending = Promise.withResolvers<string>();
        requests.push({ ...pending, ...options });
        return pending.promise;
    };
    const { container } = await render(<Upload multiple request={request} autoUpload={false} />);
    await choose(container, text(), text('other.txt'));
    expect(requests.length).toBe(0);
    const other = screen.getByRole('button', { name: '上传 other.txt' });
    await fireEvent.click(screen.getByRole('button', { name: '上传 notes.txt' }));
    const pause = screen.getByRole('button', { name: '暂停 notes.txt' });
    pause.focus();
    flushSync(() => requests[0].onProgress(53));
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('53');
    expect(screen.getByRole('button', { name: '上传 other.txt' })).toBe(other);
    expect(document.activeElement).toBe(pause);
    await fireEvent.click(screen.getByRole('button', { name: '取消 notes.txt' }));
    expect(requests[0].signal.aborted).toBe(true);
    await fireEvent.click(screen.getByRole('button', { name: '重试 notes.txt' }));
    requests[1].resolve('done');
    await waitFor(() => expect(container.textContent).toContain('已上传'));
    expect(container.querySelector('li[data-status=success]')).toBeTruthy();
});

it('revokes the preview URL on replacement, removal and unmount', async () => {
    const created: string[] = [];
    const revoked: string[] = [];
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = () => {
        const url = 'blob:' + created.length;
        created.push(url);
        return url;
    };
    URL.revokeObjectURL = url => { revoked.push(url); };
    try {
        const view = await render(<Upload preview />);
        const image = new File(['data'], 'sample.png', { type: 'image/png' });
        await choose(view.container, image);
        expect(view.container.querySelector('img')?.getAttribute('src')).toBe('blob:0');
        await choose(view.container, image);
        expect(revoked).toEqual(['blob:0']);
        await fireEvent.click(screen.getByRole('button', { name: '移除 sample.png' }));
        expect(revoked).toEqual(['blob:0', 'blob:1']);
        await choose(view.container, image);
        await view.unmount();
        expect(revoked).toEqual(created);
    } finally {
        URL.createObjectURL = originalCreate;
        URL.revokeObjectURL = originalRevoke;
    }
});
