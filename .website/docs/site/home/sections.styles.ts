import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const section = css`
    padding: ${globalToken.space[10]} ${globalToken.space[6]};
    @media (max-width: 767px) {
        & {
            padding: ${globalToken.space[10]} ${globalToken.space[4]};
        }
    }
`;

export const demo = css`
    padding: ${globalToken.space[10]} ${globalToken.space[6]};
    & {
        container: preview-settings / inline-size;
        position:relative;
        scroll-margin-top:64px;
    }
    &[aria-busy] {
        min-height: 52rem;
    }
    @media (max-width: 959px) {
        &[aria-busy] {
            min-height: 112rem;
        }
    }
    @media (max-width: 767px) {
        & {
            padding: ${globalToken.space[10]} ${globalToken.space[4]};
        }
    }
`;

export const sectionHeading = css`
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: ${token.space["group-gap"]};
    margin-bottom: ${globalToken.space[6]};
    & > div:first-child {
        min-width: 0;
    }
    & h2 {
        margin-top: ${token.space["component-gap"]};
        font-size: ${token.typography.headline.large["font-size"]};
        line-height: ${token.typography.headline.large["line-height"]};
        letter-spacing: 0;
        font-weight: ${token.typography.headline.large["font-weight"]};
        text-wrap: balance;
    }
    @media (max-width: 959px) {
        & {
            align-items: start;
            flex-direction: column;
        }
    }
    @media (max-width: 767px) {
        & h2 {
            font-size: ${token.typography.headline.small["font-size"]};
        }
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

export const demoHeading = css`
    @media (max-width: 959px) {
        & {
            align-items: start;
            flex-direction: column;
        }
    }
`;

export const titleGroup = css`
    @media (max-width: 767px) {
        & .crab-home-lead {
            font-size: ${token.typography.body.large["font-size"]};
            line-height: ${token.typography.body.large["line-height"]};
        }
    }
`;

export const actions = css`
    @media (max-width: 359px) {
        & {
            width: 100%;
        }
        & > a {
            width: 100%;
        }
    }
`;
