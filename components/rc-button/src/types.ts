import type { Child, ComponentProps, DOMEvent } from '@crab-dev/aot-dom';

/** Crab UI 操作层级。 */
export type ButtonAppearance = 'elevated' | 'primary' | 'tonal' | 'outlined' | 'text';

/** @deprecated 旧外观仅用于兼容。新代码使用 ButtonAppearance，危险操作使用 danger。 */
export type LegacyButtonAppearance = 'subtle' | 'dashed' | 'link' | 'danger';

interface BaseButtonProps {
    /**
     * 图标（左侧）
     */
    icon?: Child;

    /**
     * 图标（右侧）
     */
    iconAfter?: Child;

    /**
     * 加载中
     * @default false
     */
    loading?: boolean;

    /**
     * 自定义加载图标，替换默认旋转 Spinner
     */
    loadingIcon?: Child;

    /**
     * 外观：elevated（浮起）、primary（实色）、tonal（浅色）、outlined（描边，默认）、text（文字）。subtle 兼容映射为 outlined。
     */
    appearance?: ButtonAppearance | LegacyButtonAppearance;

    /** 危险操作语义，可与公开外观组合；应同时提供明确的动作文案。 */
    danger?: boolean;

    /**
     * 显式设置 xs/s/m/l/xl，省略时跟随全局尺寸。
     */
    size?: 'xs' | 's' | 'm' | 'l' | 'xl';

    /**
     * 默认使用控件圆角，circle 适用于纯图标按钮。
     */
    shape?: 'round' | 'square' | 'circle';

    /**
     * 选中状态（toggle / 工具栏过滤器场景）
     */
    isSelected?: boolean;

    /**
     * 宽度撑满父容器
     * @default false
     */
    shouldFitContainer?: boolean;

}

type ClickHandler<Element extends HTMLElement> = (event: DOMEvent<Element, MouseEvent>) => void | Promise<void>;
type ContentProps =
    | { children: Child; 'aria-label'?: string }
    | { children?: never; 'aria-label': string };
type NativeAttributes = ComponentProps<'button'>;
type LinkAttributes = ComponentProps<'a'>;
type ExcludeOtherAttributes<Own, Other> = {
    [Key in Exclude<keyof Other, keyof Own | 'disabled'>]?: never;
};

type NativeButtonAttributes = ExcludeOtherAttributes<NativeAttributes, LinkAttributes> & Omit<
    ComponentProps<'button'>, keyof BaseButtonProps | 'children' | 'onClick' | 'onClickCapture'
> & {
    href?: never;
    onClick?: ClickHandler<HTMLButtonElement>;
    onClickCapture?: ClickHandler<HTMLButtonElement>;
};

type LinkButtonAttributes = ExcludeOtherAttributes<LinkAttributes, NativeAttributes> & Omit<
    ComponentProps<'a'>, keyof BaseButtonProps | 'children' | 'onClick' | 'onClickCapture' | 'href'
> & {
    href: string;
    disabled?: boolean;
    onClick?: ClickHandler<HTMLAnchorElement>;
    onClickCapture?: ClickHandler<HTMLAnchorElement>;
};

type CommonButtonProps = BaseButtonProps & ContentProps;

/** 原生按钮，ref 和事件对应 HTMLButtonElement。 */
export type ButtonNativeProps = CommonButtonProps & NativeButtonAttributes;

/** 链接按钮，支持原生链接属性，ref 和事件对应 HTMLAnchorElement。 */
export type ButtonLinkProps = CommonButtonProps & LinkButtonAttributes;

export type ButtonProps = CommonButtonProps & (NativeButtonAttributes | LinkButtonAttributes);

export interface ButtonGroupProps {
    children: Child;
    className?: string;
    size?: ButtonProps['size'];
    appearance?: ButtonProps['appearance'];
    danger?: boolean;
    /** Expressive 连接式按钮组；默认 standard 保留独立按钮间距。 */
    variant?: 'standard' | 'connected';
}
