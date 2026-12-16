import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildDemoRemote } from "../federation/build.mjs";

test("repeat demo builds publish only the isolated remote and skip the site's public tree", async (t) => {
    const root = await mkdtemp(path.join(tmpdir(), "crab-remote-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const source = path.join(root, "scripts/federation");
    const previous = path.join(root, "public/federated-demos");
    await Promise.all([mkdir(source, { recursive: true }), mkdir(path.join(root, ".tmp")), mkdir(previous, { recursive: true })]);
    await Promise.all([
        writeFile(path.join(root, "wake.config.toml"), '[html]\ntemplate = "missing.html"\n'),
        writeFile(path.join(source, "entry.ts"), "export {};"),
        writeFile(path.join(root, ".tmp/demo-ac.tsx"), "const demo: { mount(): void; update(): void; unmount(): void } = { mount() {}, update() {}, unmount() {} }; export default demo;"),
        writeFile(path.join(previous, "lock.json"), "previous release"),
    ]);
    const outdir = await buildDemoRemote(root, "ac");
    const manifestPath = path.join(outdir, "wake-federation.json");
    const first = await readFile(manifestPath, "utf8");
    const { mode, scope, shadow } = JSON.parse(first).exposes["./demo"];
    assert.deepEqual({ mode, scope, shadow }, { mode: "isolated", scope: "docs-demos", shadow: "open" });

    await writeFile(path.join(previous, "new.js"), "throw Error('public assets must not enter the remote')");
    assert.equal(await buildDemoRemote(root, "ac"), outdir);
    assert.equal(await readFile(manifestPath, "utf8"), first);
    const entries = await readdir(outdir);
    for (const name of ["index.html", "bundle.js", "federated-demos"]) assert.equal(entries.includes(name), false, name);
});

test("同组件的示例共用发布组，不同组独立加载", async () => {
    const { demoGroup } = await import("../../docs/site/demoDelivery.mjs");
    assert.equal(demoGroup("rc-button/docs/demos/a.demo.tsx"), demoGroup("rc-button/docs/demos/z.demo.tsx"));
    assert.notEqual(demoGroup("rc-button"), demoGroup("rc-table"));
});

test("运行时与发布信息并行读取，同组共享请求，失败后可以重试", async () => {
    const { createDemoLoader } = await import("../../docs/site/demoDelivery.mjs");
    const calls = [];
    const load = createDemoLoader(async () => {
        calls.push("runtime");
        return { registerDemo: (_, lock) => lock };
    }, async () => {
        calls.push("lock");
        return new Response("{}", { status: calls.length === 2 ? 503 : 200 });
    });
    const first = load("/a/lock.json");
    assert.equal(load("/a/lock.json"), first);
    assert.deepEqual(calls, ["runtime", "lock"]);
    await assert.rejects(first, /发布信息/);
    await load("/a/lock.json");
    await load("/b/lock.json");
    assert.equal(calls.filter(value => value === "lock").length, 3);
});
