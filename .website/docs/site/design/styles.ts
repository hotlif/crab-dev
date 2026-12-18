import { css } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

export const workspace = css`
    color: ${token.color.text.primary};
    & :is(h1, h2, h3, p) {
        margin: 0;
    }
    & h2 {
        font-size: clamp(1.25rem, 2vw, 1.55rem);
        line-height: 1.35;
    }
    & h3 {
        font-size: 1.15rem;
        line-height: 1.45;
    }
`;

export const hero = css`
    isolation: isolate;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    min-height: 10.75rem;
    padding: 2rem clamp(1.25rem, 3vw, 2.5rem);
    border-radius: ${token.shape.card};
    background: color-mix(in oklab, ${token.color.brand.primary} 10%, ${token.color.surface.low});
    & > div:first-child {
        position: relative;
        z-index: 1;
        max-width: 65%;
    }
    & h1 {
        font-size: clamp(2rem, 3.3vw, 3rem);
        line-height: 1.2;
        margin-block: .35rem .55rem;
        letter-spacing: -.025em;
    }
    & p {
        color: ${token.color.text.secondary};
    }
    @media (max-width: 720px) {
        & > div:first-child {
            max-width: 100%;
        }
    }
`;

export const crumb = css`
    font-size: .81rem;
    font-weight: 550;
    color: ${token.color.text.secondary};
    & a {
        color: ${token.color.text.link};
    }
`;

export const body = css`
    & small {
        font-size: .81rem;
        font-weight: 550;
        color: ${token.color.text.secondary};
    }
    & {
        display: grid;
        gap: 1.5rem;
        padding: 1.6rem clamp(.5rem, 2vw, 1.65rem);
    }
`;

export const title = css`
    display: flex;
    align-items: center;
    gap: .9rem;
    flex-wrap: wrap;
`;

export const cardBody = css`
    & p {
        color: ${token.color.text.secondary};
    }
    & {
        padding: 1.1rem 1.4rem;
    }
    & p {
        margin: .4rem 0 1rem;
        font-size: .9rem;
    }
`;

export const guides = css`
    & p {
        color: ${token.color.text.secondary};
    }
    & a {
        background: ${token.color.surface.content};
        border: 1px solid ${token.color.border.subtle};
        border-radius: ${token.shape.card};
    }
    & {
        display: grid;
        grid-template-columns: repeat(3,minmax(0,1fr));
        gap: .75rem;
        margin-block-start: .75rem;
    }
    & a {
        display: flex;
        align-items: center;
        gap: .75rem;
        padding: 1rem;
        text-decoration: none;
        color: inherit;
    }
    & a:hover {
        background: ${token.color.surface.low};
    }
    & a > svg {
        flex: none;
        color: ${token.color.text.link};
    }
    & a > span {
        margin-inline-start: auto;
    }
    & p {
        margin-top: .2rem;
        font-size: .78rem;
    }
    @media (max-width: 900px) {
        & {
            grid-template-columns: 1fr;
        }
    }
`;

export const status = css`
    display: inline-flex;
    align-items: center;
    gap: .35rem;
    padding: .15rem .6rem;
    font-size: .75rem;
    font-weight: 600;
    color: ${token.color.selection.foreground};
    background: ${token.color.background.selected};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.full};
    &::before {
        content: "";
        display: inline-block;
        width: .4rem;
        height: .4rem;
        border-radius: 50%;
        background: currentColor;
    }
`;

export const feedback = css`
    &::before {
        content: "";
        display: inline-block;
        width: .4rem;
        height: .4rem;
        border-radius: 50%;
        background: currentColor;
    }
    & {
        display: flex;
        align-items: center;
        gap: .7rem;
    }
    & {
        font-size: .8rem;
        color: ${token.color.text.secondary};
    }
    &[data-phase="failed"] {
        color: ${token.color.feedback.error.text};
    }
    &[data-phase="success"] {
        color: ${token.color.feedback.success.text};
    }
`;

export const pair = css`
    display: grid;
    grid-template-columns: minmax(0,1.2fr) minmax(0,1fr);
    gap: 1.35rem;
    @media (max-width: 720px) {
        & {
            grid-template-columns: 1fr;
        }
    }
`;

export const card = css`
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    & {
        margin-block-start: .7rem;
        overflow: hidden;
    }
`;

export const experiment = css`
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    & {
        display: grid;
        grid-template-columns: minmax(0,1.6fr) minmax(0,1fr);
        overflow: hidden;
    }
    @media (max-width: 720px) {
        & {
            grid-template-columns: 1fr;
        }
    }
`;

export const buttonArt = css`
    background-color: color-mix(in oklab, ${token.color.brand.primary} 8%, ${token.color.surface.low});
    background-image: radial-gradient(${token.color.border.subtle} 1px, transparent 1px);
    background-size: 14px 14px;
    & {
        min-height: 8.3rem;
        display: flex;
        position: relative;
        align-items: center;
        justify-content: center;
    }
    & span {
        background: ${token.color.brand.primary};
        color: ${token.color.text["on-brand"]};
        border-radius: 3rem;
        padding: .7rem 2rem;
        font-weight: 600;
        transform: rotate(-10deg);
        box-shadow: -13px 4px 0 ${token.color.background.selected}, -24px 8px 0 ${token.color.border.subtle};
    }
`;

export const stage = css`
    background-color: color-mix(in oklab, ${token.color.brand.primary} 8%, ${token.color.surface.low});
    background-image: radial-gradient(${token.color.border.subtle} 1px, transparent 1px);
    background-size: 14px 14px;
    & {
        display: grid;
        place-items: center;
        padding: 1.4rem;
    }
    & form {
        display: grid;
        gap: 1rem;
        width: min(100%,24rem);
        padding: 1.5rem;
        border-radius: ${token.shape.card};
        background: ${token.color.surface.content};
        border: 1px solid ${token.color.border.subtle};
        box-shadow: ${token.shadow.card};
    }
    @media (max-width: 720px) {
        & {
            padding: 1rem;
        }
    }
`;

export const flow = css`
    min-height: 8.3rem;
    display: flex;
    position: relative;
    align-items: center;
    justify-content: center;
    & {
        gap: clamp(1.4rem, 4vw, 4.4rem);
        background: color-mix(in oklab, ${token.color.feedback.success.background} 72%, ${token.color.surface.low});
    }
    &::before {
        content: "";
        position: absolute;
        top: 44%;
        left: 21%;
        right: 21%;
        border-top: 2px dashed ${token.color.border.default};
    }
    & span {
        display: grid;
        justify-items: center;
        gap: .3rem;
        z-index: 1;
        font-size: .8rem;
    }
    & i {
        display: grid;
        place-items: center;
        width: 2.8rem;
        height: 2.8rem;
        border-radius: 30%;
        border: 1px solid ${token.color.border.subtle};
        color: ${token.color.feedback.success.text};
        background: ${token.color.surface.content};
        font: normal 1.5rem/1 sans-serif;
    }
`;

export const sectionHead = css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: .7rem;
    margin-block-end: .8rem;
`;

export const actions = css`
    display: flex;
    align-items: center;
    gap: .7rem;
    & {
        flex-wrap: wrap;
    }
`;

export const settings = css`
    & h3 {
        display: flex;
        align-items: center;
        gap: .7rem;
    }
    & {
        padding: 1.4rem 1.6rem;
        display: grid;
        align-content: center;
        justify-items: start;
        gap: .75rem;
        border-inline-start: 1px solid ${token.color.border.subtle};
    }
    & > * {
        justify-self: stretch;
    }
    & > button {
        justify-self: start;
    }
    @media (max-width: 720px) {
        & {
            padding: 1rem;
        }
        & {
            border-inline-start: 0;
            border-block-start: 1px solid ${token.color.border.subtle};
        }
    }
`;

export const failure = css`
    display: flex;
    align-items: center;
    gap: .7rem;
    & {
        font-size: .875rem;
    }
    & {
        justify-content: space-between;
    }
`;

export const notes = css`
    font-size: .8rem;
    color: ${token.color.text.secondary};
    & {
        border-block-start: 1px solid ${token.color.border.subtle};
        padding-block-start: .7rem;
        width: 100%;
    }
    & p {
        margin-top: .25rem;
    }
`;
