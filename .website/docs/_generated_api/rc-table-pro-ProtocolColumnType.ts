// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type ColumnCompute = DocsTypePlaceholder;
type ColumnEdit = DocsTypePlaceholder;
type ColumnType<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Dictionary = DocsTypePlaceholder;
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type Row = DocsTypePlaceholder;

export interface ProtocolColumnType {
    /**
     * 传 true 开启编辑，对象可配置条件、默认值、编辑器属性、校验与联动。
     */
    "edit"?: boolean | ColumnEdit;

    /**
     * 静态选项、字典名称或带字段参数的字典描述。
     */
    "dict"?: Dictionary;

    /**
     * 按字段依赖计算的只读列。
     */
    "compute"?: ColumnCompute;

    /**
     * 未下发服务端汇总时按已加载行聚合。
     */
    "summary"?: 'sum' | 'avg' | 'min' | 'max' | 'count';

    /**
     * 允许的最小列宽，单位为像素。
     */
    "minWidth"?: number;

    /**
     * 允许的最大列宽，单位为像素。
     */
    "maxWidth"?: number;

    /**
     * 表头与单元格的对齐方式，可分别指定。
     */
    "align"?: ColumnType<Row>["align"];

    /**
     * 唯一列名，对应 dataRef 中的字段或点路径。分组列也要命名。
     */
    "name": ColumnType<Row>["name"];

    /**
     * 表头展示的文字。
     */
    "title": ColumnType<Row>["title"];

    /**
     * 初始隐藏此列，不影响服务端返回的数据。
     */
    "hidden"?: ColumnType<Row>["hidden"];

    /**
     * 初始列宽，单位为像素。
     */
    "width"?: ColumnType<Row>["width"];

    /**
     * 固定在左侧或右侧，省略时随内容滚动。
     */
    "fixed"?: ColumnType<Row>["fixed"];

    /**
     * 开启列筛选，传对象可配置输入提示。
     */
    "filterable"?: boolean | { placeholder?: string; };

    /**
     * 子列数组，用于多级表头。
     */
    "children"?: ProtocolColumnType[];

    /**
     * 关联上层 DataType 中注册的 name。未注册的列按原值只读展示。
     */
    "dataType"?: string;

    /**
     * 仅显式开启编辑的叶子列使用注册的编辑器。
     */
    "editable"?: boolean;

    /**
     * 当前列的编辑器属性，按键覆盖类型默认值。
     */
    "props"?: Record<string, unknown>;

    /**
     * 筛选单元格的附加类名。
     */
    "filterCellClassName"?: ColumnType<Row>["filterCellClassName"];

    /**
     * 是否允许排序（仅叶子列生效）
     */
    "sortable"?: ColumnType<Row>["sortable"];

    /**
     * 是否允许拖拽调整列宽
     */
    "resizable"?: ColumnType<Row>["resizable"];

    /**
     * 是否允许该列单元格被选中
     */
    "selectable"?: ColumnType<Row>["selectable"];
}
