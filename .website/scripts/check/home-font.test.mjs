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
assert.ok(result.includes("Alpha 预览版"));
assert.ok(result.includes('href="/docs/guides/getting-started"'));
assert.ok(result.includes('href="/docs/learn/components"'));

const runtime = ["demoRuntime.1234abcd.js"];
const page = preloadDemo(html, runtime, "rc-button", "docs/demos/appearance.demo.tsx");
assert.match(page, /as="script" href="\/docs\/demoRuntime.1234abcd.js"/);
assert.match(page, /as="fetch" crossorigin href="\/docs\/federated-demos\/ac\/lock.json"/);
assert.equal(preloadDemo(page, runtime, "rc-button", "docs/demos/basic.demo.tsx"), page);
assert.equal(preloadDemo(html, runtime, "rc-pdf-editor", "docs/demos/basic.demo.tsx"), html);
