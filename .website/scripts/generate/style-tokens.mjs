import { fileURLToPath } from "node:url";
import semantic from "@crab-dev/rc-token-semantic";
import global from "@crab-dev/rc-token-global";
import { GENERATED_MARKER } from "./format.mjs";
import { emitGeneratedFile } from "./generated-files.mjs";

// Wake retains defineTokens calls even after CSS extraction. Keep this
// contract limited to the groups used by the docs shell and homepage.
function pick(source, ...keys) {
    return Object.fromEntries(keys.map(key => {
        if (!Object.hasOwn(source, key)) throw new Error(`Unknown style token: ${key}`);
        return [key, source[key]];
    }));
}

const { color, typography } = semantic;
const textMetrics = (style) => pick(style, "font-size", "line-height");
const token = {
    ...pick(semantic, "font", "radius", "space", "state", "z-index"),
    motion: pick(semantic.motion, "interaction", "spatial", "effects"),
    shape: pick(semantic.shape, "card", "control", "overlay"),
    size: pick(semantic.size, "control", "navigation", "touch-target", "32", "36", "40", "48"),
    navigation: pick(semantic.navigation, "item"),
    color: {
        background: pick(color.background, "surface", "elevated", "hover-subtle", "selected"),
        border: pick(color.border, "default", "subtle"),
        brand: pick(color.brand, "primary"),
        focus: pick(color.focus, "ring"),
        secondary: pick(color.secondary, "container"),
        selection: pick(color.selection, "foreground"),
        surface: pick(color.surface, "canvas", "content", "container", "low"),
        text: pick(color.text, "primary", "secondary", "tertiary", "on-brand", "link"),
        feedback: {
            success: pick(color.feedback.success, "text", "background"),
            warning: pick(color.feedback.warning, "text", "background"),
        },
    },
    typography: {
        body: { ...pick(typography.body, "font-family", "line-height"), large: textMetrics(typography.body.large) },
        caption: pick(typography.caption, "line-height"),
        headline: {
            large: textMetrics(typography.headline.large),
            medium: pick(typography.headline.medium, "font-size", "font-weight", "line-height"),
            small: textMetrics(typography.headline.small),
        },
        label: {
            large: textMetrics(typography.label.large),
            medium: pick(typography.label.medium, "font-size"),
        },
        title: {
            large: { emphasized: pick(typography.title.large.emphasized, "font-weight") },
            medium: textMetrics(typography.title.medium),
        },
    },
};
const globalToken = { ...pick(global, "space", "white"), font: { family: pick(global.font.family, "mono") } };

export async function generateStyleTokens() {
    const source = `// ${GENERATED_MARKER}
import { defineTokens } from "@crab-dev/css";
export const token = defineTokens(${JSON.stringify(token)});
export const globalToken = defineTokens(${JSON.stringify(globalToken)});
`;
    await emitGeneratedFile(fileURLToPath(new URL("../../docs/_build/style-tokens.mjs", import.meta.url)), source, []);
}
