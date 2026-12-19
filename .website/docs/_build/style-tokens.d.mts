import type semantic from "@crab-dev/rc-token-semantic";
import type palette from "@crab-dev/rc-token-global";

type Semantic = typeof semantic;
type Palette = typeof palette;

type Color = Semantic["color"];
type Typography = Semantic["typography"];
type Metrics<T extends { "font-size": string; "line-height": string }> = Pick<T, "font-size" | "line-height">;

export declare const token: Pick<Semantic, "font" | "radius" | "space" | "state" | "z-index"> & {
    motion: Pick<Semantic["motion"], "interaction" | "spatial" | "effects">;
    shape: Pick<Semantic["shape"], "card" | "control" | "overlay">;
    size: Pick<Semantic["size"], "control" | "navigation" | "touch-target" | "32" | "36" | "40" | "48">;
    navigation: Pick<Semantic["navigation"], "item">;
    color: {
        background: Pick<Color["background"], "surface" | "elevated" | "hover-subtle" | "selected">;
        border: Pick<Color["border"], "default" | "subtle">;
        brand: Pick<Color["brand"], "primary">;
        focus: Pick<Color["focus"], "ring">;
        secondary: Pick<Color["secondary"], "container">;
        selection: Pick<Color["selection"], "foreground">;
        surface: Pick<Color["surface"], "canvas" | "content" | "container" | "low">;
        text: Pick<Color["text"], "primary" | "secondary" | "tertiary" | "on-brand" | "link">;
        feedback: { [K in "success" | "warning"]: Pick<Color["feedback"][K], "text" | "background"> };
    };
    typography: {
        body: Pick<Typography["body"], "font-family" | "line-height"> & { large: Metrics<Typography["body"]["large"]> };
        caption: Pick<Typography["caption"], "line-height">;
        headline: {
            large: Metrics<Typography["headline"]["large"]>;
            medium: Pick<Typography["headline"]["medium"], "font-size" | "font-weight" | "line-height">;
            small: Metrics<Typography["headline"]["small"]>;
        };
        label: {
            large: Metrics<Typography["label"]["large"]>;
            medium: Pick<Typography["label"]["medium"], "font-size">;
        };
        title: {
            large: { emphasized: Pick<Typography["title"]["large"]["emphasized"], "font-weight"> };
            medium: Metrics<Typography["title"]["medium"]>;
        };
    };
};
export declare const globalToken: Pick<Palette, "space" | "white"> & {
    font: { family: Pick<Palette["font"]["family"], "mono"> };
};
