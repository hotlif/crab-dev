import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const demoSurface = css`
    min-width: 0;
    padding: ${globalToken.space[6]};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.surface.low};
    color: ${token.color.text.primary};
    box-shadow: none;
    .crab-home-demo &[data-theme="dark"] {
        background: ${token.color.surface.canvas};
    }
    @media (max-width: 767px) {
        & {
            padding: ${token.space["stack-gap"]};
        }
    }
    @media (forced-colors: active) {
        & {
            border: 1px solid CanvasText;
        }
    }
`;

export const componentWall = css`
    display: grid;
    grid-template-columns: repeat(3,minmax(0,1fr));
    align-items: start;
    gap: ${token.space["section-gap"]};
    @media (max-width: 1199px) {
        & {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }
    }
    @media (max-width: 767px) {
        & {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const componentColumn = css`
    display: grid;
    min-width: 0;
    gap: ${token.space["section-gap"]};
    & > * {
        min-width: 0;
    }
`;

export const controlStack = css`
    display: grid;
    gap: ${token.space["section-gap"]};
`;

export const field = css`
    display: grid;
    min-width: 0;
    gap: ${token.space["component-gap"]};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.caption};
    & > :last-child {
        width: 100%;
    }
`;

export const inlineFields = css`
    display: grid;
    grid-template-columns: minmax(0,1fr) auto;
    align-items: end;
    gap: ${token.space["stack-gap"]};
    @media (max-width: 359px) {
        & {
            grid-template-columns: minmax(0,1fr);
        }
    }
`;

export const colorField = css`
    justify-items: start;
    @media (max-width: 359px) {
        & {
            justify-items: stretch;
        }
    }
`;

export const fieldset = css`
    display: grid;
    gap: ${token.space["component-gap"]};
    min-width: 0;
    padding: 0;
    border: 0;
    & legend {
        padding: 0;
        margin-bottom: ${token.space["component-gap"]};
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
    }
    & > div {
        display: flex;
        flex-wrap: wrap;
        gap: ${token.space["stack-gap"]};
    }
`;

export const teamRow = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token.space["stack-gap"]};
    & > span {
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
    }
`;

export const statusRow = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token.space["stack-gap"]};
    & {
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
    }
`;

export const switchRow = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${token.space["stack-gap"]};
    & > span {
        display: grid;
    }
    & small {
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.caption};
    }
`;

export const statusDot = css`
    display: inline-block;
    width: ${globalToken.space[2]};
    height: ${globalToken.space[2]};
    margin-inline-end: ${token.space["component-gap"]};
    border-radius: ${token.radius.pill};
    background: ${token.color.feedback.success.text};
    @media (forced-colors: active) {
        & {
            forced-color-adjust: none;
            background: Highlight;
        }
    }
`;

export const accountCard = css`
    text-align: center;
    & > div {
        display: grid;
        justify-items: stretch;
        gap: ${token.space["section-gap"]};
    }
    & h3 {
        font-size: ${token.font.size.heading};
        font-weight: ${token.typography.title.large.emphasized['font-weight']};
    }
    & p {
        color: ${token.color.text.secondary};
        font-size: ${token.font.size.body};
        line-height: 1.7;
    }
`;

export const accountMark = css`
    display: grid;
    place-items: center;
    justify-self: center;
    width: ${globalToken.space[12]};
    aspect-ratio: 1;
    border-radius: ${token.shape.card};
    background: ${token.color.surface.low};
    color: ${token.color.text.primary};
    font-size: ${token.font.size.heading};
    font-weight: ${token.typography.title.large.emphasized['font-weight']};
`;

export const divider = css`
    position: relative;
    display: grid;
    place-items: center;
    color: ${token.color.text.tertiary};
    font-size: ${token.font.size.caption};
    &::before {
        content: "";
        position: absolute;
        inset-inline: 0;
        border-top: 1px solid ${token.color.border.subtle};
    }
    & span {
        position: relative;
        padding-inline: ${token.space["stack-gap"]};
        background: ${token.color.background.elevated};
    }
`;

export const tagRow = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${token.space["component-gap"]};
`;

export const buttonRow = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${token.space["component-gap"]};
`;

export const demoFeedback = css`
    display: block;
    min-height: ${globalToken.space[8]};
    margin-top: ${token.space["section-gap"]};
    padding: ${token.space["stack-gap"]} ${token.space["section-gap"]};
    border-radius: ${token.radius.md};
    background: ${token.color.background.surface};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
`;
