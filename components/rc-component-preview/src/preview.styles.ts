import { css } from '@crab-dev/css';
import token, { vars } from './token.js';

export const cardStyle = css`
    position: relative;
    min-width: 0;
    max-width: 100%;
    border: 1px solid ${token.card['border-color']};
    border-radius: ${token.card['border-radius']};
    background-color: ${token.card['background-color']};
    box-shadow: ${token.card['box-shadow']};
    overflow: hidden;
    transition: ${token.root.transition};
    @media (prefers-reduced-motion: reduce) { transition: none; }

    /* Keep the buttons in tab order. A mouse click alone should not pin the toolbar. */
    @media (hover: hover) and (pointer: fine) {
        &:not(:hover) > div > [data-preview-actions]:not(:has(:focus-visible)) {
            opacity: 0;
            pointer-events: none;
        }
    }
    @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
        &:not(:hover) > div > [data-preview-actions]:not(:has(:focus-visible)) {
            translate: ${token.meta.actions.translate};
            transition: ${token.meta.actions.exit.transition};
        }
    }
    @media (forced-colors: active) {
        border-color: CanvasText;
    }
`;

export const stageStyle = css`
    position: relative;
    padding: ${token.stage.padding};
    min-height: ${token.stage['min-height']};
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-x: auto;
    background-color: ${token.stage['background-color']};
`;

export const stageContentStyle = css`
    width: 100%;
    min-width: 0;
`;

export const stageCompactStyle = css`
    padding: 16px 18px;
    min-height: 88px;
`;

export const stageSpaciousStyle = css`
    padding: 30px 24px;
    min-height: 156px;
`;

export const metaInfoStyle = css`
    display: flex;
    flex-direction: column;
    gap: ${token.meta.info.gap};
    padding: ${token.meta.info.padding};
    background-color: ${token.meta.info['background-color']};
    min-width: 0;
    border-bottom: 1px ${token.meta.info.divider['border-style']} ${token.meta['border-color']};
`;

export const stageWithActionsStyle = css`
    && {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: 1fr auto;
        row-gap: ${token.meta.info.gap};
        padding-block-end: ${token.meta.info.gap};
    }
`;

export const metaTitleStyle = css`
    min-width: 0;
    overflow-wrap: anywhere;
    text-wrap: balance;
    color: ${token.meta.title.color};
    font-size: ${token.meta.title['font-size']};
    font-weight: ${token.meta.title['font-weight']};
    letter-spacing: ${token.meta.title['letter-spacing']};
    line-height: ${token.meta.title['line-height']};
`;

export const metaDescStyle = css`
    overflow-wrap: anywhere;
    color: ${token.meta.desc.color};
    font-size: ${token.meta.desc['font-size']};
    line-height: ${token.meta.desc['line-height']};

    > p {
        margin: 0;
    }
    > p + p {
        margin-top: 6px;
    }
    code {
        padding: ${token.meta.desc.code.padding};
        border-radius: ${token.meta.desc.code['border-radius']};
        background-color: ${token.meta.desc.code['background-color']};
        color: ${token.meta.desc.code.color};
        font-family: ${token.source['font-family']};
        font-size: 0.92em;
    }
    a {
        color: ${token.meta.title.color};
        text-decoration: underline;
        text-decoration-color: ${token.meta['border-color']};
        text-underline-offset: 3px;
        transition: ${token.root.transition};
    @media (prefers-reduced-motion: reduce) { transition: none; }
    }
    a:hover {
        text-decoration-color: currentColor;
    }
`;

export const metaActionsStyle = css`
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    max-width: 100%;
    justify-self: center;
    align-items: center;
    justify-content: center;
    gap: ${token.meta.actions.gap};
    padding: ${token.meta.actions.padding};
    background-color: ${token.meta.actions['background-color']};
    border: 1px ${token.meta.actions['border-style']} ${token.card['border-color']};
    border-radius: ${token.meta.actions['border-radius']};
    box-shadow: ${token.card['box-shadow']};
    @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
        &:not(:has(:focus-visible)) { transition: ${token.meta.actions.transition}; }
    }

    & > :is(button, a) {
        min-width: ${token.meta.actions['min-width']};
        min-height: ${token.meta.actions['min-height']};
    }

    @media (pointer: coarse) {
        & > :is(button, a) {
            min-width: ${token.meta.actions.touch['min-width']};
            min-height: ${token.meta.actions.touch['min-height']};
        }
    }
`;

export const copyStatusStyle = css`
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
`;

export const sourceFrameStyle = css`
    color-scheme: light;
    /* Keep existing source palette overrides scoped to this preview. */
    --code-highlight-light-foreground-color: ${token.source.syntax.light.foreground.color};
    --code-highlight-light-keyword-color: ${token.source.syntax.light.keyword.color};
    --code-highlight-light-string-color: ${token.source.syntax.light.string.color};
    --code-highlight-light-comment-color: ${token.source.syntax.light.comment.color};
    --code-highlight-light-function-color: ${token.source.syntax.light.function.color};
    --code-highlight-light-number-color: ${token.source.syntax.light.number.color};
    --code-highlight-light-tag-color: ${token.source.syntax.light.tag.color};
    --code-highlight-light-control-color: ${token.source.syntax.light.control.color};
    --code-highlight-light-variable-color: ${token.source.syntax.light.variable.color};
    --code-highlight-light-type-color: ${token.source.syntax.light.type.color};
    --code-highlight-light-attribute-color: ${token.source.syntax.light.attribute.color};
    --code-highlight-dark-foreground-color: ${token.source.syntax.dark.foreground.color};
    --code-highlight-dark-keyword-color: ${token.source.syntax.dark.keyword.color};
    --code-highlight-dark-string-color: ${token.source.syntax.dark.string.color};
    --code-highlight-dark-comment-color: ${token.source.syntax.dark.comment.color};
    --code-highlight-dark-function-color: ${token.source.syntax.dark.function.color};
    --code-highlight-dark-number-color: ${token.source.syntax.dark.number.color};
    --code-highlight-dark-tag-color: ${token.source.syntax.dark.tag.color};
    --code-highlight-dark-control-color: ${token.source.syntax.dark.control.color};
    --code-highlight-dark-variable-color: ${token.source.syntax.dark.variable.color};
    --code-highlight-dark-type-color: ${token.source.syntax.dark.type.color};
    --code-highlight-dark-attribute-color: ${token.source.syntax.dark.attribute.color};
    position: relative;
    display: grid;
    grid-template-rows: 0fr;
    background-color: ${token.source['background-color']};
    overflow: hidden;
    transition: ${token.source.transition};
    @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const sourceFrameExpandedStyle = css`
    grid-template-rows: 1fr;
`;

export const sourceFrameDarkStyle = css`
    && {
        color-scheme: dark;
        background-color: ${token.source.dark['background-color']};
        ${vars['source.outline-color-focus']}: ${token.source.dark['outline-color-focus']};
    }
    && .linenumber { color: ${token.source.dark.gutter.color}; }
`;

export const sourceClipStyle = css`
    min-height: 0;
    overflow: hidden;
`;

export const sourceScrollStyle = css`
    box-sizing: border-box;
    display: flex;
    align-items: flex-start;
    padding: ${token.source['padding-block']} 1rem;
    color: light-dark(${token.source.syntax.light.foreground.color}, ${token.source.syntax.dark.foreground.color});
    font: ${token.source['font-size']}/${token.source['line-height']} ${token.source['font-family']};
    font-variant-ligatures: none;
    border-top: 1px solid ${token.source['border-color']};
    min-width: 0;
    max-width: 100%;
    max-height: ${token.source.expanded['max-height']};
    overflow: auto;
    scrollbar-gutter: stable;
    &:focus-visible {
        outline: ${token.source['outline-width-focus']} solid ${token.source['outline-color-focus']};
        outline-offset: ${token.source['outline-offset-focus']};
    }
    @media (forced-colors: active) { &:focus-visible { outline-color: Highlight; } }

    &::-webkit-scrollbar {
        width: 10px;
        height: 10px;
    }
    &::-webkit-scrollbar-track {
        background: transparent;
    }
    &::-webkit-scrollbar-thumb {
        background-color: ${token.source.scrollbar.color};
        border-radius: 6px;
        border: 2px solid transparent;
        background-clip: padding-box;
    }
    &::-webkit-scrollbar-thumb:hover {
        background-color: ${token.source.scrollbar['color-hover']};
    }

    /* The single focusable region scrolls the gutter and code together. */
    && > pre {
        flex: none;
        max-inline-size: none;
        margin: 0;
        padding: 0;
        overflow: visible;
        background: transparent;
        font: inherit;
        tab-size: ${token.source['tab-size']};
    }
    && > pre > code { font: inherit; }

    .linenumber {
        white-space: pre;
        flex: none;
        min-width: ${token.source.gutter['min-width']};
        padding-right: ${token.source.gutter['padding-right']};
        margin-right: ${token.source.gutter['margin-right']};
        text-align: right;
        color: ${token.source.gutter.color};
        user-select: none;
        font-variant-numeric: tabular-nums;
    }
`;

export const sourceLoadingStyle = css`
    display: grid;
    width: 100%;
    min-height: 7rem;
    place-items: center;
    color: ${token.source.gutter.color};
    font-size: ${token.meta.desc['font-size']};
`;

export const sourceLoadingDarkStyle = css`
    && { color: ${token.source.dark.gutter.color}; }
`;
