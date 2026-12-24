import { useTableDataSource, type DataResult, type DataSourceAdapter } from '../index.js';

type Row = { id: number; name: string };
type Params = { page: number };
const query = async (_params: Params): Promise<DataResult<Row>> => ({ data: [] });
const userApi = {
    query,
    insert: async ({ name }: { name: string }) => ({ id: 1, name }),
    update: async (id: number, changes: { name: string }) => ({ id, ...changes }),
} satisfies DataSourceAdapter<Row, Params, number, { name: string }, { name: string }>;

export function useTableDataSourceContracts() {
    const users = useTableDataSource(userApi);
    users.query({ page: 1 });
    users.query();
    users.insert({ name: 'Ann' });
    users.update(1, { name: 'Ann' });
    // @ts-expect-error Query retains the argument type of the API.
    users.query({ page: 'first' });
    // @ts-expect-error Missing required creation fields.
    users.insert({});
    // @ts-expect-error Update uses the exact API payload.
    users.update(1, {});
    // @ts-expect-error The key is numeric.
    users.update('1', { name: 'Ann' });
    // @ts-expect-error No delete endpoint was registered.
    users.remove(1);
    const read = useTableDataSource(query);
    // @ts-expect-error Query-only sources cannot write.
    read.insert({ name: 'Bob' });
    // @ts-expect-error Neither id nor a selector was supplied.
    useTableDataSource([{ code: 'x' }]);
    const local = useTableDataSource([{ code: 'x', count: 1 }], row => row.code);
    local.update('x', { count: 2 });
    // @ts-expect-error Local insert needs a full row.
    local.insert({ code: 'y' });
    // @ts-expect-error Invalid key selector.
    useTableDataSource([{ code: 'x' }], row => row.missing);
    // @ts-expect-error Remote sources must provide query or subscribe.
    useTableDataSource({ remove: async (_id: number) => {} });
    const stream = useTableDataSource<Row>({ subscribe: ({ insert }) => insert({ id: 1, name: 'A' }) });
    // @ts-expect-error Push-only sources have no query.
    stream.query();
    return { users, read, local, stream };
}
