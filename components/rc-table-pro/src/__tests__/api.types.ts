import { useTableDataSource } from '../hooks/useTableDataSource/index.js';
import type { TableProProps } from '../table.js';
import type { Row, SortColumn } from '@crab-dev/rc-table';

export function verifyTableProStateContract(sortColumns: SortColumn[] | undefined): TableProProps<Row>[] {
    const data = { columns: async () => [], dataSource: useTableDataSource<Row>([]) };
    const readOnly: TableProProps<Row> = { ...data, sortColumns: [] };
    const forwarding: TableProProps<Row> = { ...data, sortColumns, smoothWheel: true, animateSort: false };
    const initial: TableProProps<Row> = { ...data, defaultSortColumns: [] };
    // @ts-expect-error TablePro shares Table's sorting state/default exclusion.
    const sorting: TableProProps<Row> = { ...data, sortColumns: [], defaultSortColumns: [] };
    // @ts-expect-error Controlled grouping excludes the default expansion strategy.
    const grouping: TableProProps<Row> = { ...data, expandedGroupIds: new Set(), defaultExpandAll: true };
    return [readOnly, forwarding, initial, sorting, grouping];
}

export function verifyRemoteDataContract(): TableProProps<Row>[] {
    const data = { columns: [], dataSource: useTableDataSource<Row>({ blocks: { request: async () => ({ rows: [], total: 0 }) } }) };
    const valid: TableProProps<Row> = { ...data, sortMode: 'server' };
    // @ts-expect-error Each table has one data source.
    const pagedRequest: TableProProps<Row> = { ...data, request: async () => ({ rows: [], total: 0 }) };
    // @ts-expect-error A global sort must be performed by the remote data source.
    const clientSort: TableProProps<Row> = { ...data, sortMode: 'client' };
    // @ts-expect-error Pagination cannot coexist with a viewport-based source.
    const pagination: TableProProps<Row> = { ...data, pagination: {} };
    return [valid, pagedRequest, clientSort, pagination];
}

export function verifyColumnSource(): TableProProps<Row>[] {
    const dataSource = useTableDataSource<Row>([]);
    const paged = useTableDataSource(async ({ page, pageSize, signal }) => {
        signal.throwIfAborted();
        return { rows: [{ id: page * pageSize, dataRef: null }], total: 100 };
    });
    const dynamic: TableProProps<Row> = { columns: async () => [], dataSource: paged, pagination: {} };
    const fixed: TableProProps<Row> = { columns: [], dataSource };
    // @ts-expect-error Removed column loader prop.
    const duplicate: TableProProps<Row> = { columns: [], fetchColumns: async () => [], dataSource };
    // @ts-expect-error A plain function is not a hook result.
    const raw: TableProProps<Row> = { columns: [], dataSource: async () => [] };
    // @ts-expect-error A plain object cannot impersonate the source.
    const fake: TableProProps<Row> = { columns: [], dataSource: { data: [], total: 0 } };
    // @ts-expect-error The table supplies TableQuery, never a custom scalar.
    const wrong: TableProProps<Row> = { columns: [], dataSource: useTableDataSource(async (_id: number): Promise<Row[]> => []) };
    // @ts-expect-error Removed fetchData prop.
    const legacy: TableProProps<Row> = { columns: [], dataSource, fetchData: async () => [] };
    // @ts-expect-error Use a parent DataType.
    const loaders: TableProProps<Row> = { columns: [], dataSource, typeLoaders: [] };
    return [dynamic, fixed, duplicate, raw, fake, wrong, legacy, loaders];
}
