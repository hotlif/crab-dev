import { canEdit, checkRules, aggregate } from "./protocol.js";
import type { Dictionaries } from "./dictionaries.js";
import { filterFor } from "./editor.js";
import type { DataTypeRegistry } from '@crab-dev/rc-data-type';
import { getDataValueAccessor } from '@crab-dev/rc-table';
import { createEditor } from './editor.js';
import type { ColumnType, Row } from "@crab-dev/rc-table";
import type { TableDataResult, ProtocolColumnType} from "./types.js";

export function positiveInteger(value: number | undefined, fallback: number): number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

export function columnsWithSummary<T extends Row>(columns: ColumnType<T>[], summary: TableDataResult<T>['summary']): ColumnType<T>[] {
    if (!summary) return columns;
    return columns.map(col => col.children ? { ...col, children: columnsWithSummary(col.children, summary) }
        : { ...col, summaryRender: () => summary[col.name] ?? null });
}

export const transformColumns = <T extends Row>(
    columns: ProtocolColumnType[],
    registry: DataTypeRegistry<T>,
    readOnly: boolean,
    cache?: Dictionaries,
): ColumnType<T>[] => columns.map(element => {
    const { dataType, editable: legacy, props, children, edit, dict, summary, compute, filterable, minWidth, maxWidth, ...column } = element;
    const item = registry.get(dataType ?? '');
    const table = item?.extensions?.table;
    const render = table?.render;
    const read = getDataValueAccessor(element.name).get;
    const editable = !readOnly && (edit ?? legacy) && !compute && !children && item;
    const config = typeof edit === 'object' ? edit : undefined;
    const optionsFor = dict && cache ? (row: T) => cache.read(dict, row.dataRef) : undefined;
    const label = (row: T) => {
        const value = read(row.dataRef);
        const entry = optionsFor?.(row);
        return entry?.error() || entry?.options().find(o => o.value === value)?.label || String(value ?? '');
    };
    const parse = (text: string, row: T) => {
        const option = optionsFor?.(row).options().find(o => o.label === text || String(o.value) === text);
        if (!option || option.disabled) throw new Error('无效的字典选项 ' + text);
        return option.value;
    };
    return {
        ...column,
        width: column.width == null ? undefined : Math.min(maxWidth ?? Infinity, Math.max(minWidth ?? 0, column.width)),
        filterable: typeof filterable === 'object' ? true : filterable,
        render: render ? context => render({ ...context, value: read(context.row.dataRef) })
            : optionsFor ? context => () => label(context.row) : undefined,
        canEdit: editable ? row => canEdit(element, row) : undefined,
        editRender: editable ? table?.editRender ?? createEditor(item.editor, read, table, { ...props, ...config?.props }, optionsFor) : undefined,
        parsePaste: editable ? table?.parsePaste ?? (optionsFor ? parse : undefined) : undefined,
        validatePaste: editable ? (value, row) => table?.validatePaste?.(value, row) ?? checkRules(config?.rules ?? [], value, row.dataRef) : undefined,
        filterEditor: table?.filterEditor ?? (filterable ? filterFor<T>(element, cache) : undefined),
        getSearchText: table?.getSearchText ?? (optionsFor ? label : undefined),
        summaryRender: summary ? ({ rows }) => aggregate(summary, rows.map(row => read(row.dataRef))) : table?.summaryRender,
        children: children && transformColumns(children, registry, readOnly, cache),
    };
});
