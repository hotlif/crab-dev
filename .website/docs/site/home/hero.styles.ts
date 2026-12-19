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
