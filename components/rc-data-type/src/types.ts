import type { Child } from '@crab-dev/aot-dom';

/** 消费组件通过模块扩展声明自己的配置。 */
export interface DataTypeExtensions<_T> {}

export interface DataTypeItem<T = unknown> {
    /** 业务配置中的 dataType，当前作用域内唯一。 */
    name: string;
    /** 具体属性由消费组件绑定。 */
    editor: (props: never) => Child;
    /** 消费组件声明的可选配置，例如 TablePro 的 table。 */
    extensions?: DataTypeExtensions<T>;
}

export interface DataTypeProps<T = unknown> {
    /** 注册到当前组件树的类型列表。同名项覆盖父级定义，更新时请替换数组。 */
    types: readonly DataTypeItem<T>[];
    children: Child;
}

export interface DataTypeRegistry<T = unknown> {
    get(name: string): DataTypeItem<T> | undefined;
    readonly entries: ReadonlyMap<string, DataTypeItem<T>>;
}
