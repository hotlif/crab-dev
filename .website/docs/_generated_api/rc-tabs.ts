// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type DOMEvent<T0 = unknown, T1 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0, T1] };
type HTMLElement = DocsTypePlaceholder;
type KeyboardEvent = DocsTypePlaceholder;
type MouseEvent = DocsTypePlaceholder;
type TabsBarExtraContent = DocsTypePlaceholder;
type TabsChangeDetails = DocsTypePlaceholder;
type TabsItem = DocsTypePlaceholder;
type TabsSize = DocsTypePlaceholder;
type TabsType = DocsTypePlaceholder;

export interface TabsProps {
    /**
     * 按显示顺序排列的条目。
     */
    "items": TabsItem[];

    /**
     * 选择标签栏外观。
     * @default ’line’
     */
    "type"?: TabsType;

    /**
     * 设置组件尺寸。
     */
    "size"?: TabsSize;

    /**
     * 将标签栏居中排列。
     * @default false
     */
    "centered"?: boolean;

    /**
     * 离开标签页时卸载其内容。
     * @default false
     */
    "destroyInactiveTabPane"?: boolean;

    /**
     * 标签栏中的附加内容。
     */
    "tabBarExtraContent"?: Child | TabsBarExtraContent;

    /**
     * 请求关闭标签页时接收对应的键。
     */
    "onTabClose"?: (key: string, event: DOMEvent<HTMLElement, MouseEvent> | DOMEvent<HTMLElement, KeyboardEvent>) => void;

    /**
     * 受控值。收到 onValueChange 后由调用方更新。 与 defaultValue 互斥，不能同时提供。
     */
    "value"?: string;

    /**
     * 非受控模式的初始值，后续变化由组件管理。 与 value 互斥，不能同时提供。
     */
    "defaultValue"?: string;

    /**
     * 值变化时接收新值。受控模式下请同步更新 value。
     */
    "onValueChange"?: ((value: string, details: TabsChangeDetails) => void);
}
