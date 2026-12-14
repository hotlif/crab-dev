// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type ButtonProps = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;

export interface ButtonGroupProps {
    /**
     * 组件内显示的内容。
     */
    "children": Child;

    /**
     * 附加到根元素的 CSS 类名。
     */
    "className"?: string;

    /**
     * 设置组件尺寸。
     */
    "size"?: ButtonProps['size'];

    /**
     * 设置组内按钮的默认外观。
     */
    "appearance"?: ButtonProps['appearance'];

    /**
     * 使用危险操作的强调色。
     */
    "danger"?: boolean;

    /**
     * Expressive 连接式按钮组；默认 standard 保留独立按钮间距。
     */
    "variant"?: 'standard' | 'connected';
}
