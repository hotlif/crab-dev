import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    &[data-prototype-design="crab"] {
        --crab-prototype-paper: oklch(from ${token.color.surface.content} l min(c, .005) h);
        --crab-prototype-panel: oklch(from ${token.color.surface.low} l min(c, .007) h);
        --crab-prototype-rule: ${token.color.border.subtle};
    }
`;

export const buttonLabel = css`
    [data-button-prototype][data-prototype-design="crab"] & {
        position: relative;
        inset-block-start: min(.1em, 1.4px);
    }
`;

export const hero = css`
    [data-prototype-design="crab"] & {
        min-height: auto;
        padding: 1.25rem clamp(.75rem, 2.4vw, 2rem) 1.1rem;
        border-radius: 0;
        border-block-end: 1px solid var(--crab-prototype-rule);
        background: transparent;
    }
    [data-prototype-design="crab"] & > div:first-child {
        max-width: 56rem;
    }
    [data-prototype-design="crab"] & h1 {
        font-size: clamp(1.75rem,3vw,2.45rem);
        letter-spacing: -.035em;
    }
`;

export const jumpLinks = css`
    [data-prototype-design="crab"] & {
        gap: .4rem 1.25rem;
        margin-block-start: .9rem;
    }
    [data-prototype-design="crab"] & a {
        text-underline-offset: .2em;
    }
`;

export const body = css`
    [data-prototype-design="crab"] & {
        gap: clamp(1.6rem, 3vw, 2.4rem);
    }
`;

export const sectionHead = css`
    [data-prototype-design="crab"] & h2 {
        font-size: 1.25rem;
    }
`;

export const experiment = css`
    [data-prototype-design="crab"] :is(&, .crab-design-motion-board) {
        display: grid;
        grid-template-columns: minmax(0,1.7fr) minmax(18rem,1fr);
        border: 1px solid var(--crab-prototype-rule);
        border-radius: .8rem;
        background: var(--crab-prototype-paper);
    }
    @media(max-width: 800px) {
        [data-prototype-design="crab"] :is(&, .crab-design-motion-board) {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const stage = css`
    [data-prototype-design="crab"] & {
        display: block;
        padding: 0;
        background: var(--crab-prototype-paper);
    }
    [data-prototype-design="crab"] & form {
        box-sizing: border-box;
        width: 100%;
        height: 100%;
        padding: 0;
        gap: 0;
        align-content: start;
        border: 0;
        border-radius: 0;
        box-shadow: none;
        background: transparent;
    }
    [data-prototype-design="crab"] & form h3 {
        display: flex;
        align-items: center;
        gap: .5rem;
        margin: 0;
        padding: .9rem 1.2rem;
        font-size: .93rem;
        border-block-end: 1px solid var(--crab-prototype-rule);
    }
    [data-prototype-design="crab"] & form h3 svg {
        width: 1.1rem;
        height: 1.1rem;
        color: ${token.color.text.secondary};
    }
`;

export const formField = css`
    [data-prototype-design="crab"] & {
        display: grid;
        grid-template-columns: minmax(8rem,1fr) auto;
        gap: .85rem 1.1rem;
        align-items: end;
        padding: 1.2rem;
    }
    @media(max-width: 980px) {
        [data-prototype-design="crab"] & {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const startView = css`
    display: grid;
    gap: .4rem;
    justify-items: start;
    & > span {
        font-size: .82rem;
        font-weight: 550;
    }
`;

export const applied = css`
    display: flex;
    flex-wrap: wrap;
    gap: .4rem 1rem;
    margin: 0 1.2rem 1.2rem;
    padding: .6rem .8rem;
    border-inline-start: 2px solid ${token.color.border.default};
    background: var(--crab-prototype-panel);
    font-size: .84rem;
    & dt {
        color: ${token.color.text.secondary};
    }
    & dd {
        margin: 0;
        overflow-wrap: anywhere;
    }
`;

export const formFooter = css`
    [data-prototype-design="crab"] & {
        display: grid;
        grid-template-columns: minmax(0,1fr) auto;
        gap: .75rem;
        align-items: center;
        padding: .85rem 1.2rem;
        border-block-start: 1px solid var(--crab-prototype-rule);
    }
    [data-prototype-design="crab"] & .crab-design-actions {
        margin-inline-start: auto;
    }
    [data-prototype-design="crab"] & .crab-design-feedback {
        grid-row: 1;
        grid-column: 1;
    }
    @media(max-width: 480px) {
        [data-prototype-design="crab"] & {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const settings = css`
    [data-prototype-design="crab"] :is(&, .crab-design-motion-controls) {
        align-content: start;
        gap: .7rem;
        padding: 1rem 1.2rem;
        background: var(--crab-prototype-panel);
        border-inline-start: 1px solid var(--crab-prototype-rule);
    }
    [data-prototype-design="crab"] & h3 {
        font-size: .93rem;
    }
    @media(max-width: 800px) {
        [data-prototype-design="crab"] :is(&, .crab-design-motion-controls) {
            border-inline-start: 0;
            border-block-start: 1px solid var(--crab-prototype-rule);
        }
    }
`;

export const motionStage = css`
    [data-prototype-design="crab"] & {
        min-height: 10rem;
    }
`;

export const swatch = css`
    [data-prototype-design="crab"] &[data-kind="primary"] button {
        inline-size: 7rem;
        max-inline-size: 100%;
    }
`;

export const presets = css`
    display: flex;
    flex-wrap: wrap;
    gap: .6rem;
    padding: 0;
    margin: 0;
    list-style: none;
    font-size: .8rem;
    & li {
        padding: .25rem .5rem;
        background: var(--crab-prototype-panel);
    }
`;

export const kindPicker = css`
    display: flex;
    gap: 1rem 2rem;
    flex-wrap: wrap;
    padding: 1rem;
    border: 1px solid var(--crab-prototype-rule);
    border-radius: .8rem .8rem 0 0;
    background: var(--crab-prototype-paper);
`;

export const kindGroup = css`
    display: grid;
    align-content: start;
    gap: .65rem;
    & h3 {
        font-size: .82rem;
        color: ${token.color.text.secondary};
    }
    & > div {
        display: flex;
        flex-wrap: wrap;
        gap: .55rem;
    }
    & button[aria-pressed="true"] {
        text-decoration: underline;
        text-underline-offset: .22em;
    }
`;

export const matrix = css`
    & .crab-design-states {
        border-radius: 0 0 .8rem .8rem;
        border-block-start: 0;
        background: var(--crab-prototype-paper);
    }
`;

export const immediate = css`
    color: ${token.color.text.secondary};
    font-size: .77rem;
`;

export const overviewSample = css`
    min-height: 8.3rem;
    display: grid;
    place-content: center;
    gap: .65rem;
    padding: 1rem;
    box-sizing: border-box;
    background: var(--crab-prototype-panel);
    & strong {
        font-size: .88rem;
    }
    & div {
        display: flex;
        gap: .6rem;
    }
`;

export const flow = css`
    [data-prototype-design="crab"] & {
        min-height: 8.3rem;
        display: grid;
        place-content: center;
        gap: .65rem;
        padding: 1rem;
        box-sizing: border-box;
        background: var(--crab-prototype-panel);
    }
    [data-prototype-design="crab"] &::before {
        display: none;
    }
`;

export const overviewReadout = css`
    display: grid;
    grid-template-columns: auto 1fr;
    margin: 0;
    padding: .7rem 1.1rem;
    gap: .45rem 1.5rem;
    border: 1px solid var(--crab-prototype-rule);
    background: var(--crab-prototype-paper);
    border-radius: .5rem;
    font-size: .84rem;
    & dt {
        color: ${token.color.text.secondary};
    }
    & dd {
        margin: 0;
    }
`;
