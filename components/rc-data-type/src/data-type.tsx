import { createContext, useContext } from '@crab-dev/aot-dom';
import type { DataTypeItem, DataTypeProps, DataTypeRegistry } from './types.js';

const empty = new Map<string, DataTypeItem>();
const Registry = createContext<DataTypeRegistry>({ entries: empty, get: () => undefined });

/** 在组件初始化时取得当前作用域，读取时解析最新配置。 */
export function useDataTypes<T = unknown>(): DataTypeRegistry<T> {
    return useContext(Registry) as DataTypeRegistry<T>;
}

export default function DataType<T>(props: DataTypeProps<T>) {
    const parent = useDataTypes<T>();
    let previous: readonly DataTypeItem<T>[] | undefined;
    let inherited: ReadonlyMap<string, DataTypeItem<T>> | undefined;
    let entries = new Map<string, DataTypeItem<T>>();
    const registry: DataTypeRegistry<T> = {
        get entries() {
            const types = props.types;
            const outer = parent.entries;
            if (types !== previous || inherited !== outer) {
                const next = new Map<string, DataTypeItem<T>>();
                for (const item of types) {
                    if (next.has(item.name)) throw new Error('Duplicate data type: ' + item.name);
                    next.set(item.name, item);
                }
                for (const [name, item] of outer) {
                    if (!next.has(name)) next.set(name, item);
                }
                previous = types;
                inherited = outer;
                entries = next;
            }
            return entries;
        },
        get: name => registry.entries.get(name),
    };
    return <Registry.Provider value={registry as DataTypeRegistry}>{props.children}</Registry.Provider>;
}
