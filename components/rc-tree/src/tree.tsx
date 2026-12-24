import { motionAxis } from './motionAxis.js';
import { createRequestScope } from '@crab-dev/rc-hooks/internal';
import { ConfigBoundary, useConfig, componentDensityMetrics, densityStyles, type ConfigSize, type ConfigDensity } from '@crab-dev/rc-config-provider';
import { bind, createPortal, useEffect, useLayoutEffect, useState, useRef, useId } from "@crab-dev/aot-dom";
import type { Key, Component, Child, HTMLAttributes, DOMEvent, SetStateAction, Dispatch } from "@crab-dev/aot-dom";
import { css, cx } from "@crab-dev/css";
import { dragKey, useTreeDrag } from './tree-drag.js';
import type { TreeDragAbortEvent, TreeDragCancelEvent, TreeDragContext, TreeDragEndEvent, TreeDragMoveEvent, TreeDragOverEvent, TreeDragPendingEvent, TreeDragStartEvent } from './drag-types.js';
import RcVirtual, { type VirtualHandle } from "@crab-dev/rc-virtual";
import { useAnimatedRows, useKeyDown, useMediaQuery, useControllableValue } from "@crab-dev/rc-hooks";
import token from "./token.js";
import { LoadStateType, NodeType, OverStateEnum, type Node } from "./type.js";
import NodeItem, { type NodeItemProps } from "./nodeItem.js";
import { belongsToNode, getDescendantIds, getHalfCheckedKeys, getLoadReadyTreeNodeData, loadDataFunc } from "./util.js";

interface TreeBaseProps extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "onDrag" |
    "onDragCapture" |
    "onDragEnd" |
    "onDragEndCapture" |
    "onDragEnter" |
    "onDragEnterCapture" |
    "onDragExit" |
    "onDragExitCapture" |
    "onDragLeave" |
    "onDragLeaveCapture" |
    "onDragOver" |
    "onDragOverCapture" |
    "onDragStart" |
    "onDragStartCapture" |
    "onContextMenu" |
    "onSelect"
> {

    /**
     * 树组件的数据信息
     */
    treeData: Array<Node>

    /**
     * 高度
     */
    height: number

    /**
     * 宽度
     */
    width: number

    /**
     * 设置节点可拖拽
     */
    draggable?: boolean

    /** 平滑处理鼠标滚轮，触控板与减少动态效果模式直接跟随输入。默认开启。 */
    smoothWheel?: boolean

    /**
     * 拖拽放置前的校验回调，返回 false 则阻止此次放置。
     * @param param.dragNode 被拖拽的节点
     * @param param.targetNode 放置目标节点
     * @param param.position 放置位置
     */
    allowDrop?: (param: {
        dragNode: Node
        targetNode: Node
        position: OverStateEnum
    }) => boolean

    /**
     * 展开指定的树节点
     */


    /**
     * 选择节点
     */


    /**
     * 是否展示连接线
     */
    showLine?: boolean

    /** 内部控件尺寸；省略时继承 ConfigProvider，与节点密度独立。 */
    size?: ConfigSize;
    /** 节点与容器密度；省略时继承 ConfigProvider。 */
    density?: ConfigDensity;
    /** 显式默认节点高度，优先于 density 和粗指针自适应默认值。调用方负责触控目标。 */
    defaultNodeHeight?: number

    /**
     * 加载节点信息
     * @param parentNode 父节点, 如果没有父节点, 则表示为 null
     * @returns 返回当前父节点下的节点信息 
     */
    loadData?: (parentNode: Node | null, signal?: AbortSignal) => Promise<Array<Node>>
    /** 根节点或子节点加载失败。取消请求时不触发。 */
    onLoadError?: (error: unknown, parentNode: Node | null) => void

    /**
     * 渲染右键菜单
     */
    rendererContextMenu?: (param: {
        node: Node | null,
        hide: () => void
    }) => Child

    /**
     * 展开节点的事件
     */
    onExpandedKeysChange?: (keys: Key[], details: TreeExpandedKeysChangeDetails) => void

    /**
     * 选择节点事件
     */
    onSelectedKeysChange?: (keys: Key[], details: TreeSelectedKeysChangeDetails) => void

    /**
     * 拖拽中止事件
     */
    onDragAbort?: (event: TreeDragAbortEvent, context: TreeDragContext) => void;

    /**
     * 拖拽待定事件
     */
    onDragPending?: (event: TreeDragPendingEvent, context: TreeDragContext) => void;

    /**
     * 拖拽开始事件
     */
    onDragStart?: (event: TreeDragStartEvent, context: TreeDragContext) => void;

    /**
     * 拖拽移动事件
     */
    onDragMove?: (event: TreeDragMoveEvent, context: TreeDragContext) => void;

    /**
     * 拖拽悬停事件
     */
    onDragOver?: (event: TreeDragOverEvent, context: TreeDragContext) => void;

    /**
     * 拖拽结束事件
     */
    onDragEnd?: (event: TreeDragEndEvent, context: TreeDragContext) => void;

    /**
     * 拖拽取消事件
     */
    onDragCancel?: (event: TreeDragCancelEvent, context: TreeDragContext) => void;

    /**
     * 右键点击的时候触发的事件
     */
    onContextMenu?: (event: DOMEvent<HTMLDivElement, MouseEvent>, node: Node | null) => void;

    /**
     * 是否开启复选框
     */
    checkable?: boolean

    /**
     * 受控的已选中节点 key 列表
     */


    /**
     * 复选框勾选/取消时触发。内部已完成级联计算，halfCheckedKeys 由组件自动计算。
     */
    onCheckedKeysChange?: (keys: Key[], details: TreeCheckedKeysChangeDetails) => void

    /**
     * 过滤树节点。返回 true 则保留该节点（及其所有祖先）；返回 false 则隐藏。
     * 不传时不过滤，显示全部可见节点。
     */
    filterTreeNode?: (node: Node) => boolean

    /**
     * 双击节点标题行时触发。常用于进入 inline 编辑模式。
     */
    onNodeDoubleClick?: (node: Node, event: DOMEvent<HTMLDivElement, MouseEvent>) => void

    /**
     * 节点 inline 编辑完成时触发。
     * cancelled=true 表示按 Esc 取消，此时 newTitle 无意义。
     * 调用方应在此回调里更新标题并清除 editState。
     */
    onEditEnd?: (node: Node, newTitle: string, cancelled: boolean) => void
    /**
     * 自定义编辑器渲染函数，替换默认 `<input>`。
     * 消费方负责聚焦管理，调用 `onCommit(value)` 提交，`onCancel()` 取消。
     */
    renderEditInput?: NodeItemProps["renderEditInput"]
    /** 拖拽位置 badge 文字，用于国际化覆盖。默认中文。 */
    dragBadgeLabels?: NodeItemProps["dragBadgeLabels"]

    /**
     * 节点改变时触发的事件
     */
    onTreeNodeChange: Dispatch<SetStateAction<TreeProps["treeData"]>>;
}


export interface TreeSelectedKeysChangeDetails { reason: 'select'; node: Node; event?: DOMEvent<HTMLElement>; selected: boolean; }
export interface TreeCheckedKeysChangeDetails { reason: 'check'; node: Node; event?: DOMEvent<HTMLElement>; checked: boolean; halfCheckedKeys: Key[]; }
export interface TreeExpandedKeysChangeDetails { reason: 'expand'; node: Node; event?: DOMEvent<HTMLElement>; expanded: boolean; }

export type TreeProps = TreeBaseProps
    & ({ selectedKeys: Key[]; defaultSelectedKeys?: never } | { selectedKeys?: undefined; defaultSelectedKeys?: Key[] })
    & ({ checkedKeys: Key[]; defaultCheckedKeys?: never } | { checkedKeys?: undefined; defaultCheckedKeys?: Key[] })
    & ({ expandedKeys: Key[]; defaultExpandedKeys?: never } | { expandedKeys?: undefined; defaultExpandedKeys?: Key[] });

const Tree: Component<TreeProps> = ({
    treeData,
    width,
    height,
    expandedKeys: expandedKeysProp,
    defaultExpandedKeys,
    selectedKeys: selectedKeysProp,
    defaultSelectedKeys,
    draggable = false,
    smoothWheel = true,
    showLine,
    size: sizeProp,
    density: densityProp,
    defaultNodeHeight: nodeHeight,
    loadData,
    onLoadError,
    onTreeNodeChange,
    onExpandedKeysChange,
    rendererContextMenu,
    onDragAbort,
    onDragPending,
    onDragStart,
    onDragMove,
    onDragOver,
    onDragEnd,
    onDragCancel,
    onContextMenu,
    onSelectedKeysChange,
    allowDrop,
    filterTreeNode,
    checkable,
    checkedKeys: checkedKeysProp,
    defaultCheckedKeys,
    onCheckedKeysChange,
    onEditEnd,
    renderEditInput,
    dragBadgeLabels,
    onNodeDoubleClick,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    role = 'tree',
    ...restProps
}: TreeProps) => {
    const config = useConfig();
    const size = () => sizeProp ?? config.size;
    const density = () => densityProp ?? config.density;
    const coarsePointer = useMediaQuery('(pointer: coarse)');
    const densityNodeHeight = () => componentDensityMetrics[density()].navigation;
    const defaultNodeHeight = () => nodeHeight ?? (coarsePointer() ? Math.max(densityNodeHeight(), 48) : densityNodeHeight());
    const resolveNodeHeight = (node: Pick<Node, 'height'> | null) => node?.height ?? defaultNodeHeight();
    const [selectedKeys, setSelectedKeys] = useControllableValue<Key[], [TreeSelectedKeysChangeDetails]>({
        get value() { return selectedKeysProp; },
        defaultValue: defaultSelectedKeys ?? [],
        onValueChange: (keys, details) => onSelectedKeysChange?.(keys, details),
    });
    const [checkedKeys, setCheckedKeys] = useControllableValue<Key[], [TreeCheckedKeysChangeDetails]>({
        get value() { return checkedKeysProp; },
        defaultValue: defaultCheckedKeys ?? [],
        onValueChange: (keys, details) => onCheckedKeysChange?.(keys, details),
    });
    const [expandedKeys, setExpandedKeys] = useControllableValue<Key[], [TreeExpandedKeysChangeDetails]>({
        get value() { return expandedKeysProp; },
        defaultValue: defaultExpandedKeys ?? [],
        onValueChange: (keys, details) => onExpandedKeysChange?.(keys, details),
    });
    // Clearing selection must not discard the keyboard cursor. A new controlled
    // selection takes precedence over the last locally deselected item.
    const [deselected, setDeselected] = useState<{ id: Key; keys: Key[] } | null>(null);
    const onSelect = (details: { event?: DOMEvent<HTMLElement>; selectedKeys: Key[]; node: Node; isSelect: boolean }) => {
        setDeselected(details.isSelect ? null : { id: details.node.id, keys: details.selectedKeys });
        setSelectedKeys(details.selectedKeys, { reason: 'select', node: details.node, event: details.event, selected: details.isSelect });
    };
    const nodeId = useId();
    // 可变实例状态：选择变化时定位虚拟列表，不参与节点渲染。
    const gridRef = useRef<VirtualHandle>(null);
    const [keyboardEvent] = useKeyDown();
    const [mouseContextMenuNodeTitlePosition, setContextMenuNodeTitlePosition] = useState<number[]>([0, 0]);
    const [isOpenContextMenu, setIsOpenContextMenu] = useState<boolean>(false);
    const contextMenuNode = useRef<Node | null>(null);
    const divRef = useRef<HTMLDivElement>(null);
    const contextMenuDivRef = useRef<HTMLDivElement>(null);
    const drag = useTreeDrag(divRef, () => ({
        treeData, draggable, allowDrop, onDragAbort, onDragPending,
        rows: () => displayedNodes(), grid: gridRef.current,
        expand: node => {
            if (!expandedKeys.includes(node.id) && node.loadState !== LoadStateType.LOADING) onExpanded({ node });
        },
        onDragStart, onDragMove, onDragOver, onDragEnd, onDragCancel,
    }));

    const requests = createRequestScope<Node["id"] | null>();
    const load = async (parentNode: Node | null) => {
        const request = requests.start(parentNode?.id ?? null);
        try {
            const nodes = await loadDataFunc({ parentNode, loadData, expandedKeys, signal: request.signal });
            if (request.signal.aborted) return;
            if (!parentNode) {
                onTreeNodeChange(nodes);
                return;
            }
            onTreeNodeChange(previous => {
                const parent = previous.find(item => item.id === parentNode.id);
                if (parent?.loadState !== LoadStateType.LOADING) return previous;
                return [...previous.map(item => item === parent
                    ? { ...item, loadState: LoadStateType.LOADING_COMPLETED } : item), ...nodes];
            });
        } catch (error) {
            if (request.signal.aborted) return;
            if (parentNode) {
                onTreeNodeChange(previous => previous.map(item =>
                    item.id === parentNode.id && item.loadState === LoadStateType.LOADING
                        ? { ...item, loadState: LoadStateType.UNLOADED } : item));
            }
            onLoadError?.(error, parentNode);
        } finally {
            request.finish();
        }
    };

    useLayoutEffect(() => {
        if (loadData) void load(null);
        return () => requests.clear();
    }, () => [loadData]);

    useEffect(() => {
        const onClick = (event: globalThis.MouseEvent) => {
            if (!contextMenuDivRef.current?.contains(event.target as globalThis.Node)) {
                contextMenuNode.current = null;
                setIsOpenContextMenu(false);
            }
        }
        document.addEventListener("click", onClick);
        return () => {
            document.removeEventListener("click", onClick);
        }
    }, [])


    const hide = () => {
        setIsOpenContextMenu(false);
    }

    const getDisplayedNodes = (nodes: Node[]) => {
        return getLoadReadyTreeNodeData(null, nodes);;
    }

    // 昂贵计算：大型树的筛选会重复遍历祖先关系，保留缓存避免无关拖拽状态触发重算。
    const displayedNodes = bind(() => {
        const visibleData = filterTreeNode
            ? treeData.filter(node =>
                filterTreeNode(node) ||
                treeData.some(other => filterTreeNode(other) && belongsToNode(node, other))
            )
            : treeData;

        const _displayedNodes: Node[] = [];
        const expanded = new Set(expandedKeys);
        visibleData.forEach((node) => {
            if (node.parent === null || expanded.has(node.parent.id)) {
                _displayedNodes.push(node);

            }
        });
        return getDisplayedNodes(_displayedNodes);
    }, () => [treeData, expandedKeys, filterTreeNode]);

    // A lazy expansion becomes visible when its children arrive. Keep pending
    // keys out of the motion trigger so unrelated data updates stay immediate.
    const readyExpanded = bind(() => {
        const pending = new Set(treeData.filter(node => node.loadState === LoadStateType.LOADING).map(node => node.id));
        return expandedKeys.filter((key): key is Node['id'] => typeof key !== 'bigint' && !pending.has(key));
    }, () => [treeData, expandedKeys]);
    const expansionTrigger = bind(() => JSON.stringify(readyExpanded()), () => [readyExpanded()]);
    const motionRows = useAnimatedRows(displayedNodes, {
        keyFor: node => node.id,
        sizeFor: resolveNodeHeight,
        get trigger() { return expansionTrigger(); },
        rootRef: divRef,
        motionProperty: '--tree-row-motion',
        get enabled() { return drag.active() === null && !filterTreeNode; },
    });
    // During drag and large expansions the virtual grid commits final sizes
    // immediately. Fade only mounted children, leaving hit rectangles stable.
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const previousExpanded = useRef(new Set(readyExpanded()));
    useLayoutEffect(() => {
        const previous = previousExpanded.current;
        previousExpanded.current = new Set(readyExpanded());
        if (filterTreeNode || reducedMotion()) return;
        const added = new Set(readyExpanded().filter(key => !previous.has(key)).map(dragKey));
        if (!added.size) return;
        const animations: Animation[] = [];
        // Let the virtual grid commit its rows before paint, without waiting a frame.
        let cancelled = false;
        queueMicrotask(() => {
            if (cancelled) return;
            const rows = divRef.current?.querySelectorAll<HTMLElement>('[data-tree-parent]:not([data-moving])');
            rows?.forEach(row => {
                if (added.has(row.dataset.treeParent!) && row.closest('[data-tree-root]') === divRef.current && row.animate) {
                    animations.push(row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' }));
                }
            });
        });
        return () => {
            cancelled = true;
            animations.forEach(animation => {
                void animation.finished.catch(() => {});
                animation.cancel();
            });
        };
    }, () => [expansionTrigger(), reducedMotion(), filterTreeNode]);

    const activeIndex = bind(() => {
        // Controlled owners may copy the next selection before publishing it.
        const retained = deselected && deselected.keys.length === selectedKeys.length
            && deselected.keys.every((key, index) => selectedKeys[index] === key);
        const requested = retained ? deselected.id : selectedKeys[selectedKeys.length - 1];
        if (requested == null) return -1;
        const visible = displayedNodes();
        const index = visible.findIndex(item => item.id === requested);
        if (index >= 0 && !visible[index].disabled) return index;
        // A collapsed subtree can hide the logical cursor. Use an enabled ancestor.
        let ancestor = treeData.find(item => item.id === requested)?.parent;
        while (ancestor) {
            const parentIndex = visible.findIndex(item => item.id === ancestor?.id);
            if (parentIndex >= 0 && !visible[parentIndex].disabled) return parentIndex;
            ancestor = ancestor.parent;
        }
        return -1;
    }, () => [deselected, selectedKeys, displayedNodes(), treeData]);
    const activeId = () => displayedNodes()[activeIndex()]?.id;
    // 搜索切换后，虚拟行可能比选中键晚一次提交。
    const activeRow = bind(() => {
        const id = activeId();
        return id == null ? -1 : motionRows().findIndex(row => row.key === id && !row.exiting);
    }, () => [motionRows(), activeId()]);
    useLayoutEffect(() => {
        const rowIndex = activeRow();
        if (height <= 0 || rowIndex < 0) return;
        let cancelled = false;
        queueMicrotask(() => {
            if (!cancelled) gridRef.current?.scrollToCell({ rowIndex });
        });
        return () => { cancelled = true; };
    }, () => [height, activeRow(), activeId()]);

    const onExpanded: NonNullable<NodeItemProps["onExpanded"]> = (e) => {
        if (e.node.loadState === LoadStateType.UNLOADED && !expandedKeys?.includes(e.node.id)) {
            onTreeNodeChange(oldNodes => {
                return oldNodes.map(element =>
                    element.id === e.node.id
                        ? { ...element, loadState: LoadStateType.LOADING }
                        : element
                );
            })

            void load(e.node);
        }
        const expanded = !expandedKeys.includes(e.node.id);
        setExpandedKeys(expanded ? [...expandedKeys, e.node.id] : expandedKeys.filter(key => key !== e.node.id), { reason: 'expand', node: e.node, event: e.event, expanded });
    }

    const handleCheck = (node: Node, checked: boolean, event?: DOMEvent<HTMLElement>) => {
        const descendants = getDescendantIds(node, treeData);
        let newCheckedKeys: Key[];
        if (checked) {
            newCheckedKeys = [...new Set([...checkedKeys, node.id, ...descendants])];
        } else {
            const ancestors: Key[] = [];
            let p: Node | null = node.parent;
            while (p != null) {
                ancestors.push(p.id);
                p = p.parent;
            }
            const removeIds = new Set([node.id, ...descendants, ...ancestors]);
            newCheckedKeys = checkedKeys.filter(k => !removeIds.has(k));
        }
        const halfCheckedKeys = getHalfCheckedKeys(newCheckedKeys as Node["id"][], treeData);
        setCheckedKeys(newCheckedKeys, { reason: 'check', halfCheckedKeys, node, checked, event });
    };

    const getLeftAndTop = () => {
        const rect = divRef.current?.getBoundingClientRect()
        if (rect) {
            return [rect.left, rect.top]
        } else {
            return [0, 0]
        }
    }

    const getContextMenuPosition = (x: number, y: number) => {
        let nY = y;
        let nX = x;
        const contextMenuDiv = contextMenuDivRef.current?.getBoundingClientRect();
        if (contextMenuDiv && contextMenuDiv.height + y > window.innerHeight) {
            nY = y - contextMenuDiv.height;
        }

        if (contextMenuDiv && contextMenuDiv.width + x > window.innerWidth) {
            nX = x - contextMenuDiv.width;
        }
        return {
            x: nX,
            y: nY
        }
    }


    // Keep virtual offsets and rendered rows in agreement on density changes.
    const gridTemplateRows = bind(() => motionAxis(motionRows()), () => [motionRows()]);
    const columns = bind(() => [width], () => [width]);
    const checkState = bind(() => ({
        checked: new Set(checkedKeys),
        partial: new Set(checkable ? getHalfCheckedKeys(checkedKeys as Node["id"][], treeData) : []),
    }), () => [checkedKeys, checkable, treeData]);
    // A new render dependency snapshot owns a new cache. Only retain the
    // overlap with the current virtual window, including during a reverse scroll.
    const renderRows = bind(() => {
        const mounted = new Map<number, Child>();
        return (rowRange: [number, number]) => {
            for (const index of mounted.keys()) {
                if (index < rowRange[0] || index > rowRange[1]) mounted.delete(index);
            }
            const nodes: Child[] = [
                <div
                    key="__tree-top-padding__"
                    aria-hidden="true"
                    className={css`
                            display: block;
                            height: var(--crab-rc-virtual-top-padding-height, 0px);
                            width: 100%;
                        `}
                />
            ];
            let rowIndex = rowRange[0];

            const { checked, partial } = checkState();

            const getNodeItemElement = (node: Node) => {
                return (
                    <NodeItem
                        key={node.id}
                        id={`${nodeId}-${typeof node.id}-${encodeURIComponent(String(node.id))}`}
                        node={node}
                        overState={drag.over()}
                        isDragging={drag.active()?.id === node.id}
                        isSorting={drag.active() !== null}
                        selectedKeys={selectedKeys}
                        active={activeId() === node.id}
                        size={size()}
                        loading={node.loadState === LoadStateType.LOADING}
                        expanded={expandedKeys?.includes(node.id) === true}
                        draggable={draggable}
                        showLine={showLine}
                        checkable={checkable}
                        checked={checked.has(node.id)}
                        indeterminate={partial.has(node.id)}
                        onCheck={(c, event) => handleCheck(node, c, event)}
                        onEditEnd={onEditEnd}
                        keyboardFocusRef={divRef}
                        renderEditInput={renderEditInput}
                        dragBadgeLabels={dragBadgeLabels}
                        onDoubleClick={(e) => {
                            e.stopPropagation();
                            onNodeDoubleClick?.(node, e);
                        }}
                        onTitleClick={(e) => {
                            divRef.current?.focus();
                            if (keyboardEvent.current?.ctrlKey === true) {
                                if (selectedKeys.includes(node.id)) {
                                    const newSelectNodeKeys = selectedKeys.filter(element => element !== node.id);
                                    onSelect?.({
                                        event: e,
                                        selectedKeys: newSelectNodeKeys,
                                        node: node,
                                        isSelect: false
                                    })
                                } else {
                                    const nextSelectedKeys = [...selectedKeys, node.id];
                                    onSelect?.({
                                        event: e,
                                        selectedKeys: nextSelectedKeys,
                                        node: node,
                                        isSelect: true
                                    })
                                }
                            } else {
                                if (selectedKeys.includes(node.id)) {
                                    onSelect?.({
                                        event: e,
                                        selectedKeys: [],
                                        node: node,
                                        isSelect: false
                                    })
                                } else {
                                    onSelect?.({
                                        event: e,
                                        selectedKeys: [node.id],
                                        node: node,
                                        isSelect: true
                                    })
                                }
                            }
                            setIsOpenContextMenu(false);
                        }}
                        onExpanded={onExpanded}
                        onTitleContextMenu={(e) => {
                            const x = e.clientX;
                            const y = e.clientY;
                            setIsOpenContextMenu(true);
                            const {
                                x: nX,
                                y: nY
                            } = getContextMenuPosition(x, y);
                            setContextMenuNodeTitlePosition([nX, nY]);
                            contextMenuNode.current = node;
                            onContextMenu?.(e, node)
                            e.stopPropagation();
                            e.preventDefault();
                        }}
                    />
                )
            }

            for (; rowIndex <= rowRange[1]; rowIndex += 1) {
                const existing = mounted.get(rowIndex);
                if (existing) {
                    nodes.push(existing);
                    continue;
                }
                const motionRow = motionRows()[rowIndex];
                if (!motionRow) continue;
                const node = motionRow.item;
                const element = (
                    <div
                        key={node.id}
                        data-tree-parent={node.parent ? dragKey(node.parent.id) : undefined}
                        inert={motionRow.exiting}
                        aria-hidden={motionRow.exiting || undefined}
                        data-moving={motionRow.exiting || motionRow.size !== resolveNodeHeight(node) || undefined}
                        className={css`
                            white-space: nowrap;
                            overflow: visible;
                            &[data-moving] { overflow: clip; }
                            position: relative;
                        `}
                        style={{
                            height: motionRow.size + 'px',
                        }}
                    >
                        {getNodeItemElement(node)}
                    </div>
                );
                mounted.set(rowIndex, element);
                nodes.push(element);
            }
            nodes.push(
                <div
                    key="__tree-bottom-padding__"
                    aria-hidden="true"
                    className={css`
                        display: block;
                        height: var(--crab-rc-virtual-bottom-padding-height, 0px);
                        width: 100%;
                    `}
                />
            )
            return nodes;
        };
    }, () => [motionRows(), activeId(), selectedKeys, expandedKeys, checkedKeys, checkable, treeData,
        size(), draggable, showLine, drag.active(), drag.over(), renderEditInput, onEditEnd, dragBadgeLabels]);
    const renderer = { get renderRows() { return renderRows(); } };
    const overlay = createPortal(
        <ConfigBoundary>
            <div
                data-tree-drag-overlay=""
                aria-hidden="true"
                className={css`
                    position: fixed;
                    z-index: ${token['context-menu']['z-index']};
                    pointer-events: none;
                    box-sizing: border-box;
                    display: flex;
                    align-items: center;
                    padding-inline: 0.75rem;
                    overflow: hidden;
                    white-space: nowrap;
                    color: ${token.root.color};
                    background: ${token.node["background-color-selected"]};
                    opacity: 0.92;
                    border-radius: 4px;
                    box-shadow: ${token["drag-overlay"]["box-shadow"]};
                `}
                style={() => ({
                    top: ((drag.bounds()?.top ?? 0) + (drag.bounds()?.height ?? 0) + 6) + 'px',
                    left: (drag.bounds()?.left ?? 0) + 'px',
                    width: Math.min(width, 320) + 'px',
                    height: resolveNodeHeight(drag.active()) + 'px',
                })}
            >
                {() => drag.active()?.title}
            </div>
        </ConfigBoundary>,
        document.body,
    );

    return (
        <div
            ref={divRef}
            data-tree-root=""
            tabIndex={0}
            dir={restProps.dir}
            role={role}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
            className={() => cx(densityStyles[density()], css`
                display: inline-block;
                isolation: isolate;
                position: relative;
                --tree-row-motion: ${token.motion.rows.transition};
                color: ${token.root.color};
                font-family: ${token.root['font-family']};
                &:focus-visible { outline: ${token.root['outline-width-focus']} solid ${token.root['outline-color-focus']}; outline-offset: ${token.root['outline-offset-focus']}; }
                &:focus-visible [data-tree-active="true"][aria-selected="false"] {
                    outline: ${token.root['outline-width-focus']} solid ${token.root['outline-color-focus']};
                    outline-offset: calc(-1 * ${token.root['outline-width-focus']});
                    @media (forced-colors: active) { outline-color: Highlight; }
                }
                /* Paint above positioned selected rows without changing the measured box. */
                &:focus-visible::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    z-index: 2;
                    pointer-events: none;
                    outline: inherit;
                    outline-offset: inherit;
                }
                @media (forced-colors: active) { &:focus-visible { outline-color: Highlight; } }
            `)}
            onPointerDown={drag.pointerDown}
            onKeyDown={(e) => {
                if (e.defaultPrevented || drag.keyDown(e)) return;
                const nodes = displayedNodes();
                // Fields own their keys. Other node actions still allow
                // arrow navigation, while native Enter activates the action.
                const ElementConstructor = e.currentTarget.ownerDocument.defaultView?.Element;
                if (ElementConstructor && e.target instanceof ElementConstructor && e.target !== e.currentTarget) {
                    if (e.target.closest('input, textarea, select, [contenteditable="true"], [role="checkbox"], [role="combobox"]')) return;
                    if (e.key === 'Enter' && e.target.closest('button, [role="button"]')) return;
                }
                // Use the rendered direction, including native dir overrides
                // and the current Document, so keys follow the visible hierarchy.
                const isRtl = e.currentTarget.ownerDocument.defaultView?.getComputedStyle(e.currentTarget).direction === 'rtl';
                const focusedIndex = activeIndex();

                if (e.key === "ArrowDown") {
                    e.preventDefault();
                    for (let i = focusedIndex + 1; i < nodes.length; i++) {
                        const n = nodes[i];
                        if (!n.disabled) {
                            onSelect?.({ event: e, selectedKeys: [n.id], node: n, isSelect: true });
                            break;
                        }
                    }
                } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    for (let i = focusedIndex - 1; i >= 0; i--) {
                        const n = nodes[i];
                        if (!n.disabled) {
                            onSelect?.({ event: e, selectedKeys: [n.id], node: n, isSelect: true });
                            break;
                        }
                    }
                } else if (e.key === (isRtl ? "ArrowLeft" : "ArrowRight")) {
                    e.preventDefault();
                    if (focusedIndex >= 0) {
                        const n = nodes[focusedIndex];
                        if (n.type === NodeType.FOLDER && !expandedKeys?.includes(n.id)) {
                            onExpanded({ node: n, event: e });
                        }
                    }
                } else if (e.key === (isRtl ? "ArrowRight" : "ArrowLeft")) {
                    e.preventDefault();
                    if (focusedIndex >= 0) {
                        const n = nodes[focusedIndex];
                        if (n.type === NodeType.FOLDER && expandedKeys?.includes(n.id)) {
                            onExpanded({ node: n, event: e });
                        } else if (n.parent != null) {
                            const parentIndex = nodes.findIndex(p => p.id === n.parent!.id);
                            if (parentIndex >= 0 && !nodes[parentIndex].disabled) {
                                const parent = nodes[parentIndex];
                                onSelect?.({ event: e, selectedKeys: [parent.id], node: parent, isSelect: true });
                            }
                        }
                    }
                } else if (e.key === "Enter") {
                    e.preventDefault();
                    if (focusedIndex >= 0) {
                        const n = nodes[focusedIndex];
                        if (!n.disabled) {
                            const isSelect = !selectedKeys.includes(n.id);
                            const keys = isSelect ? [...selectedKeys, n.id] : selectedKeys.filter(key => key !== n.id);
                            onSelect({ event: e, selectedKeys: keys, node: n, isSelect });
                        }
                    }
                }
            }}
            onContextMenu={e => {
                const x = e.clientX;
                const y = e.clientY;

                setContextMenuNodeTitlePosition([x, y]);
                setIsOpenContextMenu(true);
                contextMenuNode.current = null;
                e.preventDefault();
                onContextMenu?.(e, null);
            }}
        >
            <RcVirtual
                {...restProps}
                gridRef={gridRef}
                data-tree-viewport=""
                smoothWheel={smoothWheel}
                gridTemplateColumns={columns}
                gridTemplateRows={gridTemplateRows}
                viewportWidth={width}
                viewportHeight={height}
                onWheel={() => {
                    setIsOpenContextMenu(false);
                }}
                {...renderer}
            />
            {() => drag.active() ? overlay : null}
            <div
                className={css`
                    z-index: ${token['context-menu']['z-index']};
                    position: absolute;
                    box-shadow: ${token["context-menu"]["box-shadow"]};
                `}
                style={() => {
                    const [left, top] = getLeftAndTop();
                    return {
                        visibility: isOpenContextMenu ? 'visible' : 'hidden',
                        left: mouseContextMenuNodeTitlePosition[0] - left + 'px',
                        top: mouseContextMenuNodeTitlePosition[1] - top + 'px',
                    };
                }}
                ref={contextMenuDivRef}
            >
                {() => rendererContextMenu?.({
                    node: contextMenuNode.current,
                    hide
                })}
            </div>

        </div>
    );
};

export default Tree;
