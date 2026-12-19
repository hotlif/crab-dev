import type { UploadFile, UploadProps } from '../types.js';

export function checkUploadTypes(files: readonly UploadFile[]): UploadProps[] {
    const controlled: UploadProps = {
        value: files,
        onValueChange(next, { reason }) {
            const keys: string[] = next.map(entry => entry.id);
            return { keys, reason };
        },
        request: async ({ file, signal, onProgress }) => {
            signal.throwIfAborted();
            onProgress(0);
            return file.name;
        },
    };
    const uncontrolled: UploadProps = { defaultValue: files, action: '/upload' };
    // @ts-expect-error A controlled value and an initial value cannot be specified together.
    const conflicting: UploadProps = { value: files, defaultValue: files };
    // @ts-expect-error A transfer must return a promise to signal its completion.
    const incomplete: UploadProps = { request: () => {} };
    // @ts-expect-error File size limits are bytes, not display strings.
    const wrongSize: UploadProps = { maxSize: '20 MB' };
    return [controlled, uncontrolled, conflicting, incomplete, wrongSize];
}
