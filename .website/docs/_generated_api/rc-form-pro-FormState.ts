// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Error = DocsTypePlaceholder;
type HTMLElement = DocsTypePlaceholder;
type Partial<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Readonly<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type Record<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type T = DocsTypePlaceholder;

export interface FormState {
    /**
     * 读取指定字段。
     */
    "getValue": <K extends keyof T>(name: K) => T[K];

    /**
     * 读取当前草稿的只读视图。
     */
    "getValues": () => Readonly<T>;

    /**
     * 修改单个字段并清除该字段的错误。
     */
    "setValue": <K extends keyof T>(name: K, value: T[K]) => void;

    /**
     * 批量更新顶层字段。
     */
    "setValues": (changes: Partial<T>) => void;

    /**
     * 以字段名索引的校验错误。
     */
    "getErrors": () => Readonly<Partial<Record<keyof T, string>>>;

    /**
     * 当前草稿是否有未保存的修改。
     */
    "dirty": boolean;

    /**
     * 正在执行提交校验或保存。
     */
    "submitting": boolean;

    /**
     * 校验函数或字段配置抛出的异常。
     */
    "error": Error | null;

    /**
     * 恢复最近一次成功加载或保存的记录。
     */
    "reset": () => void;

    /**
     * 获取当前挂载的编辑器 DOM 元素。隐藏或离屏未挂载时返回 null。
     */
    "getEditor": (name: keyof T & string) => HTMLElement | null;

    /**
     * 滚动到字段，等待虚拟窗口更新。字段不可见时返回 false。
     */
    "scrollTo": (name: keyof T & string) => Promise<boolean>;

    /**
     * 定位并聚焦字段，返回是否成功获得焦点。
     */
    "focus": (name: keyof T & string) => Promise<boolean>;

    /**
     * 合并服务端返回的字段错误。
     */
    "setErrors": (messages: Partial<Record<keyof T, string>>) => void;

    /**
     * 清除指定字段的错误，省略名称则清除所有字段错误。
     */
    "clearErrors": (name?: keyof T & string) => void;

    /**
     * 校验指定字段或所有可用字段，定位首个错误。
     */
    "validate": (name?: keyof T & string) => Promise<boolean>;

    /**
     * 校验通过后保存，返回操作是否成功。
     */
    "submit": () => Promise<boolean>;
}
