import { bind, useCell, useEffect, useRef, type Child, type Key } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import Tree, { LoadStateType, NodeEditStateType, NodeType, OverStateEnum, type Node, type TreeNodeId as Id } from '@crab-dev/rc-tree';
import { useDataTypes } from '@crab-dev/rc-data-type';
import LineEdit from '@crab-dev/rc-line-edit';
import { connectTree, type TreeProProps, type TreeRecord } from './types.js';
import { useTreePro } from './useTreePro.js';

const host = css`
    min-width: 0;
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
`;
const positions = { [OverStateEnum.UPWARD]: 'before', [OverStateEnum.DOWN]: 'after', [OverStateEnum.INSIDE]: 'inside' } as const;
const ids = (keys: Key[]) => keys.filter((key): key is Id => typeof key !== 'bigint');

export default function TreePro<T extends TreeRecord>(props: TreeProProps<T>) {
    const local = useTreePro<T>();
    const tree = () => props.tree ?? local;
    const data = () => props.dataSource;
    const registry = useDataTypes();
    const container = useRef<HTMLDivElement | null>(null);
    const [width, setWidth] = useCell(480);
    const [editing, edit] = useCell<Id | null>(null);
    const [text, setText] = useCell('');
    let timer: ReturnType<typeof setTimeout> | undefined;
    useEffect(() => tree()[connectTree](data()));
    useEffect(() => {
        clearTimeout(timer);
        setText(data().keyword);
        edit(null);
    });
    useEffect(() => {
        const node = container.current;
        if (!node) return;
        if (node.clientWidth) setWidth(node.clientWidth);
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(([entry]) => {
            setWidth(Math.max(1, Math.floor(entry.contentRect.width)));
        });
        observer?.observe(node);
        return () => {
            observer?.disconnect();
            clearTimeout(timer);
        };
    }, []);

    function search(value: string) {
        clearTimeout(timer);
        setText(value);
        if (!value.trim()) void tree().search('');
        else timer = setTimeout(() => void tree().search(value), props.searchDelay ?? 250);
    }
    const nodes = bind(() => {
        const source = data();
        const types = registry.entries;
        const index = new Map<Id, Node>();
        const records = source.nodes;
        const keyword = source.keyword;
        const editingId = editing();
        const rows = records.map((row): Node => {
            const node: Node = {
                id: row.id,
                parent: null,
                type: row.hasChildren && !keyword ? NodeType.FOLDER : NodeType.FILE,
                title: row.title,
                disabled: row.disabled,
                editState: editingId === row.id ? NodeEditStateType.UPDATE : undefined,
                loadState: !keyword && source.pending(row.id) ? LoadStateType.LOADING : LoadStateType.LOADING_COMPLETED,
            };
            // Tree reads titles when mounting a row. Avoid constructing editors
            // and custom content for the rest of a large or collapsed branch.
            const render = row.dataType && types.get(row.dataType)?.extensions?.tree?.render;
            if (render) Object.defineProperty(node, 'title', {
                enumerable: true, configurable: true, get: () => render(row),
            });
            index.set(row.id, node);
            return node;
        });
        records.forEach((row, i) => {
            if (row.parentId == null) return;
            const parent = index.get(row.parentId)!;
            parent.type = NodeType.FOLDER;
            rows[i].parent = parent;
        });
        return rows;
    }, () => [data(), data().nodes, data().keyword, data().pendingKeys, editing(), registry.entries]);

    return <div ref={container} className={host} aria-busy={data().loading || data().searching || data().saving}>
        {() => props.searchPlaceholder && <LineEdit allowClear value={text()} aria-label={props.searchPlaceholder}
            placeholder={props.searchPlaceholder} onValueChange={search} />}
        {() => data().error && <span role="alert">{data().error?.message}</span>}
        <Tree width={width()} height={props.height ?? 360} smoothWheel={props.smoothWheel ?? true}
            treeData={nodes} onTreeNodeChange={() => {}} showLine={props.showLine}
            selectedKeys={tree().selectedKeys} checkedKeys={tree().checkedKeys} checkable={props.checkable}
            expandedKeys={tree().expandedKeys}
            onSelectedKeysChange={keys => { tree().select(ids(keys)); props.onSelect?.(tree().selectedKeys); }}
            onCheckedKeysChange={keys => { tree().check(ids(keys)); props.onCheck?.(tree().checkedKeys); }}
            onExpandedKeysChange={(_, { node, expanded }) => {
                if (expanded) void tree().expand(node.id);
                else tree().collapse(node.id);
            }}
            draggable={!!props.draggable && data().writable && editing() == null}
            allowDrop={({ dragNode, targetNode, position }) => {
                const placement = positions[position];
                return data().canMove(dragNode.id, targetNode.id, placement)
                    && props.allowDrop?.(data().get(dragNode.id)!, data().get(targetNode.id)!, placement) !== false;
            }}
            onDragEnd={async (event, { overState }) => {
                if (!overState) return;
                const position = positions[overState.state];
                if (await data().move(event.active.id, overState.id, position) && position === 'inside') {
                    await tree().expand(overState.id);
                }
            }}
            onNodeDoubleClick={node => {
                if (props.editable && data().writable && !node.disabled) edit(node.id);
            }}
            renderEditInput={({ node, onCommit, onCancel }) => {
                const row = data().get(node.id)!;
                const type = row.dataType ? registry.entries.get(row.dataType) : undefined;
                const Editor = (type?.editor ?? LineEdit) as (props: Record<string, unknown>) => Child;
                let draft = row.title;
                return <Editor autoFocus aria-label={row.title} defaultValue={draft}
                    onValueChange={(value: string) => { draft = value; }}
                    onKeyDown={(event: KeyboardEvent) => {
                        event.stopPropagation();
                        if (event.isComposing || event.keyCode === 229) return;
                        if (event.key === 'Enter') onCommit(draft);
                        if (event.key === 'Escape') onCancel();
                    }} onBlur={() => onCommit(draft)} />;
            }}
            onEditEnd={(node, title, cancelled) => {
                if (editing() !== node.id) return;
                edit(null);
                const row = data().get(node.id);
                if (row && !cancelled && title.trim() && title.trim() !== row.title) {
                    void data().update({ ...row, title: title.trim() });
                }
            }}
        />
    </div>;
}
