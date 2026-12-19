import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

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
    container: preview-settings / inline-size;
    position: relative;
    scroll-margin-top: 64px;
    &[aria-busy] {
        min-height: 52rem;
    }
    @media (max-width: 959px) {
        &[aria-busy] {
            min-height: 112rem;
        }
    }
`;

export const sectionHeading = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: ${globalToken.space[2]};
    margin-bottom: ${globalToken.space[4]};
    & h2 {
        margin: 0;
        font-size: ${token.typography.headline.small["font-size"]};
        line-height: ${token.typography.headline.small["line-height"]};
        font-weight: ${token.font.weight.strong};
        letter-spacing: 0;
        text-wrap: balance;
    }
`;

export const catalogAction = css`
    flex: none;
    min-height: ${token.size.control};
`;

export const footer = css`
    content-visibility:auto;
    contain-intrinsic-block-size:auto 136px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: ${token.space["section-gap"]};
    padding-block: ${globalToken.space[12]};
    border-top: 1px solid ${token.color.border.subtle};
    color: ${token.color.text.secondary};
    font-size: ${token.font.size.body};
    & strong {
        color: ${token.color.text.primary};
    }
    & nav {
        display: flex;
        flex-wrap: wrap;
        gap: ${token.space["component-gap"]};
    }
    & a {
        min-height: ${token.size.control};
    }
`;
