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
    await Promise.all([mkdir(source, { recursive: true }), mkdir(previous, { recursive: true })]);
    await Promise.all([
        writeFile(path.join(root, "wake.config.toml"), '[html]\ntemplate = "missing.html"\n'),
        writeFile(path.join(source, "entry.ts"), "export {};"),
        writeFile(path.join(source, "demo.tsx"), "const demo: { mount(): void; update(): void; unmount(): void } = { mount() {}, update() {}, unmount() {} }; export default demo;"),
        writeFile(path.join(previous, "lock.json"), "previous release"),
    ]);
    const outdir = await buildDemoRemote(root);
    const manifestPath = path.join(outdir, "wake-federation.json");
    const first = await readFile(manifestPath, "utf8");
    const { mode, scope, shadow } = JSON.parse(first).exposes["./demo"];
    assert.deepEqual({ mode, scope, shadow }, { mode: "isolated", scope: "docs-demos", shadow: "open" });

    await writeFile(path.join(previous, "new.js"), "throw Error('public assets must not enter the remote')");
    assert.equal(await buildDemoRemote(root), outdir);
    assert.equal(await readFile(manifestPath, "utf8"), first);
    const entries = await readdir(outdir);
    for (const name of ["index.html", "bundle.js", "federated-demos"]) assert.equal(entries.includes(name), false, name);
});
