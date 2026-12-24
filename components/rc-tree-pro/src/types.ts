import type { Child } from '@crab-dev/aot-dom';
import type { TreeNodeId as Id } from '@crab-dev/rc-tree';
import type {} from '@crab-dev/rc-data-type';

export interface TreeRecord {
    /** 全树唯一且稳定的标识。 */
    id: Id;
    /** 根节点可省略。 */
    parentId?: Id | null;
    /** 纯文本名称，也是本地搜索关键字。 */
    title: string;
    /** 尚未加载的目录和可接收拖入的空目录应设为 true。 */
    hasChildren?: boolean;
    disabled?: boolean;
    /** 引用 DataType 中注册的展示和编辑能力。 */
    dataType?: string;
}

export interface TreeDataType {
    render?: (record: TreeRecord) => Child;
}

declare module '@crab-dev/rc-data-type' {
    interface DataTypeExtensions<_T> {
        tree?: TreeDataType;
    }
}

export interface TreeMove {
    id: Id;
    targetId: Id;
    position: 'before' | 'after' | 'inside';
    /** 移动后的父节点，null 表示根层。 */
    parentId: Id | null;
}

export interface TreeDataSourceOptions<T extends TreeRecord> {
    /** null 请求根层，其他值只返回对应目录的直接子节点。 */
    query(parentId: Id | null, signal: AbortSignal): Promise<readonly T[]>;
    /** 返回命中项及其完整祖先链，按 id 去重。 */
    search?(keyword: string, signal: AbortSignal): Promise<readonly T[]>;
    /** 保存相对顺序，失败时抛出异常。 */
    move?(change: TreeMove, signal: AbortSignal): Promise<void>;
    insert?(record: T, signal: AbortSignal): Promise<void>;
    update?(record: T, signal: AbortSignal): Promise<void>;
    remove?(id: Id, signal: AbortSignal): Promise<void>;
}

export type TreeInput<T extends TreeRecord> = readonly T[] | ((signal: AbortSignal) => Promise<readonly T[]>) | TreeDataSourceOptions<T>;

export const onDiscard: unique symbol = Symbol('discardTreeNodes');
export interface TreeDataSourceState<T extends TreeRecord = TreeRecord> {
    /** 当前视图的扁平记录。搜索结果与原树分开缓存。 */
    readonly nodes: readonly T[];
    readonly keyword: string;
    readonly loading: boolean;
    readonly pendingKeys: readonly (Id | null)[];
    readonly searching: boolean;
    readonly saving: boolean;
    readonly error: Error | null;
    readonly writable: boolean;
    get(id: Id): T | undefined;
    pending(id: Id | null): boolean;
    /** 同一目录复用进行中的请求，成功后缓存。 */
    load(id: Id | null): Promise<boolean>;
    /** 清除搜索与子树缓存，重新请求根层。 */
    reload(): Promise<boolean>;
    search(keyword: string): Promise<boolean>;
    canMove(id: Id, targetId: Id, position: TreeMove['position']): boolean;
    move(id: Id, targetId: Id, position: TreeMove['position']): Promise<boolean>;
    insert(record: T): Promise<boolean>;
    update(record: T): Promise<boolean>;
    remove(id: Id): Promise<boolean>;
}

export interface TreeDataSource<T extends TreeRecord = TreeRecord> extends TreeDataSourceState<T> {
    [onDiscard](listener: (removed?: ReadonlySet<Id>) => void): () => void;
}

export const connectTree: unique symbol = Symbol('TreePro');
export interface TreeState<T extends TreeRecord = TreeRecord> {
    readonly selectedKeys: Id[];
    readonly checkedKeys: Id[];
    readonly expandedKeys: Id[];
    getNode(id: Id): T | undefined;
    select(ids: Id[]): void;
    check(ids: Id[]): void;
    expand(id: Id): Promise<boolean>;
    collapse(id: Id): void;
    search(keyword: string): Promise<boolean>;
    /** 按根到目标的路径加载、展开并选中节点。 */
    locate(path: readonly Id[]): Promise<boolean>;
}

export interface TreeProInstance<T extends TreeRecord = TreeRecord> extends TreeState<T> {
    [connectTree](source: TreeDataSource<T>): () => void;
}

export interface TreeProProps<T extends TreeRecord = TreeRecord> {
    /** useTreeDataSource 返回的数据源。 */
    dataSource: TreeDataSource<T>;
    /** useTreePro 返回的控制器。 */
    tree?: TreeProInstance<T>;
    /** 虚拟视口高度，默认 360px。 */
    height?: number;
    /** 搜索框占位文字，传入时显示搜索框。 */
    searchPlaceholder?: string;
    /** 搜索防抖毫秒数，默认 250。 */
    searchDelay?: number;
    draggable?: boolean;
    checkable?: boolean;
    showLine?: boolean;
    smoothWheel?: boolean;
    /** 双击编辑标题。 */
    editable?: boolean;
    allowDrop?: (record: T, target: T, position: TreeMove['position']) => boolean;
    onSelect?: (ids: Id[]) => void;
    onCheck?: (ids: Id[]) => void;
}
