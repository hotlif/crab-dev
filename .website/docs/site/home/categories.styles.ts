import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const categoriesSection = css`
    container: home-categories / inline-size;
    & > .crab-home-section-heading {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: ${globalToken.space[2]};
        margin-bottom: ${globalToken.space[4]};
    }
    & .crab-home-section-heading h2 {
        margin: 0;
        font-size: ${token.typography.headline.small["font-size"]};
        line-height: ${token.typography.headline.small["line-height"]};
    }
`;

export const demo = css`
    & > .crab-home-demo-heading {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: ${globalToken.space[2]};
        margin-bottom: ${globalToken.space[4]};
    }
`;

export const demoHeading = css`
    .crab-home-demo & h2 {
        margin: 0;
        font-size: ${token.typography.headline.small["font-size"]};
        line-height: ${token.typography.headline.small["line-height"]};
    }
`;

export const categories = css`
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 1px;
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    background: ${token.color.border.subtle};
    overflow: clip;
    @container home-categories (min-width: 40rem) {
        & {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }
    }
    @container home-categories (min-width: 64rem) {
        & {
            grid-template-columns: repeat(3,minmax(0,1fr));
        }
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
            background: CanvasText;
        }
    }
`;

export const category = css`
    min-width: 0;
    container: category / inline-size;
    background: var(--docs-paper, ${token.color.surface.content});
`;

export const categoryPanel = css`
    padding: ${globalToken.space[5]} ${globalToken.space[6]} ${globalToken.space[4]};
    display: grid;
    gap: ${globalToken.space[2]};
    & h3 {
        display: flex;
        gap: ${globalToken.space[3]};
        align-items: center;
        font-size: ${token.typography.title.medium["font-size"]};
        line-height: ${token.typography.title.medium["line-height"]};
        font-weight: ${token.font.weight.strong};
        color: ${token.color.text.primary};
    }
    & h3 svg {
        color: ${token.color.brand.primary};
        flex: none;
    }
    @container category (max-width: 23rem) {
        & {
            padding: ${globalToken.space[4]};
        }
    }
`;

export const componentLinks = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0 ${globalToken.space[1]};
    margin-inline: calc(-1 * ${globalToken.space[2]});
    & .crab-home-category-link {
        display: inline-flex;
        align-items: center;
        padding-inline: ${globalToken.space[2]};
        min-height: ${token.size[32]};
        border-radius: ${token.shape.control};
        font-size: ${token.font.size.body};
        color: ${token.color.text.secondary};
        text-decoration: none;
    }
    & .crab-home-category-link:is(:hover,:focus-visible) {
        color: ${token.color.text.link};
        background: ${token.color.background["hover-subtle"]};
    }
    & .crab-home-category-link:focus-visible {
        outline: ${globalToken.space["0-5"]} solid ${token.color.focus.ring};
        outline-offset: -${globalToken.space["0-5"]};
    }
    @container category (max-width: 23rem) {
        & {
            column-gap: 0;
        }
    }
    @container category (max-width: 18rem) {
        & {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
    @media (pointer: coarse) {
        & .crab-home-category-link {
            min-height: ${token.size["touch-target"]};
        }
    }
    @media (forced-colors: active) {
        & .crab-home-category-link:focus-visible {
            outline-color: Highlight;
        }
    }
`;
