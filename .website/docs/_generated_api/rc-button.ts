// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type ButtonAppearance = DocsTypePlaceholder;
type Child = DocsTypePlaceholder;
type ClickHandler<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type DataValue = DocsTypePlaceholder;
type HTMLAnchorElement = DocsTypePlaceholder;
type HTMLButtonElement = DocsTypePlaceholder;
type LegacyButtonAppearance = DocsTypePlaceholder;
type ReferrerPolicy = DocsTypePlaceholder;

export interface ButtonProps {
    /**
     * 图标（左侧）
     */
    "icon"?: Child;

    /**
     * 图标（右侧）
     */
    "iconAfter"?: Child;

    /**
     * 加载中
     * @default false
     */
    "loading"?: boolean;

    /**
     * 自定义加载图标，替换默认旋转 Spinner
     */
    "loadingIcon"?: Child;

    /**
     * 外观：elevated（浮起）、primary（实色）、tonal（浅色）、outlined（描边，默认）、text（文字）。subtle 兼容映射为 outlined。
     * @default outlined
     */
    "appearance"?: ButtonAppearance | LegacyButtonAppearance;

    /**
     * 危险操作语义，可与公开外观组合；应同时提供明确的动作文案。
     */
    "danger"?: boolean;

    /**
     * 显式设置 xs/s/m/l/xl，省略时跟随全局尺寸。
     */
    "size"?: 'xs' | 's' | 'm' | 'l' | 'xl';

    /**
     * 默认使用控件圆角，circle 适用于纯图标按钮。
     */
    "shape"?: 'round' | 'square' | 'circle';

    /**
     * 选中状态（toggle / 工具栏过滤器场景）
     */
    "isSelected"?: boolean;

    /**
     * 宽度撑满父容器
     * @default false
     */
    "shouldFitContainer"?: boolean;

    /**
     * 组件内显示的内容。
     */
    "children"?: Child;

    /**
     * 为缺少可见标签的控件提供无障碍名称。
     */
    "aria-label"?: (string) & (DataValue);

    /**
     * 打开链接时使用的来源信息策略。 与 form、name、formAction、formEncType、formMethod、formNoValidate、formTarget、value、popoverTarget、popoverTargetAction 互斥，不能同时提供。
     */
    "referrerPolicy"?: ReferrerPolicy;

    /**
     * 提示浏览器下载链接资源，可指定建议文件名。 与 form、name、formAction、formEncType、formMethod、formNoValidate、formTarget、value、popoverTarget、popoverTargetAction 互斥，不能同时提供。
     */
    "download"?: boolean | string;

    /**
     * 设置链接地址，提供后按钮以链接形式呈现。
     */
    "href"?: (undefined) & (never) | string;

    /**
     * 链接目标的语言。 与 form、name、formAction、formEncType、formMethod、formNoValidate、formTarget、value、popoverTarget、popoverTargetAction 互斥，不能同时提供。
     */
    "hrefLang"?: string;

    /**
     * 访问链接时发送通知的地址列表。 与 form、name、formAction、formEncType、formMethod、formNoValidate、formTarget、value、popoverTarget、popoverTargetAction 互斥，不能同时提供。
     */
    "ping"?: string;

    /**
     * 当前页面与目标资源的关系。 与 form、name、formAction、formEncType、formMethod、formNoValidate、formTarget、value、popoverTarget、popoverTargetAction 互斥，不能同时提供。
     */
    "rel"?: string;

    /**
     * 指定打开链接的浏览上下文。 与 form、name、formAction、formEncType、formMethod、formNoValidate、formTarget、value、popoverTarget、popoverTargetAction 互斥，不能同时提供。
     */
    "target"?: string;

    /**
     * 禁用交互。
     */
    "disabled"?: boolean;

    /**
     * 关联表单的 ID。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "form"?: string;

    /**
     * 提交表单时使用的字段名。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "name"?: string;

    /**
     * 覆盖所属表单的提交地址。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "formAction"?: string;

    /**
     * 覆盖所属表单的提交编码。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "formEncType"?: string;

    /**
     * 覆盖所属表单的提交方法。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "formMethod"?: string;

    /**
     * 提交时跳过表单校验。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "formNoValidate"?: boolean;

    /**
     * 指定显示表单提交结果的浏览上下文。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "formTarget"?: string;

    /**
     * 用此按钮提交表单时，与 name 一起提交的值。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "value"?: string | number;

    /**
     * 要控制的弹出元素 ID。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "popoverTarget"?: string;

    /**
     * 指定对目标弹出元素执行的操作。 与 referrerPolicy、download、hrefLang、ping、rel、target 互斥，不能同时提供。
     */
    "popoverTargetAction"?: 'hide' | 'show' | 'toggle';

    /**
     * 点击时调用，接收点击事件。
     */
    "onClick"?: ClickHandler<HTMLButtonElement> | ClickHandler<HTMLAnchorElement>;

    /**
     * 在捕获阶段处理点击事件。
     */
    "onClickCapture"?: ClickHandler<HTMLButtonElement> | ClickHandler<HTMLAnchorElement>;
}
