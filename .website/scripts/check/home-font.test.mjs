import assert from "node:assert/strict";
import { preloadDemo, preloadHomeFont } from "../preload-home-font.mjs";

const html = '<head><link rel="stylesheet" href="/docs/styles.abcdef.css"></head>';
assert.throws(() => preloadHomeFont(html), /body/);
const result = preloadHomeFont(html + '<body><div id="root"></div></body>');
assert.ok(result.includes('<link rel="preload" as="font" type="font/woff2" crossorigin href="/docs/fonts/roboto-core.woff2">'));
assert.equal(preloadHomeFont(result), result);
assert.throws(() => preloadHomeFont("<head></head>"), /stylesheet/);

assert.match(result, /<style[^>]*data-home-critical/);
assert.match(result, /<h1>Crab UI<\/h1>/);
assert.ok(result.indexOf('<h1>') < result.indexOf('<link rel="stylesheet"'));
assert.ok(result.includes('href="/docs/styles.abcdef.css"'));

const files = ["heroPreview.abcdef12.js", "heroPreview.1234abcd.css", "formControls.3456abcd.js"];
const preview = preloadHomeFont(html + "<body></body>", files);
assert.ok(preview.indexOf("first-contentful-paint") > preview.indexOf("intro.hidden = false"));
assert.ok(preview.includes("heroPreview.abcdef12.js"));
assert.ok(preview.includes("heroPreview.1234abcd.css"));
assert.ok(!preview.includes("formControls"));
assert.ok(!preloadHomeFont(html + "<body></body>", [...files, "heroPreview.99999999.js"]).includes("heroPreview."));

assert.match(result, /html:has\(#crab-first-view\[data-dark\]\)/);
assert.ok(!result.includes("Alpha 预览版"));
assert.ok(result.includes('href="/docs/guides/getting-started"'));
assert.ok(result.includes('href="/docs/learn/components"'));

const runtime = ["demoRuntime.1234abcd.js"];
const page = preloadDemo(html, runtime, "rc-button", "docs/demos/appearance.demo.tsx");
assert.match(page, /as="script" href="\/docs\/demoRuntime.1234abcd.js"/);
assert.match(page, /as="fetch" crossorigin href="\/docs\/federated-demos\/ac\/lock.json"/);
assert.equal(preloadDemo(page, runtime, "rc-button", "docs/demos/basic.demo.tsx"), page);
assert.equal(preloadDemo(html, runtime, "rc-pdf-editor", "docs/demos/basic.demo.tsx"), html);

const hinted = preloadDemo(html, runtime, "rc-form", "docs/demos/base.demo.tsx", ["di/sha384-abc/demo.js"]);
assert.ok(hinted.includes('fetchpriority="low" href="/docs/federated-demos/di/sha384-abc/demo.js"'));
assert.equal(preloadDemo(hinted, runtime, "rc-form", "docs/demos/base.demo.tsx", []), hinted);

const { previewAssets } = await import("../federation/preview-assets.mjs");
const entry = '"rc-form/docs/demos/base.demo.tsx":()=>$r.import(3,42)';
const remote = '__wake__.f = { 1: "shared.js", 2: "other.js", 3: "form.js" };\nObject.assign(__wake__.d, { 3: [1] });\nObject.assign(__wake__.s, { 1: ["style.css"] });';
const assets = ["shared.js", "form.js", "other.js", "style.css"].map(file => ({ url: "./container/" + file, size: 1000 }));
const example = "rc-form/docs/demos/base.demo.tsx";
assert.deepEqual(previewAssets(remote, entry, example, assets).map(asset => asset.url).sort(),
    ["./container/form.js", "./container/shared.js", "./container/style.css"]);
assert.deepEqual(previewAssets("", entry, example, assets), []);
assert.deepEqual(previewAssets(remote, entry, "rc-button/docs/demos/base.demo.tsx", assets), []);

const staged = preloadDemo(html, runtime, "rc-form", "docs/demos/base.demo.tsx", [
    "di/build/container/form.js",
]);
assert.ok(staged.includes("first-contentful-paint"));
assert.ok(staged.includes("saveData"));
assert.ok(!staged.includes("wake-federation.json"));
assert.ok(staged.indexOf("form.js") > staged.indexOf("<template"));

const { nextDemoAssets } = await import("../federation/preview-assets.mjs");
const file = (name, size = 2000) => ({ url: "./container/" + name + ".js", size });
const hero = file("base");
const next = file("next");
const shared = file("shared");
const later = file("later");
assert.deepEqual(nextDemoAssets([hero], [[hero, next, shared], [later, shared], [file("large", 400000)]]),
    [shared, next, later]);
assert.deepEqual(nextDemoAssets([hero], [[hero], [file("large", 400000), next]]), []);
assert.equal(nextDemoAssets([], [Array.from({ length: 25 }, (_, i) => file(i))]).length, 0);

// One expensive preview must not crowd out several complete follow-up examples.
assert.deepEqual(nextDemoAssets([hero], [[file("heavy", 327000)], [hero, next], [later]]), [next, later]);
