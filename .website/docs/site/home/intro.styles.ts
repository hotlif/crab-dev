import { css } from "@crab-dev/css";
import { token, globalToken } from "../../_build/style-tokens.mjs";

export const titleGroup = css`
    & .crab-home-eyebrow {
        font-size: ${token.font.size.caption};
        line-height: 1.5;
        font-weight: ${token.font.weight.label};
        color: ${token.color.text.link};
    }
    & {
        display: grid;
        min-width: 0;
        justify-items: start;
        gap: ${globalToken.space[4]};
    }
    & .crab-home-eyebrow {
        display: flex;
        align-items: center;
        gap: ${globalToken.space[2]};
        font-size: ${token.font.size.body};
        font-weight: ${token.font.weight.strong};
    }
    & .crab-home-eyebrow::before {
        content: "";
        width: ${globalToken.space[6]};
        height: 3px;
        background: currentColor;
    }
    & .crab-home-headline {
        font-size: clamp(1.5rem, 2.35vw, 2rem);
        line-height: 1.35;
        font-weight: ${token.font.weight.strong};
        letter-spacing: -.035em;
        text-wrap: balance;
    }
    & .crab-home-lead {
        max-width: 28em;
        font-size: ${token.typography.body.large["font-size"]};
        line-height: 1.8;
        color: ${token.color.text.secondary};
        text-wrap: pretty;
    }
    @media (max-width: 599px) {
        & {
            gap: ${globalToken.space[3]};
        }
    }
`;

export const hero = css`
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: ${globalToken.space[8]};
    padding-block: ${globalToken.space[6]} ${globalToken.space[12]};
    align-items: center;
    border-bottom: 1px solid ${token.color.border.subtle};
    @container (min-width: 900px) {
        & {
            grid-template-columns: minmax(0,1fr) minmax(0,1.12fr);
            gap: ${globalToken.space[10]};
            padding-block: ${globalToken.space[8]} ${globalToken.space[12]};
        }
    }
    @media (max-width: 599px) {
        & {
            padding-block: ${globalToken.space[4]} ${globalToken.space[8]};
            gap: ${globalToken.space[5]};
        }
    }
`;

export const intro = css`
    display: grid;
    min-width: 0;
    justify-items: start;
    gap: ${globalToken.space[6]};
    & h1 {
        font-size: clamp(3.75rem, 6.7vw, 5.75rem);
        line-height: 1.02;
        font-weight: ${token.font.weight.strong};
        letter-spacing: -.045em;
    }
    & h1::after {
        content: "";
        display: inline-block;
        width: .135em;
        height: .135em;
        margin-inline-start: .07em;
        border-radius: .03em;
        background: ${token.color.brand.primary};
    }
    @media (max-width: 599px) {
        & {
            gap: ${globalToken.space[4]};
        }
    }
`;

export const introActions = css`
    display: grid;
    min-width: 0;
    justify-items: start;
    gap: ${globalToken.space[4]};
    @media (max-width: 599px) {
        & {
            gap: ${globalToken.space[3]};
        }
    }
`;

export const actions = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${globalToken.space[3]};
    & > a {
        min-height: ${token.size[48]};
        padding-inline: ${globalToken.space[6]};
        font-size: ${token.font.size.body};
    }
`;

export const quickLinks = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${globalToken.space[3]};
    & a {
        min-height: ${token.size[40]};
        color: ${token.color.text.secondary};
        padding-inline: ${globalToken.space[2]};
    }
`;

export const stage = css`
    min-width: 0;
`;

export const stageLoading = css`
    min-height:calc(408px + 3.75rem);
    align-items:center;
    &[aria-busy=true] {
        grid-template-rows:38px 1fr;
    }
    &[aria-busy=true]::before {
        content:"";
        width:min(72%, 270px);
        height:38px;
        align-self:start;
        border-radius:12px;
        background:color-mix(in srgb, currentColor 7%, transparent);
    }
    &[aria-busy=true]::after {
        content:"";
        width:min(42%, 180px);
        height:96px;
        border-radius:12px;
        color:color-mix(in srgb, ${token.color.brand.primary} 9%, transparent);
        background:currentColor;
        box-shadow:-74px -80px 0 -20px, 76px -92px 0 -28px, 72px 80px 0 -18px, -60px 90px 0 -30px;
        transform:rotate(-5deg);
    }
    @media (max-width:599px) {
        & {
            min-height:calc(408px + 3rem);
        }
    }
`;

export const examples = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${globalToken.space[3]};
    align-items: center;
    font-size: ${token.font.size.body};
    color: ${token.color.text.secondary};
    & a {
        color: ${token.color.text.link};
        text-decoration: underline;
        text-underline-offset: .25em;
    }
    & a:hover {
        color: ${token.color.brand.primary};
    }
    @media (max-width: 479px) {
        & span {
            flex-basis: 100%;
        }
    }
`;
