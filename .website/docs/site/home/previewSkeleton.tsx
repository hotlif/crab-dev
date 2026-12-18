import { css } from "@crab-dev/css";
import { token } from "../../_build/style-tokens.mjs";
import { block } from "../ui/loading.js";

const columns = css`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    padding: 24px;
    background: ${token.color.surface.low};
    border-radius: 12px;
    & > div {
        display: grid;
        gap: 24px;
        align-content: start;
        padding: 16px;
        background: ${token.color.background.elevated};
        border-radius: 12px;
        min-width: 0;
    }
    @media (max-width: 1199px) {
        & { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 767px) {
        & { grid-template-columns: minmax(0, 1fr); padding: 12px; }
    }
`;

const row = css`
    display: flex;
    gap: 8px;
`;

export function PreviewCards() {
    return <div className={columns} aria-hidden="true">
        <div>
            {block("40%", "1.25rem")}
            {block("25%")}{block("100%", "40px")}
            {block("30%")}{block("100%", "40px")}
            {block("25%")}{block("100%", "40px")}
            {block("100%", "40px", "button")}
            {block("100%", "8rem")}
        </div>
        <div>
            {block("40%", "1.25rem")}
            <div className={row}>{block("36px", "36px", "avatar")}{block("36px", "36px", "avatar")}{block("36px", "36px", "avatar")}</div>
            {block("80%", "1rem", "text", 5)}
            {block("100%", "6rem")}
        </div>
        <div>
            {block("100%", "8rem")}{block("68%", "1.5rem")}
            {block("100%", "40px", "button")}{block("100%", "40px", "button")}
            {block("100%", "10rem")}
        </div>
    </div>;
}
