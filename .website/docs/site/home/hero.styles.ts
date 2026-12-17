import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const home = css`
    min-width: 0;
    max-width: 80rem;
    margin-inline: auto;
    color: ${token.color.text.primary};
    & :where(h1,h2,h3,p,fieldset) {
        margin: 0;
    }
    & section {
        scroll-margin-top: ${globalToken.space[24]};
    }
`;

export const heroPreview = css`
    position: relative;
    isolation: isolate;
    display: grid;
    justify-items: center;
    min-width: 0;
    padding: 1rem clamp(1rem, 3vw, 2rem) 1.5rem;
    gap: 1.25rem;
    grid-template-columns: minmax(0,1fr);
    border-radius: ${token.shape.overlay};
    background: linear-gradient(120deg, color-mix(in srgb, ${token.color.brand.primary} 4%, ${token.color.surface.content}), color-mix(in srgb, ${token.color.brand.primary} 12%, ${token.color.surface.content}));
    @media (max-width: 599px) {
        & {
            padding: 1rem ${globalToken.space[3]} ${globalToken.space[3]};
        }
    }
`;

export const ornaments = css`
    pointer-events: none;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    color: ${token.color.brand.primary};
    z-index: -1;
    @media (forced-colors: active) {
        & {
            display: none;
        }
    }
`;

export const previewNote = css`
    background: var(--docs-paper, ${token.color.surface.content});
    border: 1px solid color-mix(in srgb, ${token.color.brand.primary} 18%, transparent);
    border-radius: ${token.shape.card};
    box-shadow: 0 12px 36px -12px color-mix(in srgb, ${token.color.brand.primary} 17%, transparent);
    & {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${globalToken.space[3]};
    }
    & {
        padding: ${globalToken.space[3]} ${globalToken.space[4]};
        flex-wrap: wrap;
        font-size: ${token.font.size.caption};
        color: ${token.color.text.secondary};
    }
    & > span {
        overflow-wrap: anywhere;
    }
    @media (max-width: 599px) {
        & {
            padding-inline: ${globalToken.space[3]};
        }
    }
    @media (forced-colors: active) {
        & {
            border-color: CanvasText;
        }
    }
`;

export const previewOption = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${globalToken.space[3]};
    & strong {
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.strong};
    }
    & > span > span {
        display: block;
        margin-top: ${globalToken.space[1]};
        font-size: ${token.font.size.caption};
        color: ${token.color.text.secondary};
    }
`;

export const previewStatus = css`
    min-height: 1.5em;
    text-align: center;
    font-size: ${token.font.size.caption};
    line-height: 1.5;
    color: ${token.color.text.secondary};
    overflow-wrap: anywhere;
`;

export const section = css`
    padding-inline: 0;
    padding-block: ${globalToken.space[10]};
    @media (max-width: 599px) {
        & {
            padding-block: ${globalToken.space[8]};
        }
    }
`;

export const demo = css`
    padding-inline: 0;
    padding-block: ${globalToken.space[10]};
    @media (max-width: 599px) {
        & {
            padding-block: ${globalToken.space[8]};
        }
    }
`;

export const sectionHeading = css`
    & h2 {
        font-size: ${token.typography.headline.medium["font-size"]};
        font-weight: ${token.font.weight.strong};
    }
`;
