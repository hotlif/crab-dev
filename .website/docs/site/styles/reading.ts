import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";
import { docs } from "./metrics.js";

export const designLabel = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${globalToken.space[2]};
    & .crab-docs-site-icon {
        width: 1rem;
        height: 1rem;
    }
`;

export const packageName = css`
    display: inline-flex;
    align-items: center;
    gap: ${globalToken.space[1]};
    min-width: 0;
    & code {
        font: inherit;
        font-family: ${globalToken.font.family.mono};
        overflow-wrap: anywhere;
        white-space: normal;
        user-select: all;
    }
    & > button {
        flex: none;
        width: ${globalToken.space[8]};
        padding: 0;
    }
`;

export const packageInfo = css`
    position: relative;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    min-width: 0;
    gap: ${globalToken.space[2]};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    & button {
        height: ${globalToken.space[7]};
        min-height: ${globalToken.space[7]};
    }
    & > button {
        flex: none;
        width: max-content;
        padding-inline: ${globalToken.space[2]};
        font-size: inherit;
        white-space: nowrap;
    }
    @media (pointer: coarse) {
        & button { min-height: ${token.size["touch-target"]}; }
        & span > button { min-width: ${token.size["touch-target"]}; }
    }
    & [role="status"]:not(:empty) {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-end: 0;
        padding: ${globalToken.space[2]} ${globalToken.space[3]};
        background: ${token.color.surface.content};
        border-radius: ${token.shape.control};
        border: 1px solid ${token.color.border.subtle};
    }
`;

export const viewFrame = css`
    --docs-view-height: ${globalToken.space[16]};
    scroll-margin-top: var(--docs-sticky-header, ${docs.header});
    &:has([data-component-demo-id]:is(:focus, :target)) {
        overflow-anchor: none;
    }
`;

export const page = css`
    & .crab-docs-view-tab[id] {
        scroll-margin-top: 0;
    }
    &[data-reading="true"] .crab-docs-component-views {
        margin-inline: ${globalToken.space[6]};
    }
    @media (max-width: 1279px) {
        &[data-component="true"] .crab-docs-page-main {
            max-width: ${docs.article};
            margin-inline: auto;
        }
    }
    .crab-docs-layout &[data-reading="true"] {
        display: block;
        padding: ${globalToken.space[2]};
    }
    &[data-component="true"] .crab-docs-code pre {
        max-height: min(60vh, 28rem);
        overflow: auto;
    }
    &[data-component="false"] .crab-docs-reading-body:not([data-wide="true"]) .crab-docs-page-outline {
        margin-bottom: 0;
        background: ${token.color.surface.low};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.control};
    }
    &[data-component="false"] .crab-docs-outline-toggle {
        flex-direction: row-reverse;
        justify-content: space-between;
        padding-inline: ${globalToken.space[3]};
        color: ${token.color.text.primary};
    }
    &[data-component="false"] .crab-docs-reading-body:not([data-wide="true"]) .crab-docs-page-sections {
        border-top: 1px solid ${token.color.border.subtle};
        padding-block: ${globalToken.space[1]};
    }
    &[data-reading="true"] .crab-docs-reading-body > .crab-docs-prose {
        container: docs-article / inline-size;
        min-width: 0;
        max-width: ${docs.article};
        margin-inline: auto;
        padding-bottom: ${globalToken.space[8]};
        font-size: ${token.typography.body.large["font-size"]};
        line-height: ${token.typography.body.large["line-height"]};
    }
    &[data-reading="true"] .crab-docs-prose > :is(p,ul,ol,blockquote) {
        max-width: ${docs.measure};
        line-height: 1.82;
        margin-block: ${globalToken.space[4]};
    }
    &[data-reading="true"] .crab-docs-prose > :is(ul,ol) {
        padding-inline-start: ${globalToken.space[6]};
    }
    &[data-reading="true"] .crab-docs-prose :is(h2,h3,[data-docs-example-anchor],[data-component-demo-id],.crab-docs-api,.crab-docs-properties > div)[id] {
        scroll-margin-top: calc(var(--docs-sticky-header, ${docs.header}) + var(--docs-view-height, 0px) + var(--docs-outline-height, 0px) + ${globalToken.space[4]});
    }
    &[data-reading="true"] .crab-docs-prose > h2 {
        font-size: ${token.typography.headline.small["font-size"]};
        line-height: ${token.typography.headline.small["line-height"]};
        font-weight: ${token.font.weight.strong};
        letter-spacing: -.018em;
        margin: ${globalToken.space[10]} 0 ${globalToken.space[4]};
    }
    &[data-reading="true"] .crab-docs-prose > h2:first-child {
        margin-top: 0;
    }
    &[data-reading="true"] .crab-docs-prose > h1:first-child + h2, &[data-reading="true"] .crab-docs-prose > h1:first-child + [hidden] + h2 {
        margin-top: 0;
    }
    &[data-reading="true"] .crab-docs-prose > h3 {
        margin: ${globalToken.space[8]} 0 ${globalToken.space[3]};
    }
    &[data-reading="true"] .crab-docs-prose > :is(.crab-docs-code,.table-scroll) {
        margin-block: ${globalToken.space[6]};
    }
    &[data-reading="true"] .crab-docs-prose > .table-scroll {
        border: ${globalToken.space.px} solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
    }
    &[data-reading="true"] .crab-docs-prose > .table-scroll > table {
        font-size: ${token.typography.body.medium["font-size"]};
        line-height: ${token.typography.body.large["line-height"]};
    }
    &[data-reading="true"]:has(.crab-docs-reading-body[data-wide="true"]) .crab-docs-page-hero {
        max-width: calc(${docs.max} - ${docs.drawer} - ${globalToken.space[4]});
    }
    &[data-reading="true"] .crab-docs-reading-body[data-wide="true"] > .crab-docs-prose {
        width: 100%;
        grid-column: 1;
    }
    &[data-component="true"] .crab-docs-reading-body:not([data-wide="true"]) {
        --docs-outline-height: ${globalToken.space[12]};
    }
    &[data-component="true"] .crab-docs-reading-body:not([data-wide="true"]) .crab-docs-page-outline {
        position: sticky;
        top: calc(var(--docs-sticky-header, ${docs.header}) + var(--docs-view-height, 0px));
        z-index: 9;
        height: var(--docs-outline-height);
        background: var(--docs-paper, ${token.color.surface.canvas});
        display: flex;
        align-items: center;
    }
    &[data-component="true"] .crab-docs-reading-body:not([data-wide="true"]) .crab-docs-section-collapse {
        position: absolute;
        inset: 100% 0 auto;
        background: var(--docs-paper, ${token.color.surface.canvas});
        border-radius: 0 0 ${token.shape.card} ${token.shape.card};
        box-shadow: 0 12px 24px color-mix(in srgb, ${token.color.text.primary} 12%, transparent);
    }
    @media (max-width: 599px) {
        &[data-reading="true"] .crab-docs-component-views {
            margin-inline: ${globalToken.space[3]};
        }
        &[data-reading="true"] .crab-docs-prose > .table-scroll > table :is(th,td) {
            min-width: calc(${globalToken.space[20]} * 2);
        }
    }
`;

export const componentViews = css`
    & > :has(> [role="tablist"]) {
        position: sticky;
        top: var(--docs-sticky-header, ${docs.header});
        z-index: 10;
        height: var(--docs-view-height);
        align-items: center;
        justify-content: space-between;
        background: var(--docs-paper, ${token.color.surface.canvas});
        border-bottom: 1px solid ${token.color.border.subtle};
    }
    & > * > [role="tablist"] {
        flex: 0 1 auto;
        padding: ${globalToken.space[1]};
        border-radius: ${globalToken.space[3]};
        background: ${token.color.surface.low};
    }
    & .crab-docs-view-tab {
        height: 2.25rem;
        padding-inline: ${globalToken.space[4]};
        border-radius: ${globalToken.space[2]};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.label};
    }
    & .crab-docs-view-tab[aria-selected="true"] {
        background: ${token.color.brand.primary};
        color: ${token.color.text["on-brand"]};
        box-shadow: 0 1px 3px color-mix(in srgb, ${token.color.brand.primary} 22%, transparent);
    }
    & .crab-design-workspace [id] {
        scroll-margin-top: calc(var(--docs-sticky-header, ${docs.header}) + var(--docs-view-height) + ${globalToken.space[4]});
    }
    @container (max-width: 64rem) {
        & .crab-docs-view-tab { padding-inline: ${globalToken.space[3]}; }
    }
    @media (max-width: 479px) {
        & .crab-docs-view-tab {
            padding-inline: ${globalToken.space[3]};
            gap: 0;
        }
    }
    @media (forced-colors: active) {
        & .crab-docs-view-tab[aria-selected="true"] {
            outline: 2px solid Highlight;
            outline-offset: -2px;
        }
    }
    & .crab-docs-reading-body {
        padding-inline: 0;
        margin-top: ${globalToken.space[2]};
    }
    & .crab-design-body {
        padding-inline: 0;
    }
    & .crab-design-workspace {
        min-width: 0;
        margin-inline: 0;
    }
    & :is(.crab-design-workspace,.crab-docs-reading-body,.crab-docs-prose) {
        font-weight: ${token.font.weight.body};
    }
    @media (max-width: 599px) {
        & > * > [role="tablist"] {
            max-height: ${globalToken.space[12]};
        }
    }
`;

export const viewTab = css`
    & .crab-docs-site-icon {
        width: 1.125rem;
        height: 1.125rem;
    }
    @media (max-width: 479px) {
        & > [aria-hidden="true"] {
            display: none;
        }
    }
`;

export const prototypeIntro = css`
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: ${token.space["stack-gap"]};
    color: ${token.color.text.secondary};
`;

export const pageMain = css`
    min-width: 0;
`;

export const componentArtwork = css`
    min-width: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.background.surface};
    @media (forced-colors: active) {
        & {
            border: ${globalToken.space.px} solid CanvasText;
        }
    }
    & {
        background-image: radial-gradient(color-mix(in srgb, ${token.color.border.subtle} 60%, transparent) 0.7px, transparent 0.8px);
        background-size: 1rem 1rem;
        background-position: center;
    }
`;

export const previewToolbar = css`
    display: flex;
    justify-content: space-between;
    padding: 0 ${globalToken.space[3]} ${globalToken.space[2]};
    & > :last-child {
        margin-inline-start: auto;
    }
`;

export const liveArtworkStage = css`
    display: grid;
    /* Keep fixed-size canvases scrollable inside the preview on narrow screens. */
    [data-component-hero="rc-flow-diagram"] & {
        overflow-x: auto;
    }
    grid-template-columns: minmax(0,1fr);
    align-items: center;
    min-height: calc(${globalToken.space[16]} * 2);
    padding-block: ${globalToken.space[5]} ${globalToken.space[2]};
    width: var(--crab-docs-preview-width, 100%);
    max-width: 100%;
    margin-inline: auto;
    &[hidden] {
        display: none;
    }
`;

export const prose = css`
    & .crab-docs-related > p {
        display: flex;
        flex-wrap: wrap;
        gap: ${token.space["group-gap"]};
        margin: 0;
    }
    & .crab-docs-related a {
        display: inline-flex;
        align-items: center;
        min-height: ${token.size.control};
        color: ${token.color.text.link};
        text-decoration: underline;
        text-underline-offset: .25em;
    }
    .crab-docs-layout[data-catalog="true"] & {
        width: 100%;
        padding: ${globalToken.space[6]} 0 ${globalToken.space[10]};
    }
`;

// The audit stage is a single label. Let the existing table scroller handle narrow viewports.
export const stabilityReport = css`
    & > .table-scroll > table tbody td:nth-child(2) {
        white-space: nowrap;
    }
`;

export const readingBody = css`
    max-width: ${docs.article};
    padding-inline: ${globalToken.space[6]};
    margin: ${globalToken.space[5]} auto 0;
    &:not([data-wide="true"]) .crab-docs-component-artwork {
        margin-block-end: ${globalToken.space[6]};
    }
    &[data-wide="true"] {
        max-width: calc(${docs.max} - ${docs.drawer} - ${globalToken.space[4]});
    }
    &[data-wide="true"] {
        display: grid;
        grid-template-columns: minmax(0,1fr) ${docs.outline};
        align-items: start;
        gap: ${globalToken.space[6]};
    }
    &[data-wide="true"] > .crab-docs-component-artwork {
        grid-column: 1;
    }
    &[data-wide="true"]:has(> .crab-docs-component-artwork) .crab-docs-page-outline {
        grid-row: 1 / span 2;
    }
    &[data-wide="true"] .crab-docs-page-outline {
        grid-column: 2;
        grid-row: 1;
        position: sticky;
        top: calc(var(--docs-sticky-header, ${docs.header}) + var(--docs-view-height, 0px) + ${globalToken.space[4]});
        margin: 0;
        padding: 0;
    }
    &[data-wide="true"] .crab-docs-page-sections {
        max-height: calc(100dvh - var(--docs-sticky-header, ${docs.header}) - var(--docs-view-height, 0px) - ${globalToken.space[16]});
    }
    &[data-wide="true"] .crab-docs-outline-entry a {
        min-height: 2rem;
    }
    &[data-wide="true"] .crab-docs-outline-entry[data-example="true"] a {
        min-height: 1.75rem;
        font-size: .8125rem;
    }
    &:not([data-wide="true"]) .crab-docs-page-sections {
        max-height: min(55dvh, 100dvh - var(--docs-sticky-header, ${docs.header}) - var(--docs-view-height, 0px) - ${globalToken.space[16]});
    }
    @media (max-width: 599px) {
        & {
            padding-inline: ${globalToken.space[3]};
        }
    }
    @media (pointer: coarse) {
        & .crab-docs-page-sections .crab-docs-outline-entry[data-example] a {
            min-height: ${token.size["touch-target"]};
        }
    }
`;

export const pageOutline = css`
    min-width: 0;
    margin: 0 auto ${globalToken.space[4]};
    & .crab-docs-outline-toggle {
        width: 100%;
        justify-content: start;
        min-height: ${token.size.control};
    }
`;

export const currentSection = css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 45vw;
    margin-inline-start: .6em;
    color: ${token.color.text.secondary};
`;

export const outlineToggle = css`
    & svg {
        width: ${globalToken.space[6]};
        height: ${globalToken.space[6]};
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        transition: transform ${token.motion.spatial.fast};
    }
    &[aria-expanded="true"] svg {
        transform: rotate(180deg);
    }
`;

export const outlineLabel = css`
    margin: 0 0 ${globalToken.space[3]};
    padding-inline: ${globalToken.space[3]};
    font-size: ${token.typography.label.large["font-size"]};
    line-height: ${token.typography.label.large["line-height"]};
    font-weight: ${token.font.weight.label};
    color: ${token.color.text.secondary};
`;

export const pageSections = css`
    display: grid;
    grid-template-columns: minmax(0,1fr);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: ${token.color.border.subtle} transparent;
    & .crab-docs-demo-group {
        display: flex;
        width: 100%;
        justify-content: space-between;
        min-height: 2rem;
        height: auto;
        padding: ${globalToken.space[2]} ${globalToken.space[3]} ${globalToken.space[1]};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
        font-weight: ${token.font.weight.label};
    }
    & a {
        display: flex;
        justify-content: start;
        width: 100%;
        height: auto;
        min-height: ${token.size.control};
        padding: ${globalToken.space[1]} ${globalToken.space[3]};
        border-radius: ${token.shape.control};
        white-space: normal;
        text-align: start;
        color: ${token.color.text.primary};
        font-size: ${token.font.size.body};
        line-height: 1.45;
        font-weight: ${token.font.weight.label};
    }
    & a > span {
        min-width: 0;
        white-space: normal;
        overflow-wrap: anywhere;
    }
    & a:hover {
        color: ${token.color.brand.primary};
    }
    & a[aria-current="location"] {
        text-decoration: none;
        color: ${token.color.selection.foreground};
        background: ${token.color.background.selected};
        font-weight: ${token.font.weight.strong};
    }
    & a:focus-visible {
        outline-offset: -${globalToken.space[1]};
    }
    @media (forced-colors: active) {
        & a[aria-current] {
            outline: ${globalToken.space["0-5"]} solid Highlight;
            outline-offset: -${globalToken.space[1]};
        }
    }
    & .crab-docs-demo-group .crab-docs-section-chevron {
        width: 1rem;
        height: 1rem;
    }
    & .crab-docs-outline-entry a[hidden] {
        display: none;
    }
    @media (max-width: 599px) {
        & .crab-docs-demo-group {
            min-height: ${token.size["touch-target"]};
        }
    }
`;

export const outlineEntry = css`
    &[data-example="true"] a {
        padding-inline-start: ${globalToken.space[6]};
        font-weight: ${token.font.weight.body};
        color: ${token.color.text.secondary};
    }
`;

export const exampleIndex = css`
    display: flex;
    align-items: center;
    gap: 4px 8px;
    flex-wrap: wrap;
    & a {
        display: inline-flex;
        align-items: center;
        min-height: 2rem;
        padding-inline: .75rem;
        border-radius: ${token.shape.control};
        background: ${token.color.surface.low};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.body};
        text-decoration: none;
    }
    & a:hover, & a:focus-visible {
        color: ${token.color.selection.foreground};
        background: ${token.color.background.selected};
    }
    @media (pointer: coarse) {
        & a {
            min-height: ${token.size["touch-target"]};
        }
    }
    @media (forced-colors: active) {
        & a {
            border: 1px solid LinkText;
        }
    }
`;

export const pager = css`
    .crab-docs-layout & {
        border: 0;
        display: grid;
        grid-template-columns: repeat(2,minmax(0,1fr));
        margin: 0;
        padding: 0;
        gap: ${globalToken.space[2]};
    }
    .crab-docs-layout & a {
        height: auto;
        min-height: ${globalToken.space[20]};
        padding: ${token.space["section-gap"]} ${globalToken.space[6]};
        border: ${globalToken.space.px} solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        background: ${token.color.surface.content};
        justify-content: start;
        text-align: left;
    }
    & a > span {
        display: grid;
        gap: ${token.space["component-gap"]};
        min-width: 0;
    }
    & strong {
        font-size: ${token.typography.title.large["font-size"]};
        font-weight: ${token.typography.title.large["font-weight"]};
        overflow-wrap: anywhere;
    }
    @media (max-width: 599px) {
        .crab-docs-layout & {
            grid-template-columns: minmax(0,1fr);
        }
        .crab-docs-layout & a {
            padding: ${globalToken.space[6]};
        }
    }
    @media (forced-colors: active) {
        & a {
            border: ${globalToken.space.px} solid CanvasText;
        }
    }
`;

export const pagerLabel = css`
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
`;

export const footer = css`
    position: relative;
    display: grid;
    grid-template-columns: minmax(0,2fr) minmax(0,1fr);
    gap: ${globalToken.space[8]};
    padding: ${globalToken.space[8]} ${globalToken.space[6]};
    margin-top: ${globalToken.space[8]};
    border-top: ${globalToken.space.px} solid ${token.color.border.subtle};
    & strong {
        font-size: ${token.typography.headline.small["font-size"]};
        font-weight: ${token.font.weight.body};
    }
    & p {
        max-width: 52ch;
        font-size: ${token.font.size.body};
        line-height: ${token.typography.body.large["line-height"]};
    }
    & nav {
        display: grid;
        align-content: start;
        justify-items: start;
    }
    & .crab-docs-back-top {
        position: absolute;
        right: ${globalToken.space[6]};
        top: ${globalToken.space[4]};
        width: ${token.size.control};
        height: ${token.size.control};
        padding: 0;
    }
    @media (max-width: 599px) {
        & {
            grid-template-columns: minmax(0,1fr);
            padding: ${globalToken.space[10]} ${globalToken.space[4]};
            gap: ${globalToken.space[6]};
        }
    }
`;

export const pageHeading = css`
    & .crab-docs-motion-note {
        margin-block: ${token.space["component-gap"]} 0;
        font-size: ${token.typography.body.small["font-size"]};
        line-height: ${token.typography.body.small["line-height"]};
        color: ${token.color.text.secondary};
    }
    @media (max-width: 599px) {
        & .crab-docs-design-label {
            gap: ${globalToken.space[1]};
        }
    }
    @media (forced-colors: active) {
        & {
            border: ${globalToken.space.px} solid CanvasText;
        }
    }
`;

export const version = css`
    &[aria-haspopup] {
        &:hover, &:focus-visible { color: ${token.color.brand.primary}; background: ${token.color.surface.container}; }
        white-space: nowrap;
        padding: ${globalToken.space[1]} ${globalToken.space[2]};
        font-variant-numeric: tabular-nums;
        color: ${token.color.text.secondary};
        background: ${token.color.surface.low};
        border-radius: ${token.shape.control};
        font-size: ${token.font.size.caption};
    }
`;

export const componentSize = css`
    display: inline-flex;
    align-items: center;
    min-height: ${globalToken.space[7]};
    white-space: nowrap;
    padding: ${globalToken.space[1]} ${globalToken.space[2]};
    font-variant-numeric: tabular-nums;
    color: ${token.color.text.secondary};
    background: ${token.color.surface.low};
    border-radius: ${token.shape.control};
    font-size: ${token.font.size.caption};
`;

export const demoGroup = css`
    &[aria-expanded="true"] .crab-docs-section-chevron {
        transform: rotate(90deg);
    }
`;

export const configurator = css`
    padding: ${globalToken.space[3]};
`;

export const options = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: ${globalToken.space[2]};
`;

export const optionPreview = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: ${globalToken.space[2]};
    & {
        padding-block: ${globalToken.space[6]};
    }
`;

export const exampleSource = css`
    min-width: 0;
    & .crab-docs-code {
        margin-block: ${globalToken.space[1]} ${globalToken.space[3]};
    }
`;

export const sourceActions = css`
    display: flex;
    align-items: center;
    gap: ${globalToken.space[1]};
    flex-wrap: wrap;
    padding: ${globalToken.space[1]} 0;
    & > :first-child {
        margin-inline-end: auto;
    }
    & .crab-docs-site-icon {
        width: 1rem;
        height: 1rem;
    }
    @media (max-width: 599px) {
        & :is(a,button) {
            padding-inline: ${globalToken.space[1]};
            min-height: ${token.size["touch-target"]};
            font-size: .8125rem;
        }
    }
`;

export const stabilityDialog = css`
    &[data-theme] { width: 42rem; }
    @media (min-width: 44rem) {
        &[data-theme] > div:last-child { padding: ${globalToken.space[7]}; }
    }
`;

export const packageMeta = css`
    font-size: ${token.font.size.caption};
    overflow-wrap: anywhere;
`;

export const checkHeading = css`
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: ${globalToken.space[2]};
    & span { font-size: ${token.font.size.caption}; }
`;

export const detail = css`
    display: grid;
    gap: ${globalToken.space[5]};
    text-align: start;
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
    line-height: 1.6;
    & strong, & dd { color: ${token.color.text.primary}; }
    & ul, & ol, & dl, & dd { margin: 0; padding: 0; list-style: none; }
    & ol, & nav, & li { display: flex; align-items: center; }
    & ol { font-size: ${token.font.size.caption}; }
    & ol li { white-space: nowrap; }
    & ol li:not(:last-child) { flex: 1 0 auto; }
    & ol li:not(:last-child)::after {
        content: "";
        flex: 1;
        margin-inline: ${globalToken.space[2]};
        border-top: 1px solid ${token.color.border.subtle};
    }
    & [aria-current="step"] {
        color: ${token.color.brand.primary};
        font-weight: 600;
    }
    & [aria-current="step"]::before {
        content: "";
        width: ${globalToken.space[2]};
        height: ${globalToken.space[2]};
        margin-inline-end: ${globalToken.space[1]};
        background: currentColor;
        border-radius: 50%;
    }
    & dl, & ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: ${globalToken.space[3]} ${globalToken.space[5]}; }
    & dl {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        background: ${token.color.surface.low};
        border-radius: ${token.shape.control};
        padding: ${globalToken.space[4]} ${globalToken.space[5]};
    }
    & dt { font-size: ${token.font.size.caption}; }
    & dd { margin-top: ${globalToken.space[1]}; font-weight: 600; font-size: 1.125rem; font-variant-numeric: tabular-nums; }
    & ul { margin-top: ${globalToken.space[4]}; }
    & ul li { gap: ${globalToken.space[2]}; color: ${token.color.text.primary}; }
    & [role="img"] { display: flex; flex: none; color: ${token.color.text.secondary}; }
    & [data-met="true"] { color: ${token.color.feedback.success.text}; }
    & nav { flex-wrap: wrap; border-top: 1px solid ${token.color.border.subtle}; padding-top: ${globalToken.space[4]}; gap: ${globalToken.space[2]} ${globalToken.space[5]}; }
    & a { color: ${token.color.brand.primary}; text-decoration: none; }
    & a:hover, & a:focus-visible { text-decoration: underline; text-underline-offset: 0.2em; }
    @media (max-width: 40rem) {
        gap: ${globalToken.space[4]};
        & dl { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        & ul { grid-template-columns: 1fr; }
        & ol li:not(:last-child)::after { margin-inline: ${globalToken.space[1]}; }
    }
    @media (max-width: 23.5rem) {
        & ol { flex-wrap: wrap; gap: ${globalToken.space[2]}; }
        & ol li:not(:last-child) { flex: none; }
        & ol li:not(:last-child)::after { display: none; }
    }
`;

export const quality = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${globalToken.space[5]};
    justify-items: start;
    & > div:last-child { width: 100%; min-width: 0; }
`;

export const performanceRows = css`
    display: grid;
    gap: ${globalToken.space[3]};
    & > div {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto auto;
        gap: ${globalToken.space[3]};
        align-items: center;
        font-variant-numeric: tabular-nums;
    }
    & small { display: block; font-size: ${token.font.size.caption}; }
    & [data-met="true"] { color: ${token.color.feedback.success.text}; }
    & [data-met="false"] { color: ${token.color.feedback.error.text}; }
`;
