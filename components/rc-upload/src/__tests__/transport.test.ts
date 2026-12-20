import { afterEach, expect, it, mock } from '@crab-dev/wake/test';
import { multipart } from '../transport.js';

const original = globalThis.XMLHttpRequest;
afterEach(() => {
    Object.defineProperty(globalThis, 'XMLHttpRequest', { value: original, configurable: true, writable: true });
});

function capture() {
    const open = mock.fn();
    const bodies: FormData[] = [];
    const send = (body: FormData) => { bodies.push(body); };
    const abort = mock.fn(() => { xhr.dispatchEvent(new Event('abort')); });
    const xhr = Object.assign(new EventTarget(), { open, send, abort, upload: new EventTarget() });
    Object.defineProperty(globalThis, 'XMLHttpRequest', {
        value: function () { return xhr; }, configurable: true, writable: true,
    });
    const controller = new AbortController();
    const onProgress = mock.fn();
    const file = new File(['hello'], 'notes.txt');
    const result = multipart('/files', 'document')({ file, onProgress, signal: controller.signal });
    return { open, bodies, abort, file, onProgress, controller, result, xhr };
}

it('posts the named file and reports progress and the response', async () => {
    const { open, bodies, onProgress, controller, xhr, abort, result } = capture();
    expect(open).toHaveBeenCalledWith('POST', '/files');
    const body = bodies[0];
    expect(body instanceof FormData && body.get('document')).toBeTruthy();
    const event = Object.assign(new Event('progress'), { loaded: 1, total: 2, lengthComputable: true });
    xhr.upload.dispatchEvent(event);
    expect(onProgress).toHaveBeenCalledWith(50);
    Object.defineProperties(xhr, { status: { value: 201 }, response: { value: 'accepted' } });
    xhr.dispatchEvent(new Event('load'));
    expect(await result).toBe('accepted');
    controller.abort();
    expect(abort).not.toHaveBeenCalled();
});

it('aborts an active connection', async () => {
    const { abort, controller, result } = capture();
    controller.abort();
    await expect(result).rejects.toBeDefined();
    expect(abort).toHaveBeenCalledTimes(1);
});

it('treats HTTP errors as failure', async () => {
    const { xhr, result } = capture();
    Object.defineProperty(xhr, 'status', { value: 413 });
    xhr.dispatchEvent(new Event('load'));
    await expect(result).rejects.toThrow('HTTP 413');
});
