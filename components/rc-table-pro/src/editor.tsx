import Select from "@crab-dev/rc-select";
import LineEdit from "@crab-dev/rc-line-edit";
import type { ProtocolColumnType } from "./types.js";
import type { Dictionaries, DictionaryEntry } from "./dictionaries.js";
import { bind, useState, type Child } from '@crab-dev/aot-dom';
import type { ColumnType, Row } from '@crab-dev/rc-table';
import type { DataTypeItem } from '@crab-dev/rc-data-type';
import type { TableDataType } from './types.js';

export function createEditor<T extends Row>(
    editor: DataTypeItem['editor'],
    read: (data: unknown) => unknown,
    table?: TableDataType<T>,
    props?: Record<string, unknown>,
    optionsFor?: (row: T) => DictionaryEntry,
): ColumnType<T>['editRender'] {
    const Editor = editor as (props: Record<string, unknown>) => Child;
    const defaults = { ...table?.props, ...props };
    type Context = Parameters<NonNullable<ColumnType<T>['editRender']>>[0];

    function Field({ context }: { context: Context }) {
        // Keep cell drafts local so typing does not remount the editor and lose focus.
        const [draft, setDraft] = useState<unknown>(() => context.editorValue ?? read(context.row.dataRef));
        const change = (next: unknown) => {
            setDraft(() => next);
            if (!context.onCommit) context.onEditorValueChange(next);
        };
        let cancelled = false;
        const control = {
            ...defaults,
            ref: context.onCommit ? (node: HTMLElement) => {
                queueMicrotask(() => { if (node?.isConnected) node.focus?.(); });
            } : undefined,
            disabled: context.saving || defaults.disabled,
            onKeyDown(event: KeyboardEvent) {
                if (event.key !== 'Escape' || event.isComposing) return;
                cancelled = true;
                event.stopPropagation();
                context.onCancel?.();
            },
            onBlur() {
                if (!cancelled) context.onCommit?.(draft);
            },
        };
        if (optionsFor) {
            const entry = optionsFor(context.row);
            const options = bind(() => entry.options().map(item => ({ ...item, value: String(item.value) })), () => [entry.options()]);
            function choose(key: string | null) {
                const option = entry.options().find(item => String(item.value) === key);
                if (option?.disabled) return;
                const next = option?.value ?? null;
                change(next);
                context.onCommit?.(next);
            }
            return <Editor {...control} onBlur={undefined} value={draft == null ? null : String(draft)}
                {...{ get options() { return options(); } }}
                errorText={entry.error() || context.error} onValueChange={choose}
                onOpenChange={(open: boolean) => { if (!open && context.onCommit) context.onCancel?.(); }} />;
        }
        return table?.binding === 'checked'
            ? <Editor {...control} checked={draft} onCheckedChange={change} />
            : <Editor {...control} value={draft} onValueChange={change} />;
    }
    return context => <Field context={context} />;
}

export function filterFor<T extends Row>(column: ProtocolColumnType, cache?: Dictionaries): NonNullable<ColumnType<T>["filterEditor"]> {
    const { dict, title, filterable } = column;
    return ({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) => {
        if (dict && cache) {
            const entry = cache.read(dict, {});
            const options = bind(() => entry.options().map(item => ({ value: String(item.value), label: item.label })), () => [entry.options()]);
            return <Select aria-label={title} allowClear value={value || null} onValueChange={(v: string | null) => onValueChange(v ?? '')}
                {...{ get options() { return options(); } }} />;
        }
        return <LineEdit aria-label={title} value={value} onValueChange={onValueChange}
            placeholder={typeof filterable === 'object' ? filterable.placeholder : undefined} />;
    };
}
