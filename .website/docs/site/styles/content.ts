import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

export const toc = css`
    &[data-variant="mobile"] {
        display: none;
    }
`;

export const pageHeading = css`
    display: grid;
    gap: ${token["space"]["stack-gap"]};
    margin-bottom: ${token.space["group-gap"]};
    & h1 {
        font-size: ${token.typography.headline.large["font-size"]};
        font-weight: ${token.typography.headline.large["font-weight"]};
        line-height: ${token.typography.headline.large["line-height"]};
        letter-spacing: 0;
        overflow-wrap: anywhere;
    }
    & > * {
        margin: 0;
    }
    & > p {
        color: ${token["color"]["text"]["secondary"]};
    }
`;

export const muted = css`
    color: ${token["color"]["text"]["secondary"]};
    font-size: ${token["font"]["size"]["caption"]};
`;

export const prose = css`
    & > h2 {
        margin: ${token.space["page-padding"]} 0 ${token.space["section-gap"]};
        font-size: ${token.typography.headline.small["font-size"]};
    }
    & > h3 {
        margin-top: ${token.space["group-gap"]};
        font-size: ${token.typography.title.large["font-size"]};
    }
    & > :is(h2,h3,h4) {
        font-weight: ${token.typography.headline.small["font-weight"]};
        line-height: ${token.typography.headline.small["line-height"]};
    }
    & > :is(p,ul,ol) code {
        padding: ${globalToken.space["0-5"]} ${token.space["inline-gap"]};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.radius.sm};
        background: var(--crab-docs-code-background);
        font-family: ${globalToken.font.family.mono};
        font-size: .875em;
        overflow-wrap: anywhere;
    }
    & > p {
        max-width: 72ch;
        margin: ${token["space"]["stack-gap"]} 0;
    }
    & > :is(p, ul, ol, blockquote), & > details > :is(p, ul, ol) {
        overflow-wrap: anywhere;
    }
    & > p a, & > ul a {
        text-decoration: underline;
        text-underline-offset: .2em;
    }
    & > table {
        width: 100%;
        display: block;
        overflow-x: auto;
        border-collapse: collapse;
    }
    & > table :is(th,td) {
        border-bottom: 1px solid ${token["color"]["fill"]["default"]};
        padding: ${token["space"]["stack-gap"]};
        text-align: left;
    }
    & > details {
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        padding: ${token["space"]["section-gap"]};
        margin-block: ${token["space"]["section-gap"]};
    }
    & > :is(h2,h3,h4) {
        scroll-margin-top: 9rem;
    }
    & .crab-docs-code {
        background: ${token.color.surface.low};
    }
`;

export const api = css`
    & > details {
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        padding: ${token["space"]["section-gap"]};
        margin-block: ${token["space"]["section-gap"]};
    }
    & {
        min-width: 0;
        margin-block: ${token.space["group-gap"]};
        overflow-wrap: anywhere;
    }
    & :is(dt, strong) > a {
        min-width: 0;
        color: inherit;
        text-decoration: none;
    }
    & :is(dt, strong) > a:is(:hover, :focus-visible) {
        text-decoration: underline;
        text-underline-offset: .2em;
    }
    & {
        font-size: ${token.font.size.body};
        line-height: 1.65;
    }
    & .crab-docs-api-heading {
        margin-bottom: ${globalToken.space[3]};
        align-items: baseline;
    }
`;

export const page = css`
    & [id] {
        scroll-margin-top: 9rem;
    }
`;

export const pager = css`
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: ${token["space"]["section-gap"]};
    margin-top: calc(${token["space"]["group-gap"]} * 2);
    border-top: 1px solid ${token["color"]["fill"]["default"]};
    padding-top: ${token["space"]["section-gap"]};
    & a {
        white-space: normal;
    }
`;

export const code = css`
    min-width: 0;
    max-width: 100%;
    margin: ${token.space["section-gap"]} 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    overflow: hidden;
    background: var(--crab-docs-code-background);
    & figcaption {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: ${token.space["component-gap"]} ${token.space["section-gap"]};
        border-bottom: 1px solid ${token.color.border.subtle};
        font-size: ${token.font.size.caption};
        color: ${token.color.text.secondary};
    }
    & pre {
        margin: 0;
        padding: ${token.space["section-gap"]};
        max-width: 100%;
        overflow-x: auto;
        tab-size: 4;
        white-space: pre;
        font-size: ${token.font.size.body};
        line-height: 1.75;
        font-weight: ${token.font.weight.body};
    }
    & code {
        display: block;
        font-family: ${globalToken.font.family.mono};
    }
    & p {
        padding-inline: ${token["space"]["section-gap"]};
    }
    & figcaption {
        background: ${token.color.surface.content};
        font-family: ${globalToken.font.family.mono};
    }
    & pre {
        scrollbar-width: thin;
        tab-size: 2;
        line-height: 1.65;
    }
    @media (max-width: 679px) {
        & pre {
            font-size: .8125rem;
            padding: ${globalToken.space[3]};
        }
    }
    & {
        --code-highlight-light-control-color: color-mix(in oklch, ${token.color.code.light.control} 66%, ${token.color.text.primary});
        --code-highlight-light-attribute-color: color-mix(in oklch, ${token.color.code.light.attribute} 62%, ${token.color.text.primary});
        --code-highlight-light-keyword-color: color-mix(in oklch, ${token.color.code.light.keyword} 65%, ${token.color.text.primary});
        --code-highlight-light-type-color: color-mix(in oklch, ${token.color.code.light.type} 78%, ${token.color.text.primary});
        --code-highlight-light-string-color: color-mix(in oklch, ${token.color.code.light.string} 68%, ${token.color.text.primary});
        --code-highlight-light-surface-color: ${token.color.surface.low};
        --code-highlight-dark-surface-color: ${token.color.surface.low};
    }
`;

export const codeLine = css`
    display: block;
    min-height: 1.75em;
`;

export const apiGroup = css`
    margin-block-start: ${token.space["group-gap"]};
`;

export const properties = css`
    & > div:target {
        background: ${token.color.background.selected};
    }
    &:not(:empty) {
        margin: ${token.space["section-gap"]} 0;
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        overflow: hidden;
    }
    & > div:first-child {
        border-top: 0;
    }
    & > div:hover {
        background: ${token.color.surface.low};
    }
    & dt code {
        min-width: 0;
        color: ${token.color.text.link};
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(8rem, 1fr) minmax(0, 3fr);
        gap: ${token["space"]["section-gap"]};
        border-top: 1px solid ${token["color"]["fill"]["default"]};
        padding: ${token.space["section-gap"]};
    }
    & dt {
        display: flex;
        align-items: start;
        flex-wrap: wrap;
        gap: ${token["space"]["component-gap"]};
        font-weight: ${token["font"]["weight"]["strong"]};
        overflow-wrap: anywhere;
    }
    & dt span {
        font-size: ${token["font"]["size"]["caption"]};
        border: 1px solid ${token["color"]["fill"]["default"]};
        border-radius: ${token["radius"]["sm"]};
        padding-inline: ${token["space"]["inline-gap"]};
    }
    & dt {
        font-weight: ${token.typography.title.large.emphasized['font-weight']};
    }
    & dt span {
        font-weight: ${token.font.weight.body};
        color: ${token.color.text.secondary};
    }
    & [data-kind="deprecated"] {
        color: ${token.color.feedback.warning.text};
        background: ${token.color.feedback.warning.background};
    }
    & code {
        font-family: ${globalToken.font.family.mono};
        font-size: ${token.font.size.body};
    }
    & dd > code {
        color: ${token.color.text.secondary};
    }
    & dd {
        margin: 0;
        min-width: 0;
        overflow-wrap: anywhere;
    }
    & dd > code {
        display: block;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        padding-bottom: ${token["space"]["inline-gap"]};
    }
    & dd p {
        margin: ${token["space"]["component-gap"]} 0;
    }
    &:not(:empty) {
        margin-block: ${globalToken.space[2]} ${globalToken.space[5]};
    }
    & > div {
        grid-template-columns: minmax(10rem, 27%) minmax(0,1fr);
        padding: ${globalToken.space[3]} ${globalToken.space[4]};
        gap: ${globalToken.space[3]};
        border-color: ${token.color.border.subtle};
    }
    & dd {
        display: grid;
        gap: ${globalToken.space[1]};
        grid-template-columns: minmax(0,1fr);
    }
    & dd p {
        margin: 0;
    }
    & dd > code {
        font-size: .8125rem;
        line-height: 1.6;
        padding: 0;
    }
    & dd .crab-docs-muted code {
        font-size: inherit;
        color: ${token.color.brand.primary};
        font-weight: ${token.font.weight.label};
    }
    & dt [data-kind="required"] {
        color: ${token.color.brand.primary};
        border-color: currentColor;
    }
    @media (max-width: 679px) {
        & > div {
            grid-template-columns: minmax(0,1fr);
            gap: ${globalToken.space[1]};
            padding: ${globalToken.space[3]};
        }
    }
`;

export const apiFilter = css`
    width: 100%;
    max-width: calc(${globalToken.space[24]} * 4);
`;

export const apiHeading = css`
    & > strong {
        font-size: ${token.font.size.subhead};
        font-weight: ${token.typography.title.large.emphasized['font-weight']};
    }
    & > span {
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
        font-variant-numeric: tabular-nums;
    }
    & {
        display: flex;
        flex-wrap: wrap;
        gap: ${token["space"]["section-gap"]};
        justify-content: space-between;
        margin-bottom: ${token["space"]["section-gap"]};
    }
    & strong {
        font-family: ${globalToken.font.family.mono};
    }
`;
