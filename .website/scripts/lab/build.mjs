import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { bundle } from "@crab-dev/wake";

// Keep the lab independent of the docs shell and its generated navigation.
const root = new URL("../../", import.meta.url);
const source = new URL("docs/site/design/lab/", root);
const output = new URL(".tmp/crab-lab/", root);
await mkdir(output, { recursive: true });
const entry = new URL("lab.js", output);
const result = await bundle({
    cwd: fileURLToPath(root), entry: fileURLToPath(new URL("main.tsx", source)),
    outfile: fileURLToPath(entry), platform: "browser", format: "iife", minify: true,
});
for (const issue of result.diagnostics) {
    if (issue.severity === "error") throw new Error(issue.message);
}

// Wake's library entries publish styles separately. Include each public stylesheet once.
const sheets = [];
const included = new Set();
async function addStyles(name) {
    if (included.has(name)) return;
    included.add(name);
    const directory = new URL("../components/" + name + "/", root);
    const pkg = JSON.parse(await readFile(new URL("package.json", directory), "utf8"));
    for (const dependency of Object.keys(pkg.dependencies ?? {})) {
        if (dependency.startsWith("@crab-dev/rc-")) await addStyles(dependency.slice("@crab-dev/".length));
    }
    if (pkg.exports?.["./css/index.css"]) sheets.push(await readFile(new URL("css/index.css", directory), "utf8"));
}
for (const name of ["theme", "config-provider", "card", "dialog", "button", "line-edit", "select",
    "checkbox", "radio", "slider", "switch", "tag", "dropdown-container"]) await addStyles("rc-" + name);
for (const file of ["lab.css", "compare.css", "designs.css", "study.css", "finish.css"]) sheets.push(await readFile(new URL(file, source), "utf8"));
const script = (await readFile(entry, "utf8")).replaceAll("</script", "<\\/script");
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Crab UI · Design Lab</title><style>${sheets.join("\n")}</style></head>
<body><div id="app"></div><script>${script}</script></body></html>`;
await writeFile(new URL("index.html", output), html);
console.log("Built", fileURLToPath(new URL("index.html", output)));
