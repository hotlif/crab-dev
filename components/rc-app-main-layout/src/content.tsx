import type { Component, HTMLAttributes } from "@crab-dev/aot-dom";
import { cx, css } from "@crab-dev/css";
import token from "./token.js";
import type { ContentLandmark } from "./types.js";

const contentStyle = css`
    flex: 1;
    min-width: 0;
    overflow-y: auto;
    background-color: ${token.content["background-color"]};
`;

interface ContentProps extends Omit<HTMLAttributes<HTMLElement>, "role" | "aria-label"> {
    landmark?: ContentLandmark;
}

const Content: Component<ContentProps> = ({
    className,
    children,
    landmark,
    ...restProps
}) => {
    const main = <main className={cx.call(undefined, contentStyle, className)} {...restProps}
        role="main" aria-label={landmark?.["aria-label"]}>{children}</main>;
    const region = <section className={cx.call(undefined, contentStyle, className)} {...restProps}
        role="region" aria-label={landmark?.["aria-label"]}>{children}</section>;
    return () => landmark?.role === "region" ? region : main;
}

export default Content;

