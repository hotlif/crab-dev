import { expect, it } from '@crab-dev/wake/test';
import { createUploadQueue } from '../queue.js';
import type { UploadFile, UploadRequestOptions } from '../types.js';

const file = (id: string): UploadFile => ({ id, file: new File(['a'], id), status: 'uploading', percent: 0 });

function setup() {
    const requests: (UploadRequestOptions & PromiseWithResolvers<string>)[] = [];
    const updates: UploadFile[] = [];
    const queue = createUploadQueue(row => updates.push(row));
    const request = (options: UploadRequestOptions) => {
        const pending = Promise.withResolvers<string>();
        requests.push({ ...pending, ...options });
        return pending.promise;
    };
    return { requests, updates, queue, request };
}

it('limits concurrent uploads and ignores late progress or success from removed files', async () => {
    const { requests, updates, queue, request } = setup();
    const a = file('a');
    const b = file('b');
    queue.sync([a, b], request, 1);
    expect(requests.length).toBe(1);
    requests[0].onProgress(42.4);
    requests[0].onProgress(42.1);
    requests[0].onProgress(NaN);
    requests[0].onProgress(100);
    expect(updates.map(row => row.percent)).toEqual([42, 99]);
    queue.sync([b], request, 1);
    expect(requests[0].signal.aborted).toBe(true);
    expect(requests[1].file).toBe(b.file);
    requests[0].resolve('stale');
    requests[1].resolve('saved');
    await Promise.resolve();
    requests[0].onProgress(60);
    expect(updates.length).toBe(3);
    expect(updates[2]).toEqual({ ...b, percent: 100, status: 'success', response: 'saved' });
});

it('restarts a replacement, preserves failures and aborts pending requests on clear', async () => {
    const { requests, updates, queue, request } = setup();
    const a = file('a');
    const b = file('b');
    queue.sync([a, b], request);
    queue.sync([file('a'), b], request);
    expect(requests.length).toBe(3);
    expect(requests[0].signal.aborted).toBe(true);
    expect(requests[1].signal.aborted).toBe(false);
    requests[0].reject(new Error('stale'));
    requests[2].reject(new Error('unavailable'));
    await Promise.resolve();
    expect(updates.map(row => [row.status, row.error])).toEqual([['error', 'unavailable']]);
    queue.clear();
    expect(requests[1].signal.aborted).toBe(true);
    expect(requests[2].signal.aborted).toBe(false);
    requests[1].onProgress(10);
    expect(updates.length).toBe(1);
});
