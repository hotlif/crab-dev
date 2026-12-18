import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    & .crab-design-body {
        container-type: inline-size;
    }
    & #checkbox-export, & #checkbox-states, & #checkbox-rules {
        scroll-margin-block-start: 5rem;
    }
    & .crab-checkbox-option[data-disabled] {
        opacity: 1;
    }
    & .crab-checkbox-samples h3 {
        font-size: .95rem;
    }
    & .crab-checkbox-instructions {
        margin-block-start: .65rem;
    }
    &[data-prototype-design="crab"] .crab-design-hero {
        border: 0;
        border-radius: 1.5rem;
        background: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] :is(.crab-checkbox-queue, .crab-checkbox-summary, .crab-checkbox-samples > div) {
        border-color: transparent;
        border-radius: 1.25rem;
        background: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] .crab-checkbox-queue {
        padding: clamp(.65rem, 2cqi, 1.25rem);
    }
    &[data-prototype-design="crab"] .crab-checkbox-summary {
        background: ${token.color.surface.container};
    }
    &[data-prototype-design="crab"] .crab-checkbox-option {
        border-radius: .8rem;
        transition: background-color ${token.motion.effects.fast};
    }
    &[data-prototype-design="crab"] .crab-checkbox-master {
        border-radius: .8rem .8rem 0 0;
    }
    &[data-prototype-design="crab"] .crab-checkbox-tasks {
        display: grid;
        gap: .3rem;
        padding-block-start: .35rem;
    }
    &[data-prototype-design="crab"] .crab-checkbox-tasks .crab-checkbox-option[data-state="checked"] {
        background: ${token.color.background.selected};
    }
    &[data-prototype-design="crab"] .crab-checkbox-tasks .crab-checkbox-option:not([data-disabled]):hover {
        background: color-mix(in oklab, ${token.color.brand.primary} 12%, ${token.color.surface.low});
    }
    @media (prefers-reduced-motion: reduce) {
        & .crab-checkbox-option {
            transition: none !important;
        }
    }
`;

export const checkboxBoard = css`
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) minmax(13rem, 1fr);
    align-items: start;
    gap: 1rem;
    @container (max-width: 42rem) {
        & {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const checkboxQueue = css`
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & {
        padding: 1rem;
    }
    & .crab-checkbox-tasks {
        list-style: none;
        margin: 0;
        padding: 0;
    }
`;

export const checkboxSummary = css`
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & .crab-checkbox-receipt {
        list-style: none;
        margin: 0;
        padding: 0;
    }
    & .crab-checkbox-receipt li {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: .65rem;
    }
    & {
        display: grid;
        justify-items: start;
        gap: .8rem;
        padding: 1rem;
    }
    & .crab-checkbox-receipt {
        display: grid;
        gap: .35rem;
        width: 100%;
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
`;

export const checkboxSamples = css`
    & > div {
        min-inline-size: 0;
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
        background: ${token.color.surface.content};
    }
    & {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
        gap: .7rem;
    }
    & > div {
        display: grid;
        align-content: start;
        gap: .4rem;
        padding: .8rem 1rem;
    }
`;

export const checkboxRules = css`
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        line-height: 1.45;
    }
    & {
        padding: 1rem;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .55rem 1rem;
        margin-block: 1rem 0;
    }
    & dt {
        font-weight: 650;
        font-size: .875rem;
    }
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
    @container (max-width: 27rem) {
        & dl {
            grid-template-columns: minmax(0, 1fr);
            gap: .2rem;
        }
        & dd + dt {
            margin-block-start: .45rem;
        }
    }
`;

export const checkboxQueueHeading = css`
    display: grid;
    gap: .25rem;
    padding: 0 .55rem .75rem;
    & p {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        line-height: 1.45;
    }
`;

export const checkboxDetail = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    line-height: 1.45;
`;

export const checkboxInstructions = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    line-height: 1.45;
`;

export const checkboxOption = css`
    box-sizing: border-box;
    width: 100%;
    min-block-size: ${token.size["touch-target"]};
    padding: .45rem .55rem;
    & > span:last-child {
        flex: 1;
    }
    &[data-disabled] .crab-checkbox-name {
        color: ${token.color.text.secondary};
    }
    @container (max-width: 27rem) {
        & .crab-checkbox-meta {
            justify-self: start;
        }
    }
`;

export const checkboxOptionContent = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: .65rem;
`;

export const checkboxCopy = css`
    display: grid;
    gap: .13rem;
    min-inline-size: 0;
`;

export const checkboxName = css`
    font-weight: 600;
    overflow-wrap: anywhere;
`;

export const checkboxMeta = css`
    font-size: .75rem;
    color: ${token.color.text.secondary};
    font-variant-numeric: tabular-nums;
`;

export const checkboxMaster = css`
    border-block-end: 1px solid ${token.color.border.subtle};
`;

export const checkboxCount = css`
    color: ${token.color.text.secondary};
    font-size: .9rem;
`;

export const checkboxReceipt = css`
    & li {
        border-block-start: 1px solid ${token.color.border.subtle};
        padding-block: .45rem;
    }
`;

export const checkboxTasks = css`
    @container (max-width: 27rem) {
        & .crab-checkbox-option-content {
            grid-template-columns: minmax(0, 1fr);
            gap: .15rem;
        }
    }
`;
