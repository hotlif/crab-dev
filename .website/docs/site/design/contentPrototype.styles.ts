import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const contentPrototype = css`
    max-inline-size: 62rem;
    margin-inline: auto;
    & .crab-design-hero {
        min-height: auto;
        padding: .75rem clamp(.5rem, 2vw, 1.65rem) 0;
        border: 0;
        background: transparent;
    }
    & .crab-design-hero > div:first-child {
        max-inline-size: 100%;
    }
    & :is(.crab-design-hero-art, .crab-design-status) {
        display: none;
    }
    & .crab-design-body {
        container-type: inline-size;
    }
    &[data-prototype-design="crab"] .crab-content-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    & :is(.crab-content-scroll, [data-content-focus]):focus-visible {
        outline: 2px solid ${token.color.border.focus};
        outline-offset: 3px;
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-content-stage {
            border-color: CanvasText;
        }
        & :is(.crab-content-scroll, [data-content-focus]):focus-visible {
            outline-color: Highlight;
        }
    }
`;

export const contentStage = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: .8rem;
    min-inline-size: 0;
    padding: clamp(.8rem, 2.4cqi, 1.35rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
    & :is(.crab-content-caption, .crab-content-status) {
        margin: 0;
    }
`;

export const contentActions = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .45rem .65rem;
`;

export const contentCaption = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
`;

export const contentStatus = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
`;

export const contentRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
    }
    & {
        display: grid;
        gap: .5rem;
        margin: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr);
        gap: .25rem .75rem;
        align-items: baseline;
    }
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
    @container (max-width: 24rem) {
        & > div {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const contentRoster = css`
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
    & > li {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: .65rem;
        min-inline-size: 0;
        padding-block: .48rem;
        overflow-wrap: anywhere;
    }
    & > li + li {
        border-block-start: 1px solid ${token.color.border.subtle};
    }
    &[data-dense="true"] > li {
        gap: .45rem;
        padding-block: .25rem;
    }
    & li strong {
        display: block;
    }
`;

export const contentRegion = css`
    display: grid;
    gap: .6rem;
    min-inline-size: 0;
    padding: .7rem;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.radius.md};
    overflow-wrap: anywhere;
    & > :is(h3, p) {
        margin: 0;
    }
    & > :is(button, a) {
        justify-self: start;
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const contentNav = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .5rem;
`;

export const contentUnreadTab = css`
    min-inline-size: 8.5rem;
`;

export const contentCardGrid = css`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: .75rem;
    align-items: start;
    & > * {
        min-inline-size: 0;
        overflow-wrap: anywhere;
    }
    & p {
        margin: .35rem 0 0;
    }
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const contentCardTitle = css`
    margin: 0;
    font: inherit;
`;

export const contentCodeKey = css`
    font-family: monospace;
    font-size: .82em;
    overflow-wrap: anywhere;
`;

export const contentReaderLayout = css`
    display: grid;
    grid-template-columns: 9rem minmax(0, 1fr);
    gap: .9rem;
    align-items: start;
    & > article {
        min-inline-size: 0;
        max-inline-size: 66ch;
    }
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const contentToc = css`
    display: grid;
    gap: .45rem;
    font-size: .9rem;
    @container (max-width: 42rem) {
        & {
            grid-row: 1;
            grid-template-columns: repeat(auto-fit, minmax(6.3rem, 1fr));
        }
    }
`;

export const contentScroll = css`
    display: block;
    max-inline-size: 100%;
    overflow-x: auto;
    margin-block: .65rem;
    & > table {
        min-inline-size: 25rem;
    }
    & > pre {
        min-inline-size: max-content;
    }
`;

export const contentTagGroups = css`
    display: grid;
    gap: .65rem;
`;

export const contentTagLong = css`
    white-space: normal;
    overflow-wrap: anywhere;
`;

export const contentDeviceTags = css`
    & > li {
        grid-template-columns: minmax(0, 1fr) auto;
    }
`;
