import { css, defineTokens } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";
import globalToken from "@crab-dev/rc-token-global";

// Documentation-only layout candidates; future L3 catalog presentation tokens.
const catalogToken = defineTokens({
    artworkWidth: "240px",
    artworkHeight: "112px",
});

export const catalogIntro = css`
    margin-bottom: ${globalToken.space[6]};
    & ~ .crab-catalog-section[hidden] {
        display: none;
    }
    & ~ .crab-catalog-section .crab-catalog-grid .crab-catalog-item[hidden] {
        display: none;
    }
    & ~ .crab-catalog-section {
        margin-bottom: ${globalToken.space[12]};
        scroll-margin-top: ${globalToken.space[24]};
    }
    & ~ .crab-catalog-section .crab-catalog-section-heading {
        display: flex;
        align-items: center;
        gap: ${token.space["stack-gap"]};
        margin-bottom: ${token.space["section-gap"]};
    }
    & ~ .crab-catalog-section .crab-catalog-section-heading h2 {
        margin: 0;
        font-size: ${token.typography.headline.small["font-size"]};
        font-weight: ${token.font.weight.strong};
        line-height: ${token.typography.headline.small["line-height"]};
        letter-spacing: 0;
    }
    & ~ .crab-catalog-section .crab-catalog-section-heading h2 > a {
        display: none;
    }
    & ~ .crab-catalog-section .crab-catalog-count {
        padding: ${globalToken.space[1]} ${globalToken.space[2]};
        border-radius: ${token.radius.sm};
        background: ${token.color.surface.low};
        font-size: ${token.font.size.caption};
        color: ${token.color.text.secondary};
        font-variant-numeric: tabular-nums;
    }
    & ~ .crab-catalog-section .crab-catalog-grid {
        display: grid;
        grid-template-columns: repeat(3,minmax(0,1fr));
        gap: ${globalToken.space[4]};
    }
    & ~ .crab-catalog-section .crab-catalog-grid .crab-catalog-item {
        display: flex;
        align-items: start;
        height: 100%;
        min-width: 0;
        width: 100%;
        padding: ${token.space["stack-gap"]} ${token.space["stack-gap"]} ${token.space["section-gap"]};
        border: ${globalToken.space.px} solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        text-align: left;
        white-space: normal;
        color: ${token.color.text.primary};
        background: var(--docs-paper, ${token.color.surface.content});
        box-shadow: none;
        transition: background ${token.motion.interaction}, border-color ${token.motion.interaction};
    }
    & ~ .crab-catalog-section .crab-catalog-grid .crab-catalog-item:hover {
        border-color: color-mix(in oklab, ${token.color.brand.primary} 54%, ${token.color.border.subtle});
        box-shadow: ${token.shadow.card};
    }
    & ~ .crab-catalog-section .crab-catalog-grid .crab-catalog-item:focus-visible {
        outline: 2px solid ${token.color.focus.ring};
        outline-offset: 3px;
    }
    @media (max-width: 1199px) {
        & ~ .crab-catalog-section .crab-catalog-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }
    }
    @media (max-width: 767px) {
        & ~ .crab-catalog-section .crab-catalog-grid {
            grid-template-columns: minmax(0,1fr);
        }
        &, & ~ .crab-catalog-section {
            margin-bottom: ${globalToken.space[5]};
        }
    }
    @media (prefers-reduced-motion: reduce) {
        & ~ .crab-catalog-section .crab-catalog-grid .crab-catalog-item {
            transition: none;
        }
    }
    @media (forced-colors: active) {
        & ~ .crab-catalog-section .crab-catalog-grid .crab-catalog-item {
            border-color: CanvasText;
        }
    }
`;

export const catalogActions = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${globalToken.space[2]};
    margin-bottom: ${globalToken.space[4]};
    & a {
        min-height: ${globalToken.space[10]};
        font-size: ${token.font.size.body};
    }
    @media (max-width: 767px) {
        & {
            gap: ${globalToken.space[1]};
        }
        & a {
            min-height: ${token.size[48]};
        }
    }
`;

export const catalogFilter = css`
    flex: 1 1 18rem;
    min-width: 0;
    max-width: 32rem;
    @media (max-width: 767px) {
        & {
            flex-basis: 100%;
            max-width: none;
        }
    }
`;

export const catalogResult = css`
    margin-inline-end: auto;
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
    @media (max-width: 767px) {
        &:empty {
            display: none;
        }
        &:not(:empty) {
            flex-basis: 55%;
        }
    }
`;

export const catalogCategories = css`
    &:empty {
        display: none;
    }
    & {
        display: grid;
        grid-template-columns: repeat(auto-fill,minmax(min(100%,10.5rem),1fr));
        gap: ${globalToken.space[2]};
    }
    & a {
        width: 100%;
        height: auto;
        min-height: ${token.size.control};
        padding: ${token.space["component-gap"]} ${token.space["stack-gap"]};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.body};
        border-radius: ${token.shape.control};
        background: var(--docs-paper, ${token.color.surface.content});
        border: 1px solid ${token.color.border.subtle};
    }
    & a > span {
        display: flex;
        width: 100%;
        gap: ${token.space["stack-gap"]};
        align-items: center;
        justify-content: space-between;
    }
    & a:hover {
        background: ${token.color.background["hover-subtle"]};
        color: ${token.color.text.primary};
    }
    @media (max-width: 767px) {
        & a {
            min-height: ${token.size[48]};
        }
        & {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: ${token.space["inline-gap"]};
        }
        & a {
            padding-inline: ${token.space["component-gap"]};
        }
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const catalogArrow = css`
    width: ${globalToken.space[5]};
    height: ${globalToken.space[5]};
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
    stroke-linecap: round;
    stroke-linejoin: round;
`;

export const catalogCategoryCount = css`
    font-size: ${token.font.size.caption};
    font-variant-numeric: tabular-nums;
    color: ${token.color.text.secondary};
`;

export const catalogItem = css`
    & > span {
        display: block;
        width: 100%;
        min-width: 0;
    }
    &:hover .crab-catalog-item-heading {
        color: ${token.color.text.link};
    }
`;

export const catalogItemHeading = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token.space["component-gap"]};
    margin: ${token.space["section-gap"]} ${token.space["stack-gap"]} ${token.space["component-gap"]};
    & strong {
        min-width: 0;
        overflow-wrap: anywhere;
        font-size: ${token.typography.title.medium["font-size"]};
        font-weight: ${token.font.weight.strong};
        line-height: ${token.typography.title.medium["line-height"]};
    }
    & svg {
        color: ${token.color.text.secondary};
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const catalogItemTitle = css`
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: ${token.space["inline-gap"]} ${token.space["component-gap"]};
    min-width: 0;
`;

export const catalogItemLabel = css`
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
    font-weight: ${token.font.weight.body};
    line-height: 1.5;
`;

export const catalogArtwork = css`
    position: relative;
    display: grid;
    place-items: center;
    padding-block: ${globalToken.space[3]};
    border-radius: ${token.shape.control};
    background-color: ${token.color.surface.low};
    background-image: radial-gradient(color-mix(in srgb, ${token.color.brand.primary} 15%, transparent) 1px, transparent 1px);
    background-size: 16px 16px;
`;

export const catalogPurpose = css`
    position: absolute;
    top: ${globalToken.space[2]};
    inset-inline-start: ${globalToken.space[2]};
    background: ${token.color.surface.low};
    padding-inline: ${globalToken.space[1]};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    font-weight: ${token.font.weight.body};
`;

export const catalogPreview = css`
    display: block;
    width: 100%;
    max-width: ${catalogToken.artworkWidth};
    height: ${catalogToken.artworkHeight};
    overflow: visible;
    & .cc-surface {
        fill: ${token.color.background.surface};
        stroke: ${token.color.border.default};
        stroke-width: 1;
    }
    & .cc-brand {
        fill: ${token.color.brand.primary};
        stroke: ${token.color.brand.primary};
    }
    & .cc-button-shape rect {
        rx: ${token.shape.button};
    }
    & .cc-on-brand {
        fill: ${token.color.text["on-brand"]};
        stroke: ${token.color.text["on-brand"]};
    }
    & .cc-soft {
        fill: ${token.color.background.selected};
        stroke: none;
    }
    & .cc-text {
        fill: ${token.color.text.primary};
        stroke: ${token.color.text.primary};
    }
    & .cc-muted {
        fill: ${token.color.text.secondary};
        stroke: ${token.color.text.secondary};
    }
    & .cc-border {
        fill: ${token.color.border.subtle};
        stroke: ${token.color.border.subtle};
    }
    & .cc-line {
        fill: none;
        stroke-width: 4;
        stroke-linecap: round;
    }
    & .cc-stroke {
        fill: none;
        stroke-width: 1.5;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
    & .cc-thick {
        stroke-width: 3;
    }
    & :is(.cc-label, .cc-small, .cc-heading) {
        stroke: none;
        font-family: ${token.font.family.body};
        font-size: ${token.font.size.caption};
        font-weight: ${token.font.weight.body};
    }
    & .cc-required-layout {
        color: ${token.color.text.primary};
        transform-box: fill-box;
        transform-origin: center;
        transform: scaleX(calc(0 - ${token.field.required.order}));
    }
    & .cc-required-caption {
        transform: translateX(${token.field.required.gap});
    }
    & :is(.cc-required-text, .cc-required-marker) {
        fill: currentColor;
        transform-box: fill-box;
        transform-origin: center;
        transform: scaleX(calc(0 - ${token.field.required.order}));
    }
    & .cc-required-marker {
        color: ${token.field.required.color};
    }
    & .cc-form-inline {
        opacity: ${token.form.field.inline};
    }
    & .cc-form-outlined {
        opacity: calc(1 - ${token.form.field.inline});
    }
    & .cc-form-inline .cc-label {
        font-size: ${token.field.label['font-size']};
    }
    & .cc-form-outlined .cc-label {
        font-size: ${token.field.label['font-size']};
    }
    & :is(.cc-form-field, .cc-form-field-background) {
        fill: ${token.color.background.surface};
        rx: ${token.shape.control};
    }
    & .cc-form-field {
        stroke: ${token.color.border.default};
        stroke-width: 1;
    }
    & .cc-form-outline {
        fill: none;
        stroke: ${token.color.border.default};
        stroke-width: 1;
    }
    & :is(.cc-form-inline, .cc-form-outlined) .cc-form-value {
        fill: ${token.color.text.primary};
        font-size: ${token.field.input['font-size']};
    }
    & :is(.cc-form-inline, .cc-form-outlined) .cc-on-brand {
        font-size: ${token.font.size.body};
    }
    & .cc-small {
        font-size: ${globalToken.font.size.xs};
    }
    & .cc-heading {
        font-size: ${token.font.size.subhead};
        font-weight: ${token.font.weight.heading};
    }
    @media (max-width: 767px) {
        & {
            height: ${globalToken.space[24]};
        }
    }
    @media (forced-colors: active) {
        & .cc-surface {
            fill: Canvas;
            stroke: CanvasText;
        }
        & :is(.cc-brand, .cc-text, .cc-muted, .cc-border) {
            fill: CanvasText;
            stroke: CanvasText;
        }
        & :is(.cc-soft, .cc-on-brand) {
            fill: Canvas;
            stroke: CanvasText;
        }
        & :is(.cc-line, .cc-stroke) {
            fill: none;
        }
        & :is(.cc-label, .cc-small, .cc-heading) {
            stroke: none;
        }
        & .cc-required-layout {
            color: CanvasText;
        }
        & .cc-required-marker {
            color: inherit;
        }
        & :is(.cc-form-field, .cc-form-field-background) {
            fill: Canvas;
        }
        & :is(.cc-form-field, .cc-form-outline) {
            stroke: CanvasText;
        }
        & :is(.cc-form-inline, .cc-form-outlined) .cc-form-value {
            fill: CanvasText;
        }
    }
`;

export const catalogItemDescription = css`
    display: block;
    margin-inline: ${token.space["stack-gap"]};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
    font-weight: ${token.font.weight.body};
    line-height: 1.65;
    overflow-wrap: anywhere;
    text-wrap: pretty;
`;
