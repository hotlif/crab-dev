import type { Key } from '@crab-dev/aot-dom';
import type { Row, RowPosition } from '@crab-dev/rc-table';
import type { TableQuery, TableRemoteRows, TableServices } from '../../types.js';

export const tableBinding: unique symbol = Symbol('TablePro.dataSource');

export interface BlockSource<T extends Row> {
    readonly [tableBinding]: 'blocks';
    readonly blocks: TableRemoteRows<T>;
}

export interface DataResult<T> {
    summary?: Readonly<Record<string, string | number | null>>;
    data: readonly T[];
    total?: number;
}

export type DataSnapshot<T> = readonly T[] | DataResult<T> | { rows: readonly T[]; total: number; summary?: DataResult<T>["summary"] };
export type DataRequest<T, Q = void> = (params: Q, signal: AbortSignal) => Promise<DataSnapshot<T>>;
export type DefaultKey<T> = T extends { id: infer K extends Key } ? K : Key;
export type RowKey<T, K extends Key> = (row: T) => K;

export interface SubscribeContext<T, Q = void, K extends Key = DefaultKey<T>> {
    readonly params: Q | undefined;
    readonly signal: AbortSignal;
    insert(row: T, position?: RowPosition<K>): void;
    update(id: K, changes: Partial<T>): void;
    remove(id: K): void;
    replace(result: DataSnapshot<T>): void;
    refresh?(): Promise<void>;
}

export type DataSubscribe<T, Q = void, K extends Key = DefaultKey<T>> =
    (context: SubscribeContext<T, Q, K>) => void | (() => void);

export interface DataWrites<T, K extends Key, C, U> {
    insert(data: C, position?: RowPosition<K>): Promise<T>;
    move(id: K, position: RowPosition<K>): Promise<void>;
    update(id: K, changes: U): Promise<T>;
    remove(id: K): Promise<void>;
}

export type DataSourceAdapter<T, Q = void, K extends Key = DefaultKey<T>, C = T, U = Partial<T>> =
    TableServices & Partial<DataWrites<T, K, C, U>> & (
        | { query: DataRequest<T, Q>; subscribe?: DataSubscribe<T, Q, K> }
        | { query?: never; subscribe: DataSubscribe<T, Q, K> }
    );

export type DataSourceInput<T, Q = void, K extends Key = DefaultKey<T>, C = T, U = Partial<T>> =
    readonly T[] | DataRequest<T, Q> | DataSourceAdapter<T, Q, K, C, U>;

export interface TableLoad {
    background?: boolean;
    controller: AbortController;
    params: TableQuery;
    correctPage?: (page: number) => void;
}

export interface DataState<T> {
    readonly [tableBinding]: {
        readonly rows: T[];
        readonly services?: TableServices;
        readonly move?: (id: Key, position: RowPosition) => Promise<void>;
        readonly moving?: boolean;
        readonly local?: boolean;
        readonly summary: DataResult<T>['summary'];
        load(query: TableLoad): Promise<void>;
    };
    readonly data: readonly T[];
    readonly total: number;
    readonly loading: boolean;
    readonly error: Error | null;
    replace(result: DataSnapshot<T>): void;
}

export interface DataQuery<Q> {
    /** 省略参数时复用最近一次查询条件。 */
    query(params?: Q): Promise<void>;
}

export type DataSource<T, Q = void, K extends Key = DefaultKey<T>, C = T, U = Partial<T>> =
    DataState<T> & DataQuery<Q> & DataWrites<T, K, C, U>;
