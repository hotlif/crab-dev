import { useCell, useEffect } from '@crab-dev/aot-dom';
import { sourceBinding, type FormDataSource, type FormDataSourceOptions } from './types.js';

export function useFormDataSource<T extends object>(options: FormDataSourceOptions<T> = {}): FormDataSource<T> {
    const [loading, setLoading] = useCell(false);
    const [saving, setSaving] = useCell(false);
    const [error, setError] = useCell<Error | null>(null);
    let request: AbortController | undefined;
    let onQuery: (() => void) | undefined;
    let onRecord: ((record: T) => void) | undefined;

    function cancel() {
        request?.abort();
        request = undefined;
        setLoading(false);
        setSaving(false);
        setError(null);
    }

    async function run(values?: T): Promise<T | undefined> {
        const query = options.query;
        if (values === undefined) {
            if (!query) return;
            onQuery?.();
        } else if (request) return;
        cancel();
        const current = new AbortController();
        request = current;
        const busy = values === undefined ? setLoading : setSaving;
        busy(true);
        try {
            const record = values === undefined
                ? await query!(current.signal)
                : await options.save?.(values, current.signal) ?? values;
            if (current.signal.aborted) return;
            onRecord?.(record);
            return record;
        } catch (reason) {
            if (!current.signal.aborted) setError(reason instanceof Error ? reason : new Error(String(reason)));
            return undefined;
        } finally {
            if (current === request) {
                request = undefined;
                busy(false);
            }
        }
    }

    useEffect(() => cancel, []);
    return {
        get loading() { return loading(); },
        get saving() { return saving(); },
        get error() { return error(); },
        query: () => run(),
        save: values => run(values),
        [sourceBinding]: {
            cancel,
            connect(start, apply) {
                onQuery = start;
                onRecord = apply;
                void run();
                return () => {
                    cancel();
                    onQuery = undefined;
                    onRecord = undefined;
                };
            },
        },
    };
}
