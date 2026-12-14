import type {
    CSSProperties,
    HTMLAttributes,
    DOMEvent,
    Child
} from '@crab-dev/aot-dom';

export interface BreadcrumbsItem {
    key?: string | number;
    title: Child;
    href?: string;
    disabled?: boolean;
    className?: string;
    style?: CSSProperties;
    onClick?: (event: DOMEvent<HTMLElement, MouseEvent>) => void;
}

interface BaseBreadcrumbsProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
    items: BreadcrumbsItem[];
    separator?: Child;
    maxCount?: number;
    ellipsis?: Child;
    /** 用展开按钮公开 maxCount 折叠的路径。 */
    expandCollapsed?: boolean;
    /** 展开按钮的可访问名称，缺省跟随当前语言。 */
    expandLabel?: string;
}

export type BreadcrumbsProps = BaseBreadcrumbsProps;
