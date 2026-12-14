import type { TableProProps } from '../table.js';
import type { Row, SortColumn } from '@crab-dev/rc-table';

export function verifyTableProStateContract(sortColumns: SortColumn[] | undefined): TableProProps<Row>[] {
    const data = { fetchColumns: async () => [], request: async () => ({ rows: [], total: 0 }) };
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
    const data = { fetchColumns: async () => [], remoteRows: { request: async () => ({ rows: [], total: 0 }) } };
    const valid: TableProProps<Row> = { ...data, sortMode: 'server' };
    // @ts-expect-error Each table has one data source.
    const pagedRequest: TableProProps<Row> = { ...data, request: async () => ({ rows: [], total: 0 }) };
    // @ts-expect-error A global sort must be performed by the remote data source.
    const clientSort: TableProProps<Row> = { ...data, sortMode: 'client' };
    // @ts-expect-error Pagination cannot coexist with a viewport-based source.
    const pagination: TableProProps<Row> = { ...data, pagination: {} };
    return [valid, pagedRequest, clientSort, pagination];
}
