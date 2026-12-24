import { empty, read } from './protocol.js';
import { validateOptions } from './schema.js';
import type { Dictionary, DictionaryOption, TableServices } from './types.js';

export interface DictionaryEntry {
    ready: Promise<void>;
    options(): DictionaryOption[];
    error(): string;
}
export function createDictionaries(services: TableServices, track: () => void = () => {}, publish: () => void = () => {}): Dictionaries {
    const cache = new Map<string, DictionaryEntry>();
    const controller = new AbortController();
    const { signal } = controller;
    function lookup(dict: Dictionary, data: unknown): DictionaryEntry {
        if (Array.isArray(dict)) return { options: () => dict, ready: Promise.resolve(), error: () => '' };
        const { name, params = {} } = typeof dict === 'string' ? { name: dict } : dict;
        const args = Object.fromEntries(Object.keys(params).sort().map(key => {
            const ref = params[key];
            return [key, ref && typeof ref === 'object' ? read(data, ref.field) : ref];
        }));
        if (Object.values(args).some(empty) || signal.aborted) return { options: () => [], ready: Promise.resolve(), error: () => '' };
        const key = JSON.stringify([name, args]);
        const previous = cache.get(key);
        if (previous) return previous;
        let options: DictionaryOption[] = [];
        let error = '';
        const ready = Promise.resolve().then(async () => {
            if (signal.aborted) return;
            if (!services.dict) throw new Error('缺少字典接口 ' + name);
            const records = await services.dict({ name, params: args }, signal);
            validateOptions(records);
            options = records;
        }).catch(reason => { error = reason instanceof Error ? reason.message : String(reason); })
            .finally(() => { if (!signal.aborted) publish(); });
        const entry = { ready, options() { track(); return options; }, error() { track(); return error; } };
        cache.set(key, entry);
        return entry;
    }
    return { read: lookup, dispose() { controller.abort(); cache.clear(); } };
}
export interface Dictionaries {
    read(dict: Dictionary, data: unknown): DictionaryEntry;
    dispose(): void;
}
