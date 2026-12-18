import { createPreviewHints } from "./federation/preview-assets.mjs";
import { readFileSync } from "node:fs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { componentPreviews } from "../docs/_generated/component-previews.ts";
import { demoGroup, isStandaloneDemo } from "../docs/site/demoDelivery.mjs";
import { libraryInventory } from "../docs/_generated/library.ts";
import { designPresentation } from "../docs/site/designPresentation.ts";

const critical = readFileSync(new URL("./home-critical.css", import.meta.url), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};:,])\s*/g, "$1");
const escapeText = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Only hint unambiguous production chunks. The regular lazy import still works
// if a different bundler naming scheme or stale build artifacts are present.
function previewHints(files) {
    const scripts = files.filter(file => /^heroPreview\.[a-f0-9]+\.js$/.test(file));
    const styles = files.filter(file => /^heroPreview\.[a-f0-9]+\.css$/.test(file));
    if (scripts.length !== 1 || styles.length !== 1) return "";
    return `
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) return;
    const paint = new PerformanceObserver(entries => {
        if (!entries.getEntriesByName("first-contentful-paint").length) return;
        paint.disconnect();
        if (!document.getElementById("crab-first-view")) return;
        if (!navigator.connection?.saveData && matchMedia("(min-height: 600px), (min-width: 900px) and (min-height: 300px)").matches) {
            for (const [as, file] of [["script", "${scripts[0]}"], ["style", "${styles[0]}"]]) {
                const link = document.createElement("link");
                link.rel = "preload";
                link.as = as;
                link.fetchPriority = "low";
                link.href = base + file;
                document.head.append(link);
            }
        }
    });
    paint.observe({ type: "paint", buffered: true });`;
}

export function preloadHomeFont(html, files = []) {
    if (html.includes("data-home-critical")) return html;
    const sheet = html.match(/<link rel="stylesheet" href="([^"]+)">/);
    if (!sheet) throw new Error("Missing home stylesheet");
    if (!html.includes("<body>")) throw new Error("Missing home body");
    const prefix = sheet[1].slice(0, sheet[1].lastIndexOf("/") + 1);
    const font = prefix + "fonts/roboto-core.woff2";
    const head = `<link rel="preload" as="font" type="font/woff2" crossorigin href="${font}">
<link rel="preload" as="style" href="${sheet[1]}">
<style data-home-critical>
@font-face { font-family:Roboto; font-weight:100 900; font-display:swap; src:url("${font}") format("woff2"); }
${critical}</style>`;
    // Some servers use index.html for unknown paths. Never show the home title there.
    const intro = `<div id="crab-first-view" hidden><span class="crab-home-eyebrow">${libraryInventory.count} 个组件与工具包</span><h1>Crab UI</h1><p class="crab-home-headline">${escapeText(designPresentation.headline)}</p><p class="crab-home-lead">${escapeText(designPresentation.introduction)}</p>
<nav><a href="${prefix}guides/getting-started">开始使用 →</a><a href="${prefix}learn/components">组件目录</a></nav>
<div role="note"><div><strong>Alpha 预览版</strong>${escapeText(designPresentation.alphaNotice)}</div></div></div>
<script>
(() => {
    const intro = document.getElementById("crab-first-view");
    const base = new URL(document.querySelector('link[as="style"]').href).pathname.replace(/[^/]+$/, "");
    if (location.pathname !== base && location.pathname !== base + "index.html") return intro.remove();
    let theme;
    try { theme = localStorage.getItem("wake-docs-theme"); } catch {}
    if (theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)) intro.setAttribute("data-dark", "");
    intro.hidden = false;${previewHints(files)}
})();
</script>`;
    // Preload in the head. The body stylesheet only blocks the application below the introduction.
    return html.replace(sheet[0], () => head).replace("<body>", () => "<body>\n" + intro + "\n" + sheet[0]);
}

export function preloadDemo(html, files, slug, id, hints = []) {
    if (isStandaloneDemo(slug + "/" + id) || html.includes("data-demo-preload")) return html;
    const scripts = files.filter(file => /^demoRuntime\.[a-f0-9]+\.js$/.test(file));
    const sheet = html.match(/<link rel="stylesheet" href="([^"]+)">/);
    if (!sheet || scripts.length !== 1) return html;
    const prefix = sheet[1].slice(0, sheet[1].lastIndexOf("/") + 1);
    const link = path => `<link rel="preload" as="fetch" crossorigin fetchpriority="low" href="${prefix}federated-demos/${path}">`;
    // The lock embeds the manifest. Let text paint before competing with critical
    // scripts and styles for the remaining connections.
    const deferred = !hints.length ? "" : `<template data-demo-assets>
${hints.map(link).join("\n")}
</template>
<script>
(() => {
    const assets = document.currentScript.previousElementSibling;
    if (navigator.connection?.saveData || !window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) return;
    const page = location.pathname;
    const observer = new PerformanceObserver(entries => {
        if (!entries.getEntriesByName("first-contentful-paint").length) return;
        observer.disconnect();
        if (page === location.pathname) document.head.append(assets.content);
        assets.remove();
    });
    observer.observe({ type: "paint", buffered: true });
})();
</script>`;
    return html.replace("</head>", () => `<link data-demo-preload rel="preload" as="script" href="${prefix}${scripts[0]}">
<link rel="preload" as="fetch" crossorigin href="${prefix}federated-demos/${demoGroup(slug)}/lock.json">
${deferred}
</head>`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const index = resolve(process.argv[2] ?? "docs-dist", "index.html");
    const files = await readdir(dirname(index));
    await writeFile(index, preloadHomeFont(await readFile(index, "utf8"), files));
    const hints = createPreviewHints(dirname(index));
    await Promise.all(Object.entries(componentPreviews).map(async ([slug, preview]) => {
        const page = resolve(dirname(index), "components", slug, "index.html");
        const html = await readFile(page, "utf8");
        const updated = preloadDemo(html, files, slug, preview.id, await hints(slug, preview));
        if (updated !== html) await writeFile(page, updated);
    }));
}
