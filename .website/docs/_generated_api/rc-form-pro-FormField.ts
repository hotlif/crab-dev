// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Condition<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Readonly<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type T = DocsTypePlaceholder;

export interface FormField {
    /**
     * 对应表单数据的顶层键。
     */
    "name": keyof T & string;

    /**
     * 关联编辑器的可见标签。
     */
    "label": string;

    /**
     * 在当前 DataType 作用域中注册的类型名。
     */
    "dataType": string;

    /**
     * 传给编辑器的属性，字段配置优先。
     */
    "props"?: Record<string, unknown>;

    /**
     * 跨列数，最大为容器当前列数。
     */
    "colSpan"?: number;

    /**
     * 连续占用的行数。
     */
    "rowSpan"?: number;

    /**
     * 满足条件时显示，隐藏时保留值。
     */
    "visibleWhen"?: Condition<T>;

    /**
     * 满足条件时禁用，禁用期间跳过校验。
     */
    "disabledWhen"?: Condition<T>;

    /**
     * 指定必填，字符串表示自定义错误提示。
     */
    "required"?: boolean | string;

    /**
     * 返回错误信息，校验通过时不返回内容。
     */
    "validate"?: ((value: T[keyof T], values: Readonly<T>) => string | void | Promise<string | void>);
}
