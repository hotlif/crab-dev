import DataType from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import { expect, it } from '@crab-dev/wake/test';
import { render, renderHook, waitFor } from '@crab-dev/wake/test/dom';
import TreePro, { useTreePro, useTreeDataSource, type TreeRecord, type TreeProInstance } from '../index.js';

const root = { id: 0, title: '研发', hasChildren: true };
const child = { id: 1, title: '支付', parentId: 0 };
const other = { id: 2, title: '渠道' };

it('loads only expanded branches, shares concurrent reads and caches empty results', async () => {
    const calls: unknown[] = [];
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>({
        query: async id => { calls.push(id); return id === null ? [root] : []; },
    }));
    const source = result.current;
    await source.load(null);
    await Promise.all([source.load(0), source.load(0)]);
    await source.load(0);
    expect(calls).toEqual([null, 0]);
});

it('isolates search paths, ignores stale responses and restores the cached tree', async () => {
    let finish!: (value: TreeRecord[]) => void;
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>({
        query: async () => [root, other],
        search: async term => term === '旧' ? new Promise<TreeRecord[]>(resolve => { finish = resolve; }) : [root, child],
    }));
    const source = result.current;
    await source.load(null);
    const pending = source.search('旧');
    await source.search('支付');
    finish([other]);
    await pending;
    expect(source.nodes).toEqual([root, child]);
    expect(await source.move(1, 0, 'before')).toBe(false);
    await source.search('');
    expect(source.nodes).toEqual([root, other]);
});

it('prevents cycles and persists sibling order only on success', async () => {
    let reject = true;
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>({
        query: async id => id === null ? [root, other] : [child],
        move: async move => {
            if (reject) throw new Error('denied');
            expect(move.parentId).toBe(null);
        },
    }));
    const source = result.current;
    await source.load(null);
    await source.load(0);
    expect(await source.move(0, 1, 'after')).toBe(false);
    expect(await source.move(2, 0, 'before')).toBe(false);
    expect(source.error?.message).toBe('denied');
    expect(source.nodes.map(n => n.id)).toEqual([0, 2, 1]);
    reject = false;
    expect(await source.move(2, 0, 'before')).toBe(true);
    expect(source.nodes.map(n => n.id)).toEqual([2, 0, 1]);
});

it('reveals search paths without fetching children and restores expansion', async () => {
    let tree!: TreeProInstance<TreeRecord>;
    function App() {
        tree = useTreePro();
        const source = useTreeDataSource<TreeRecord>({
            query: async id => id === null ? [root] : [child],
            search: async () => [root, child],
        });
        return <TreePro dataSource={source} tree={tree} height={180} />;
    }
    const view = await render(<App />);
    await waitFor(() => expect(tree.getNode(0)?.title).toBe("研发"));
    await waitFor(() => expect(view.container.textContent).toContain('研发'));
    await tree.search('支付');
    await waitFor(() => expect(view.container.textContent).toContain('支付'));
    await tree.search('');
    expect(tree.expandedKeys).toEqual([]);
    await tree.expand(0);
    expect(tree.getNode(1)?.title).toBe('支付');
    tree.select([1]);
    tree.check([1]);
    expect(tree.selectedKeys).toEqual([1]);
    expect(tree.checkedKeys).toEqual([1]);
});

it('loads the destination before appending, forgets removed branches and updates a record', async () => {
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>({
        query: async id => id == null ? [root, other] : [child],
        move: async () => {}, update: async () => {}, remove: async () => {},
    }));
    const data = result.current;
    await data.load(null);
    expect(await data.move(2, 0, 'inside')).toBe(true);
    expect(data.nodes.filter(row => row.parentId === 0).map(row => row.id)).toEqual([1, 2]);
    expect(await data.update({ ...child, title: '结算' })).toBe(true);
    expect(data.get(1)?.title).toBe('结算');
    expect(await data.remove(0)).toBe(true);
    expect(data.nodes.length).toBe(0);
});

it('rejects invalid search paths and retries failed lazy loads', async () => {
    let attempts = 0;
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>({
        query: async id => {
            if (id == null) return [root];
            if (!attempts++) throw new Error('offline');
            return [child];
        },
        search: async term => term === 'cycle' ? [{ ...child, parentId: 1 }] : [child],
    }));
    const data = result.current;
    await data.load(null);
    expect(await data.load(0)).toBe(false);
    expect(data.error?.message).toBe('offline');
    expect(await data.load(0)).toBe(true);
    expect(await data.search('cycle')).toBe(false);
    expect(await data.search('orphan')).toBe(false);
    await data.search('');
    expect(data.get(1)?.title).toBe(child.title);
});

it('supports local JSON search, insert, duplicate protection and disabled nodes', async () => {
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>([root, { ...other, disabled: true }]));
    const data = result.current;
    await data.load(null);
    expect(await data.insert(child)).toBe(true);
    expect(await data.insert(child)).toBe(false);
    expect(await data.move(1, 2, 'before')).toBe(false);
    await data.search('支付');
    expect(data.nodes.map(row => row.id)).toEqual([0, 1]);
    await data.search('');
    expect(await data.remove(2)).toBe(false);
});

it('resets the expansion after reload and loads a previously expanded branch again', async () => {
    let tree!: TreeProInstance;
    let data!: import('../index.js').TreeDataSource;
    function App() {
        tree = useTreePro();
        data = useTreeDataSource<TreeRecord>({ query: async id => id == null ? [root] : [child] });
        return <TreePro tree={tree} dataSource={data} />;
    }
    await render(<App />);
    expect(await tree.locate([0, 1])).toBe(true);
    await data.reload();
    expect(tree.expandedKeys).toEqual([]);
    expect(tree.selectedKeys).toEqual([]);
    expect(await tree.locate([0, 1])).toBe(true);
    expect(tree.selectedKeys).toEqual([1]);
});

it('does not invalidate a drop while hovering a lazily loading folder', async () => {
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>({
        query: async id => id == null ? [root, other] : [child],
        move: async () => {},
    }));
    const data = result.current;
    await data.load(null);
    const loading = data.load(0);
    expect(data.canMove(2, 0, 'inside')).toBe(true);
    expect(await data.move(2, 0, 'inside')).toBe(true);
    await loading;
    expect(data.get(2)?.parentId).toBe(0);
});

it('validates a deep reverse-order path without recursion', async () => {
    const nodes = Array.from({ length: 25000 }, (_, i) => ({ id: i, title: String(i), parentId: i ? i - 1 : null })).reverse();
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>(nodes));
    expect(result.current.get(24999)?.parentId).toBe(24998);
    expect(result.current.get(0)?.id).toBe(0);
});

it('renders custom titles only for visible tree records', async () => {
    const rendered = new Set<string | number>();
    const rows = Array.from({ length: 1000 }, (_, id) => ({ id, title: 'Item ' + id, dataType: 'label' }));
    function App() {
        const source = useTreeDataSource(rows);
        return <DataType types={[{ name: 'label', editor: LineEdit, extensions: { tree: {
            render(row) { rendered.add(row.id); return 'Title ' + row.title; },
        } } }]}>
            <TreePro dataSource={source} height={180} />
        </DataType>;
    }
    const view = await render(<App />);
    await waitFor(() => expect(view.container.textContent).toContain('Title Item 0'));
    expect(rendered.size).toBeLessThan(30);
});

it('keeps already available local records writable during reload without a phantom request', async () => {
    const { result } = await renderHook(() => useTreeDataSource<TreeRecord>([root, other]));
    const source = result.current;
    const done = source.reload();
    expect(source.pending(null)).toBe(false);
    expect(source.loading).toBe(false);
    expect(source.writable).toBe(true);
    expect(await done).toBe(true);
    expect(source.nodes).toEqual([root, other]);
});
