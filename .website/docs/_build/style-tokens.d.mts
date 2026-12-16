import type semantic from "@crab-dev/rc-token-semantic";
import type palette from "@crab-dev/rc-token-global";

type Semantic = typeof semantic;
type Palette = typeof palette;

export declare const token: Pick<Semantic,
    "font" | "motion" | "radius" | "shape" | "size" | "space" | "state" | "z-index"
> & {
    navigation: Pick<Semantic["navigation"], "item">;
    color: Pick<Semantic["color"],
        "background" | "border" | "brand" | "focus" | "secondary" | "selection" | "surface" | "text"
    > & { feedback: Pick<Semantic["color"]["feedback"], "success" | "warning"> };
    typography: Pick<Semantic["typography"], "body" | "caption" | "headline" | "label">
        & { title: Pick<Semantic["typography"]["title"], "large" | "medium"> };
};
export declare const globalToken: Pick<Palette, "space" | "white"> & {
    font: { family: Pick<Palette["font"]["family"], "mono"> };
};
