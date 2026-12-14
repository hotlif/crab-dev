import type { ComponentProps, HTMLAttributes, RefTarget } from '@crab-dev/aot-dom';

export type ProseSize = 'sm' | 'base' | 'lg' | 'xl';

export type ProseTag = 'div' | 'article' | 'section' | 'main';

type ProseRoot =
    | { as?: 'div'; ref?: RefTarget<HTMLDivElement> | null }
    | { as: Exclude<ProseTag, 'div'>; ref?: RefTarget<HTMLElement> | null }
    | { as: ProseTag; ref?: never };

interface ProseOptions extends HTMLAttributes<HTMLElement> {
    /**
     * 排版尺寸变体
     * @default 'base'
     */
    size?: ProseSize;

    /**
     * 使用当前主题 inverse 背景配对的排版前景；承载容器需提供对应的 inverse 背景。
     * @default false
     */
    invert?: boolean;

    /**
     * 根元素的 HTML 标签名
     * @default 'div'
     */
    as?: ProseTag;

    /** 根节点引用。默认元素为 HTMLDivElement，语义标签对应 HTMLElement。 */
    ref?: ProseRoot['ref'];
}

export type ProseProps = ProseOptions & ProseRoot;

/** Named native scroll region for a wide table or code block inside Prose. */
export type ProseScrollRegionProps = Omit<ComponentProps<'div'>, 'role' | 'tabIndex' | 'aria-label' | 'aria-labelledby'> & (
    | { 'aria-label': string; 'aria-labelledby'?: string }
    | { 'aria-label'?: string; 'aria-labelledby': string }
);
