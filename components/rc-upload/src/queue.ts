import type { UploadFile, UploadRequest } from './types.js';

interface Job {
    file: File;
    controller: AbortController;
    settled: boolean;
}

/** Only start transfers accepted by the owner. A completed job stays associated
 * with its row until the owner reflects the result, even in controlled mode. */
export function createUploadQueue(update: (row: UploadFile) => void) {
    const jobs = new Map<string, Job>();

    async function transfer(row: UploadFile, request: UploadRequest) {
        const { file, id } = row;
        const job = { file, controller: new AbortController(), settled: false };
        const { signal } = job.controller;
        jobs.set(id, job);
        let percent = 0;
        const onProgress = (value: number) => {
            if (signal.aborted || job.settled || !Number.isFinite(value)) return;
            const next = Math.min(99, Math.round(value));
            if (next <= percent) return;
            percent = next;
            update({ id, file, percent, status: 'uploading' });
        };
        let result: UploadFile;
        try {
            const response = await request({ file, signal, onProgress });
            result = { id, file, status: 'success', percent: 100, response };
        } catch (error) {
            result = { id, file, status: 'error', percent, error: error instanceof Error ? error.message : undefined };
        }
        job.settled = true;
        if (!signal.aborted) update(result);
    }

    function clear() {
        for (const job of jobs.values()) if (!job.settled) job.controller.abort();
        jobs.clear();
    }

    function sync(rows: readonly UploadFile[], request: UploadRequest | undefined, concurrency = 3) {
        if (!request) return clear();
        const pending = new Map<string, UploadFile>();
        for (const row of rows) if (row.status === 'uploading') pending.set(row.id, row);
        let capacity = Number.isFinite(concurrency) ? Math.max(1, Math.floor(concurrency)) : 3;
        for (const [id, job] of jobs) {
            if (pending.get(id)?.file !== job.file) {
                jobs.delete(id);
                if (!job.settled) job.controller.abort();
            } else {
                pending.delete(id);
                if (!job.settled) capacity--;
            }
        }
        for (const row of pending.values()) {
            if (capacity-- <= 0) break;
            void transfer(row, request);
        }
    }

    return { sync, clear };
}
