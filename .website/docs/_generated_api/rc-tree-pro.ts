// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Id = DocsTypePlaceholder;
type T = DocsTypePlaceholder;
type TreeDataSource<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type TreeMove = DocsTypePlaceholder;
type TreeProInstance<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface TreeProProps {
    /**
     * useTreeDataSource 返回的数据源。
     */
    "dataSource": TreeDataSource<T>;

    /**
     * useTreePro 返回的控制器。
     */
    "tree"?: TreeProInstance<T>;

    /**
     * 虚拟视口高度，默认 360px。
     */
    "height"?: number;

    /**
     * 搜索框占位文字，传入时显示搜索框。
     */
    "searchPlaceholder"?: string;

    /**
     * 搜索防抖毫秒数，默认 250。
     */
    "searchDelay"?: number;

    /**
     * 允许拖动。
     */
    "draggable"?: boolean;

    /**
     * 暂无说明。
     */
    "checkable"?: boolean;

    /**
     * 暂无说明。
     */
    "showLine"?: boolean;

    /**
     * 暂无说明。
     */
    "smoothWheel"?: boolean;

    /**
     * 双击编辑标题。
     */
    "editable"?: boolean;

    /**
     * 暂无说明。
     */
    "allowDrop"?: ((record: T, target: T, position: TreeMove["position"]) => boolean);

    /**
     * 暂无说明。
     */
    "onSelect"?: (ids: Id[]) => void;

    /**
     * 暂无说明。
     */
    "onCheck"?: (ids: Id[]) => void;
}
