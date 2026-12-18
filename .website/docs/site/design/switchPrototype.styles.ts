import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    max-inline-size: 52rem;
    margin-inline: auto;
    & .crab-design-hero {
        min-height: auto;
        padding: .75rem clamp(.5rem, 2vw, 1.65rem) 0;
        border: 0;
        background: transparent;
    }
    & .crab-design-hero > div:first-child {
        max-width: 100%;
    }
    & :is(.crab-design-hero-art, .crab-design-status) {
        display: none;
    }
    & .crab-design-jump-links {
        display: flex;
        flex-wrap: wrap;
        gap: .4rem 1rem;
        margin-block-start: .65rem;
        font-size: .875rem;
    }
    & .crab-design-body {
        container-type: inline-size;
    }
    & #switch-setting, & #switch-permission, & #switch-rules {
        scroll-margin-block-start: 5rem;
    }
    & .crab-switch-setting {
        display: flex;
        box-sizing: border-box;
        justify-content: space-between;
        align-items: center;
        min-block-size: ${token.size["touch-target"]};
        gap: .8rem;
        padding: .85rem 1rem;
    }
    & .crab-switch-setting[data-disabled] > span {
        opacity: 1;
    }
    & .crab-switch-simulator h3 {
        font-size: .95rem;
        margin-block-end: .2rem;
    }
    &[data-prototype-design="crab"] .crab-switch-panel {
        border-color: transparent;
        border-radius: 1.35rem;
        background: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] .crab-switch-setting {
        padding: .95rem clamp(.7rem, 3cqi, 1.35rem);
    }
    &[data-prototype-design="crab"] .crab-switch-result {
        border-color: transparent;
        background: ${token.color.surface.container};
    }
`;

export const switchPanel = css`
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    &[data-phase="saving"] .crab-switch-setting {
        cursor: wait;
    }
    &[data-phase="failed"] .crab-switch-feedback p {
        color: ${token.color.feedback.error.text};
    }
`;

export const switchRules = css`
    min-inline-size: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        line-height: 1.45;
        overflow-wrap: anywhere;
    }
    & {
        padding: .9rem 1rem;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .5rem 1rem;
        margin-block: .85rem 0;
    }
    & dt {
        font-size: .875rem;
        font-weight: 650;
    }
    & dd {
        margin: 0;
    }
    @container (max-width: 24rem) {
        & dl {
            grid-template-columns: minmax(0, 1fr);
            gap: .25rem;
        }
        & dd + dt {
            margin-block-start: .35rem;
        }
    }
`;

export const switchSetting = css`
    & > span {
        order: -1;
        min-inline-size: 0;
    }
    &[data-disabled] .crab-switch-title {
        color: ${token.color.text.secondary};
    }
    & button[aria-disabled="true"] {
        cursor: wait;
    }
`;

export const switchCopy = css`
    display: grid;
    gap: .2rem;
    min-inline-size: 0;
`;

export const switchTitle = css`
    font-weight: 650;
    overflow-wrap: anywhere;
`;

export const switchDetail = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    line-height: 1.45;
    overflow-wrap: anywhere;
`;

export const switchResult = css`
    display: grid;
    gap: .35rem;
    padding: .75rem 1rem;
    border-block-start: 1px solid ${token.color.border.subtle};
    border-end-start-radius: inherit;
    border-end-end-radius: inherit;
`;

export const switchMode = css`
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .25rem .6rem;
    min-inline-size: 0;
    margin: 0;
    font-size: .875rem;
    & dt {
        color: ${token.color.text.secondary};
    }
    & dd {
        margin: 0;
        font-weight: 650;
    }
`;

export const switchFeedback = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .5rem .85rem;
    & {
        min-block-size: 2.25rem;
    }
    & button {
        flex: none;
    }
    @media (pointer: coarse) {
        & {
            min-block-size: 3rem;
        }
    }
`;

export const switchSimulator = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .5rem .85rem;
    & button {
        flex: none;
    }
    & {
        margin-block-start: .65rem;
        padding: .7rem 1rem;
        border: 1px dashed ${token.color.border.subtle};
        border-radius: ${token.shape.card};
    }
`;
