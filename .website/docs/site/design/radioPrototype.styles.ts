import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    max-inline-size: 54rem;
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
    & #radio-startup, & #radio-required, & #radio-rules {
        scroll-margin-block-start: 5rem;
    }
    & .crab-radio-group-heading h3 {
        font-size: 1rem;
    }
    & .crab-radio-choices {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: .3rem;
    }
    & #radio-required .crab-radio-choices {
        display: flex;
        flex-wrap: wrap;
        gap: .35rem .6rem;
    }
    & #radio-required .crab-radio-choice {
        min-inline-size: min(100%, 9rem);
    }
    & .crab-radio-choice[data-disabled] {
        opacity: 1;
    }
    &[data-prototype-design="crab"] .crab-radio-panel {
        border-color: transparent;
        border-radius: 1.4rem;
        background: ${token.color.surface.low};
    }
    &[data-prototype-design="crab"] .crab-radio-panel-body {
        padding: 1rem clamp(.65rem, 3cqi, 1.4rem);
    }
    &[data-prototype-design="crab"] .crab-radio-choice {
        padding-block: .4rem;
    }
    &[data-prototype-design="crab"] .crab-radio-footer {
        border-color: transparent;
        border-end-start-radius: inherit;
        border-end-end-radius: inherit;
        background: ${token.color.surface.container};
    }
    @container (max-width: 24rem) {
        & #radio-required .crab-radio-choice {
            flex-basis: 100%;
        }
    }
`;

export const radioPanel = css`
    min-inline-size: 0;
    margin: 0;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
`;

export const radioRules = css`
    min-inline-size: 0;
    margin: 0;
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
        padding: .95rem 1rem;
    }
    & dl {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: .5rem 1rem;
        margin-block: .9rem 0;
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
            gap: .24rem;
        }
        & dd + dt {
            margin-block-start: .4rem;
        }
    }
`;

export const radioPanelBody = css`
    display: grid;
    gap: .65rem;
    padding: .95rem 1rem;
`;

export const radioGroupHeading = css`
    display: grid;
    gap: .2rem;
`;

export const radioDetail = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    line-height: 1.45;
    overflow-wrap: anywhere;
    &[data-invalid] {
        color: ${token.color.feedback.error.text};
    }
    & strong {
        color: ${token.color.text.primary};
    }
`;

export const radioChoice = css`
    box-sizing: border-box;
    min-block-size: ${token.size["touch-target"]};
    padding: .32rem .55rem;
    &[data-disabled] .crab-radio-choice-title {
        color: ${token.color.text.secondary};
    }
    @media (forced-colors: none) {
        &[data-disabled] [data-radio-part="control"] {
            opacity: ${token.opacity.disabled};
        }
    }
`;

export const radioChoiceCopy = css`
    display: grid;
    min-inline-size: 0;
    gap: .12rem;
`;

export const radioChoiceTitle = css`
    font-weight: 600;
    overflow-wrap: anywhere;
`;

export const radioFooter = css`
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: .55rem 1rem;
    padding: .7rem 1rem;
    border-block-start: 1px solid ${token.color.border.subtle};
    & > :last-child {
        margin-inline-start: auto;
    }
`;

export const radioActions = css`
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: .5rem;
`;
