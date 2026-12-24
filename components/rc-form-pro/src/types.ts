import type {} from '@crab-dev/rc-data-type';

export interface FormDataType {
    /** 传给编辑器的属性，字段配置优先。 */
    props?: Record<string, unknown>;
    /** 默认绑定 value，布尔型编辑器可指定 checked。 */
    binding?: 'value' | 'checked';
}

declare module '@crab-dev/rc-data-type' {
    interface DataTypeExtensions<_T> {
        form?: FormDataType;
    }
}

type Condition<T> = { name: keyof T & string; equals: unknown } | ((values: Readonly<T>) => boolean);

export interface FormField<T extends object = Record<string, unknown>> {
    /** 对应表单数据的顶层键。 */
    name: keyof T & string;
    /** 关联编辑器的可见标签。 */
    label: string;
    /** 在当前 DataType 作用域中注册的类型名。 */
    dataType: string;
    /** 传给编辑器的属性，字段配置优先。 */
    props?: Record<string, unknown>;
    /** 跨列数，最大为容器当前列数。 */
    colSpan?: number;
    /** 连续占用的行数。 */
    rowSpan?: number;
    /** 满足条件时显示，隐藏时保留值。 */
    visibleWhen?: Condition<T>;
    /** 满足条件时禁用，禁用期间跳过校验。 */
    disabledWhen?: Condition<T>;
    /** 指定必填，字符串表示自定义错误提示。 */
    required?: boolean | string;
    /** 返回错误信息，校验通过时不返回内容。 */
    validate?: (value: T[keyof T], values: Readonly<T>) => string | void | Promise<string | void>;
}

export interface FormDataSourceOptions<T extends object> {
    /** 表单挂载时自动调用，也可通过 dataSource.query() 重新加载。 */
    query?: (signal: AbortSignal) => Promise<T>;
    /** 保存成功可返回服务端规范化后的完整记录。 */
    save?: (values: T, signal: AbortSignal) => Promise<T | void>;
}

export const formBinding: unique symbol = Symbol('FormPro');
export const sourceBinding: unique symbol = Symbol('FormDataSource');

export interface FormDataSourceState<T extends object> {
    /** 正在加载记录。 */
    readonly loading: boolean;
    /** 正在发送保存请求。 */
    readonly saving: boolean;
    /** 最近的请求异常。 */
    readonly error: Error | null;
    /** 加载记录并回填已连接的表单。请求失败或过期时返回 undefined。 */
    query(): Promise<T | undefined>;
    /** 直接保存记录，不执行表单校验。成功时返回保存后的完整记录。 */
    save(values: T): Promise<T | undefined>;
}

export interface FormDataSource<T extends object> extends FormDataSourceState<T> {
    [sourceBinding]: {
        connect(start: () => void, apply: (record: T) => void): () => void;
        cancel(): void;
    };
}

export interface FormState<T extends object> {
    /** 读取指定字段。 */
    getValue<K extends keyof T>(name: K): T[K];
    /** 读取当前草稿的只读视图。 */
    getValues(): Readonly<T>;
    /** 修改单个字段并清除该字段的错误。 */
    setValue<K extends keyof T>(name: K, value: T[K]): void;
    /** 批量更新顶层字段。 */
    setValues(changes: Partial<T>): void;
    /** 以字段名索引的校验错误。 */
    getErrors(): Readonly<Partial<Record<keyof T, string>>>;
    /** 当前草稿是否有未保存的修改。 */
    readonly dirty: boolean;
    /** 正在执行提交校验或保存。 */
    readonly submitting: boolean;
    /** 校验函数或字段配置抛出的异常。 */
    readonly error: Error | null;
    /** 恢复最近一次成功加载或保存的记录。 */
    reset(): void;
    /** 获取当前挂载的编辑器 DOM 元素。隐藏或离屏未挂载时返回 null。 */
    getEditor(name: keyof T & string): HTMLElement | null;
    /** 滚动到字段，等待虚拟窗口更新。字段不可见时返回 false。 */
    scrollTo(name: keyof T & string): Promise<boolean>;
    /** 定位并聚焦字段，返回是否成功获得焦点。 */
    focus(name: keyof T & string): Promise<boolean>;
    /** 合并服务端返回的字段错误。 */
    setErrors(messages: Partial<Record<keyof T, string>>): void;
    /** 清除指定字段的错误，省略名称则清除所有字段错误。 */
    clearErrors(name?: keyof T & string): void;
    /** 校验指定字段或所有可用字段，定位首个错误。 */
    validate(name?: keyof T & string): Promise<boolean>;
    /** 校验通过后保存，返回操作是否成功。 */
    submit(): Promise<boolean>;
}

export interface FormView<T extends object> {
    getEditor(name: string): HTMLElement | null;
    reveal(name: string, focus: boolean): Promise<boolean>;
    disabled(field: FormField<T>): boolean;
}

export interface FormProInstance<T extends object = Record<string, unknown>> extends FormState<T> {
    [sourceBinding](source: FormDataSource<T>): () => void;
    [formBinding](fields: readonly FormField<T>[] | null, view: FormView<T>): () => void;
}

export interface FormProProps<T extends object> {
    /** 每个字段名在表单内唯一。 */
    fields: readonly FormField<T>[] | ((signal: AbortSignal) => Promise<readonly FormField<T>[]>);
    /** 可选的 useFormPro 实例。省略时组件自行管理草稿。 */
    form?: FormProInstance<T>;
    /** 可选的 useFormDataSource 实例。省略时仅在内存中保存。 */
    dataSource?: FormDataSource<T>;
    /** 最大列数，容器变窄时自动减少。 */
    columns?: number;
    /** 大步滚轮输入默认平滑滚动，设为 false 可关闭缓动。 */
    smoothWheel?: boolean;
    /** 最大视口高度，单位 px。 */
    height?: number;
    /** 单行占用高度，含标签、编辑器和错误信息。 */
    rowHeight?: number;
}
