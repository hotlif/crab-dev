import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const overlayPrototype = css`
    max-inline-size: 60rem;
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
    &[data-prototype-design="crab"] .crab-overlay-stage {
        border-color: transparent;
        background: ${token.color.surface.low};
    }
    @media (forced-colors: active) {
        &[data-prototype-design="crab"] .crab-overlay-stage {
            border-color: CanvasText;
        }
    }
`;

export const overlayStage = css`
    display: grid;
    gap: .75rem;
    min-inline-size: 0;
    padding: clamp(.9rem, 2.5cqi, 1.4rem);
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.content};
    & > :is(button, a) {
        justify-self: start;
    }
    & :is(h3, p) {
        margin: 0;
    }
`;

export const overlayRow = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .5rem 1.2rem;
    & h3 {
        font-size: 1rem;
    }
    & p {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
`;

export const overlaySupport = css`
    color: ${token.color.text.secondary};
    font-size: .875rem;
    overflow-wrap: anywhere;
`;

export const overlayRules = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & {
        display: grid;
        gap: .65rem;
        margin: 0;
        padding: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr);
        align-items: baseline;
        gap: .3rem .8rem;
    }
    & dd {
        margin: 0;
    }
    @container (max-width: 25rem) {
        & > div {
            grid-template-columns: minmax(0, 1fr);
        }
    }
`;

export const overlayDetails = css`
    & dd {
        color: ${token.color.text.secondary};
        font-size: .875rem;
        overflow-wrap: anywhere;
    }
    & {
        display: grid;
        gap: .65rem;
        margin: 0;
        padding: 0;
    }
    & > div {
        display: grid;
        grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr);
        align-items: baseline;
        gap: .3rem .8rem;
    }
    & dd {
        margin: 0;
    }
    & {
        min-inline-size: 0;
        max-block-size: 13rem;
        overflow-y: auto;
        padding: .75rem;
        border-block-start: 1px solid ${token.color.border.subtle};
    }
`;

export const overlayActions = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .5rem;
`;

export const overlayModalActions = css`
    justify-content: flex-end;
    margin-block-start: .8rem;
`;

export const overlayRows = css`
    display: grid;
    gap: .65rem;
    margin: 0;
    padding: 0;
    & {
        list-style: none;
    }
    & li + li {
        border-block-start: 1px solid ${token.color.border.subtle};
        padding-block-start: .65rem;
    }
`;

export const overlayDialogFields = css`
    display: grid;
    gap: .8rem;
    min-inline-size: 0;
    & > button {
        justify-self: start;
    }
`;

export const overlayNotice = css`
    color: ${token.color.feedback.error.text};
    border: 1px solid ${token.color.feedback.error.border};
    padding: .65rem .75rem;
    border-radius: .45rem;
    font-size: .875rem;
    overflow-wrap: anywhere;
    & p {
        margin: 0 0 .5rem;
    }
`;

export const overlayEdgeSlot = css`
    min-block-size: 2.5rem;
`;

export const overlayEdgeWrapper = css`
    &[data-edge] {
        position: fixed;
        z-index: 100;
    }
    &[data-edge^="top"] {
        inset-block-start: 4.6rem;
    }
    &[data-edge^="bottom"] {
        inset-block-end: .65rem;
    }
    &[data-edge$="start"] {
        inset-inline-start: .65rem;
    }
    &[data-edge$="end"] {
        inset-inline-end: .65rem;
    }
`;

export const overlayInspector = css`
    display: grid;
    gap: .55rem;
    min-inline-size: min(15rem, calc(100dvw - 1.35rem));
    max-inline-size: min(18rem, calc(100dvw - 1.35rem));
    padding: .65rem;
    font-size: .875rem;
    & :is(h3, p) {
        margin: 0;
    }
    & > button {
        justify-self: start;
    }
`;

export const overlayCommandMenu = css`
    display: grid;
    gap: .55rem;
    min-inline-size: min(15rem, calc(100dvw - 1.35rem));
    max-inline-size: min(18rem, calc(100dvw - 1.35rem));
    padding: .65rem;
    font-size: .875rem;
`;

export const overlayCommandGroup = css`
    display: grid;
    gap: .15rem;
    & + .crab-overlay-command-group {
        border-block-start: 1px solid ${token.color.border.subtle};
        padding-block-start: .4rem;
    }
    & > span {
        font-size: .75rem;
        padding: .18rem .55rem;
    }
    & .crab-overlay-command {
        justify-content: flex-start;
        min-block-size: 2.2rem;
        font-size: .875rem;
        text-align: start;
        white-space: normal;
    }
`;

export const overlayCommand = css`
    &[aria-disabled="true"] {
        display: grid;
        align-content: center;
        padding-inline: .65rem;
        color: ${token.color.text.secondary};
        border-radius: ${token.radius.lg};
    }
    &[aria-disabled="true"]:focus-visible {
        outline: 2px solid ${token.color.border.focus};
        outline-offset: -2px;
    }
    @media (forced-colors: active) {
        &[aria-disabled="true"]:focus-visible {
            outline-color: Highlight;
        }
    }
`;
