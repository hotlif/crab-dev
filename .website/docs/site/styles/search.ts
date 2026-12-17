import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

export const searchDialog = css`
    --crab-docs-search-edge: max(${globalToken.space[4]}, env(safe-area-inset-bottom, 0px));
    --dialog-root-top: max(env(safe-area-inset-top, 0px), clamp(${globalToken.space[4]}, 8dvh, ${globalToken.space[20]}));
    --dialog-root-padding: 0;
    --dialog-root-max-height: calc(100dvh - var(--dialog-root-top) - var(--crab-docs-search-edge));
    max-height: var(--dialog-root-max-height);
    width: min(42rem, calc(100vw - 2rem));
    & button {
        min-height: 2.75rem;
    }
    @media (max-height: 480px) {
        & {
            --dialog-root-top: max(${globalToken.space[2]}, env(safe-area-inset-top, 0px));
        }
    }
`;

export const search = css`
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: min(36rem, calc(100dvh - var(--dialog-root-top) - var(--crab-docs-search-edge) - 2px));
    padding: ${globalToken.space[5]};
    @media (max-width: 1023px) {
        & {
            padding: ${globalToken.space[4]};
        }
    }
    @media (max-height: 480px) {
        & {
            padding: ${globalToken.space[3]};
        }
    }
`;

export const searchHeading = css`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: ${token.space["stack-gap"]};
    margin-bottom: ${token.space["stack-gap"]};
    & h2 {
        margin: 0;
        font-size: ${token.typography.title.medium["font-size"]};
        font-weight: ${token.font.weight.strong};
        line-height: ${token.typography.title.medium["line-height"]};
    }
    & .crab-docs-search-close {
        width: 2.75rem;
        height: 2.75rem;
        padding: 0;
        flex: none;
        color: ${token.color.text.secondary};
    }
    @media (max-height: 480px) {
        & {
            margin-bottom: ${globalToken.space[2]};
        }
    }
`;

export const searchField = css`
    flex: none;
    padding-inline: ${token.space["control-padding-x"]};
    border: 1px solid ${token.color.border.default};
    border-radius: ${token.shape.control};
    background: var(--crab-docs-nav-hover);
    &:focus-within {
        border-color: transparent;
        outline: 2px solid ${token.color.focus.ring};
        outline-offset: 1px;
    }
    & .crab-docs-search-input:has(input:focus-visible), & input:focus-visible {
        outline: none;
    }
    @media (forced-colors: active) {
        &:focus-within {
            outline-color: Highlight;
        }
    }
    & .crab-docs-search-clear {
        width: 2.75rem;
        height: 2.75rem;
        padding: 0;
    }
`;

export const searchInput = css`
    width: 100%;
    min-height: ${globalToken.space[12]};
    font-size: ${token.font.size.subhead};
    line-height: 1.5;
`;

export const searchMeta = css`
    display: flex;
    justify-content: space-between;
    gap: ${token.space["stack-gap"]};
    padding: ${token.space["section-gap"]} ${token.space["inline-gap"]} ${token.space["component-gap"]};
    font-size: ${token.font.size.caption};
    color: ${token.color.text.secondary};
    flex: none;
    @media (max-height: 480px) {
        & {
            padding-block: ${globalToken.space[1]};
        }
    }
`;

export const searchScroll = css`
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    padding: ${token.space["inline-gap"]};
`;

export const results = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.space["inline-gap"]};
    list-style: none;
    padding: 0;
    margin: 0;
    & > li {
        min-width: 0;
    }
    & button {
        display: block;
        position: relative;
        width: 100%;
        height: auto;
        min-height: ${globalToken.space[20]};
        border: 1px solid transparent;
        border-radius: ${token.shape.control};
        color: ${token.color.text.primary};
        background: transparent;
        box-shadow: none;
        white-space: normal;
        text-align: left;
        padding: ${token.space["stack-gap"]} ${globalToken.space[10]} ${token.space["stack-gap"]} ${token.space["stack-gap"]};
        line-height: 1.5;
    }
    & button > span {
        display: block;
        min-width: 0;
    }
    & .crab-docs-result-heading {
        display: flex;
        align-items: baseline;
        gap: ${token.space["stack-gap"]};
    }
    & strong {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-width: 0;
        flex: 1;
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.strong};
        line-height: 1.5;
        overflow-wrap: anywhere;
    }
    & button:hover {
        background: var(--crab-docs-nav-hover);
        box-shadow: none;
    }
    & button[aria-selected="true"] {
        background: var(--crab-docs-nav-selected);
        box-shadow: none;
    }
    & button[aria-selected="true"] strong {
        color: ${token.color.selection.foreground};
    }
    & [aria-selected="true"] .crab-docs-result-enter {
        visibility: visible;
    }
`;

export const resultKind = css`
    flex: none;
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    font-weight: ${token.font.weight.body};
`;

export const resultDetail = css`
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-weight: ${token.font.weight.body};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
    line-height: 1.5;
    margin-top: ${token.space["inline-gap"]};
    overflow-wrap: anywhere;
`;

export const resultSource = css`
    display: block;
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    font-weight: ${token.font.weight.body};
    line-height: 1.5;
    margin-top: ${token.space["inline-gap"]};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

export const resultEnter = css`
    position: absolute;
    right: ${token.space["stack-gap"]};
    top: 50%;
    transform: translateY(-50%);
    color: ${token.color.text.link};
    visibility: hidden;
    font-size: ${token.font.size.subhead};
`;

export const searchHelp = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${token.space["section-gap"]};
    padding-top: ${token.space["stack-gap"]};
    margin-top: ${token.space["component-gap"]};
    border-top: 1px solid ${token.color.border.subtle};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    flex: none;
    & kbd {
        display: inline-flex;
        justify-content: center;
        min-width: ${globalToken.space[5]};
        padding-inline: ${token.space["inline-gap"]};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.radius.sm};
        font: inherit;
        line-height: 1.5;
    }
    @media (max-width: 1023px) {
        & {
            gap: ${token.space["component-gap"]};
        }
    }
    @media (max-height: 480px) {
        & {
            margin-top: ${globalToken.space[1]};
            padding-top: ${globalToken.space[1]};
        }
    }
`;

export const resultHeading = css`
    @media (max-width: 1023px) {
        & {
            flex-wrap: wrap;
        }
    }
`;
