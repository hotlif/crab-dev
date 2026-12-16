import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { loadLibraryManifest } from "../../../scripts/library-manifest.mjs";
import { GENERATED_MARKER, serialize } from "./format.mjs";
import { emitGeneratedFile } from "./generated-files.mjs";

export async function measureComponent(directory, cssExport) {
    const esm = path.join(directory, "esm");
    const files = (await readdir(esm, { recursive: true }))
        .filter(file => file.endsWith(".mjs")).sort();
    if (!files.includes("index.mjs")) throw new Error(`缺少 ${esm}/index.mjs，请先运行 yarn build:library`);
    const modules = await Promise.all(files.map(file => readFile(path.join(esm, file), "utf8")));
    const jsBytes = gzipSync(modules.join("\n")).length;
    return jsBytes + (cssExport ? gzipSync(await readFile(path.join(directory, cssExport))).length : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { generateStyleTokens } = await import("./style-tokens.mjs");
    await generateStyleTokens();
    const { packages } = await loadLibraryManifest();
    const sizes = {};
    for (const { slug, directory, packageJson } of packages) {
        sizes[slug] = await measureComponent(directory, packageJson.exports["./css/index.css"]);
    }
    await emitGeneratedFile(fileURLToPath(new URL("../../docs/_build/component-sizes.mjs", import.meta.url)),
        `// ${GENERATED_MARKER}\nexport const componentGzipBytes = ${serialize(sizes)};\n`, []);
}
