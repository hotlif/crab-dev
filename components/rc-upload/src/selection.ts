import type { UploadProps, UploadRejection } from './types.js';

function matches(file: File, rule: string) {
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
}

export function selectFiles(files: readonly File[], options: UploadProps, count: number) {
    const rules = options.accept?.toLowerCase().split(',').map(rule => rule.trim()).filter(Boolean);
    const limit = options.maxCount ?? Infinity;
    const remaining = options.multiple || options.directory ? limit - count : Math.min(1, limit);
    const accepted: File[] = [];
    const rejected: UploadRejection[] = [];
    for (const file of files) {
        if (rules?.length && !rules.some(rule => matches(file, rule))) {
            rejected.push({ file, reason: 'type' });
        } else if (options.maxSize !== undefined && file.size > options.maxSize) {
            rejected.push({ file, reason: 'size' });
        } else if (accepted.length >= remaining) {
            rejected.push({ file, reason: 'count' });
        } else {
            accepted.push(file);
        }
    }
    return { accepted, rejected };
}
