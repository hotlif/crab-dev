// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Child = DocsTypePlaceholder;
type PreviewCodeTheme = DocsTypePlaceholder;
type PreviewDensity = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };

export interface PreviewProps {
    /**
     * 预览顶部的标题，支持文本或自定义节点。
     */
    "title"?: Child;

    /**
     * 描述内容（标题下方一行）。 - 传入 string 时按 Markdown 内联语法渲染； - 传入 Child 时原样渲染。
     */
    "description"?: Child;

    /**
     * 预览底部的附加操作，排在内置图标按钮之前。
     */
    "actions"?: Child;

    /**
     * 在新窗口打开的 URL；为空时隐藏外链按钮
     */
    "path"?: string;

    /**
     * 展示在源码区的代码字符串；为空时隐藏「源码」按钮
     */
    "sourceCode"?: string;

    /**
     * 源码语言，默认 tsx。TSX、JSX、TypeScript、JavaScript 和 AOT DOM 使用同一分词器，其他语言按纯文本展示。
     */
    "language"?: string;

    /**
     * 源码高亮主题，默认 light
     */
    "codeTheme"?: PreviewCodeTheme;

    /**
     * 预览区密度，控制舞台留白
     */
    "density"?: PreviewDensity;

    /**
     * 默认是否展开代码，默认 false
     */
    "defaultExpanded"?: boolean;

    /**
     * 自定义新窗口打开方式，默认 window.open
     */
    "onOpenExternal"?: (path: string) => void;

    /**
     * 自定义复制行为；默认 navigator.clipboard.writeText
     */
    "onCopyCode"?: (code: string) => Promise<void> | void;
}
