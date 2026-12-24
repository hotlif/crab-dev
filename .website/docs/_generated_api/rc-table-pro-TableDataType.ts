// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type CellContext<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Child = DocsTypePlaceholder;
type ColumnType<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type T = DocsTypePlaceholder;

export interface TableDataType {
    /**
     * 本类型用于表格编辑时的默认属性。
     */
    "props"?: Record<string, unknown>;

    /**
     * Switch 等布尔控件使用 checked / onCheckedChange。
     */
    "binding"?: 'value' | 'checked';

    /**
     * 展示单元格。value 是从行数据按列路径读取的原值。
     */
    "render"?: ((context: CellContext<T> & { value: unknown; }) => Child);

    /**
     * 需要自行控制提交或取消时覆盖默认绑定。
     */
    "editRender"?: ColumnType<T>['editRender'];

    /**
     * 渲染表头及侧栏的筛选输入，使用字符串值。
     */
    "filterEditor"?: ColumnType<T>['filterEditor'];

    /**
     * 将剪贴板文本转换为可编辑列的值。
     */
    "parsePaste"?: ColumnType<T>['parsePaste'];

    /**
     * 校验转换后的粘贴值。
     */
    "validatePaste"?: ColumnType<T>['validatePaste'];

    /**
     * 根据行数据生成关键字搜索文本。
     */
    "getSearchText"?: ColumnType<T>['getSearchText'];

    /**
     * 渲染当前列的合计内容。
     */
    "summaryRender"?: ColumnType<T>['summaryRender'];

    /**
     * 从原始值和当前行生成 CSV 文本，转义由 TablePro 处理。
     */
    "exportValue"?: ((context: { value: unknown; row: T; }) => string);
}
