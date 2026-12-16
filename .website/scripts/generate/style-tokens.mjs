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
const token = {
    ...pick(semantic, "font", "motion", "radius", "shape", "size", "space", "state", "z-index"),
    navigation: pick(semantic.navigation, "item"),
    color: {
        ...pick(color, "background", "border", "brand", "focus", "secondary", "selection", "surface", "text"),
        feedback: pick(color.feedback, "success", "warning"),
    },
    typography: {
        ...pick(typography, "body", "caption", "headline", "label"),
        title: pick(typography.title, "large", "medium"),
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
