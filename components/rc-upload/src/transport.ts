import type { UploadRequest } from './types.js';

/** Browser multipart encoding supplies its own boundary and reports bytes sent. */
export function multipart(action: string, name = 'file'): UploadRequest {
    return ({ file, signal, onProgress }) => {
        const xhr = new globalThis.XMLHttpRequest();
        const abort = () => xhr.abort();
        return new Promise<unknown>((resolve, reject) => {
            signal.throwIfAborted();
            const body = new FormData();
            body.append(name, file);
            xhr.open('POST', action);
            xhr.upload.addEventListener('progress', event => {
                if (event.lengthComputable && event.total) onProgress(100 * event.loaded / event.total);
            });
            xhr.addEventListener('load', () => {
                if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response);
                else reject(new Error(`HTTP ${xhr.status}`));
            });
            xhr.addEventListener('error', () => reject(new Error()));
            xhr.addEventListener('abort', () => reject(signal.reason));
            signal.addEventListener('abort', abort, { once: true });
            xhr.send(body);
        }).finally(() => signal.removeEventListener('abort', abort));
    };
}
