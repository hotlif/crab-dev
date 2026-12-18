import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildDemoRemote, publishDelivery } from "../federation/build.mjs";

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
    const lock = await publishDelivery(outdir, previous);
    assert.equal(lock.manifestText, first);
    const { brotliDecompressSync, gunzipSync } = await import("node:zlib");
    const published = path.join(previous, lock.buildId, "wake-federation.json");
    assert.equal(brotliDecompressSync(await readFile(published + ".br")).toString(), first);
    assert.equal(gunzipSync(await readFile(published + ".gz")).toString(), first);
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

test("demo preloading respects data saver, slow networks and scroll speed", async () => {
    const { demoMargin } = await import("../../docs/site/demoDelivery.mjs");
    assert.equal(demoMargin({ saveData: true }, true), 0);
    assert.equal(demoMargin({ effectiveType: "2g" }, false), 0);
    assert.equal(demoMargin(undefined, false), 300);
    assert.ok(demoMargin(undefined, true) > demoMargin(undefined, false));
    assert.ok(demoMargin({ effectiveType: "3g" }, true) < demoMargin(undefined, true));
});

test("menu intent ignores flyovers, shares a warmed group and retries failures", async t => {
    const { createDemoIntent } = await import("../../docs/site/demoDelivery.mjs");
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const calls = [];
    const intent = createDemoIntent(async key => {
        calls.push(key);
        if (calls.length === 1) throw Error("offline");
    });
    intent.schedule("ac");
    intent.cancel();
    t.mock.timers.tick(250);
    assert.deepEqual(calls, []);
    intent.schedule("di");
    t.mock.timers.tick(250);
    await Promise.resolve();
    intent.schedule("di");
    t.mock.timers.tick(250);
    intent.schedule("di");
    t.mock.timers.tick(250);
    assert.deepEqual(calls, ["di", "di"]);
});

test("idle demo downloads cancel on navigation and avoid hidden or metered pages", async () => {
    const { scheduleDemoAssets } = await import("../../docs/site/demoDelivery.mjs");
    let queued;
    let runs = 0;
    const env = {
        navigator: { connection: {} }, document: { hidden: false },
        requestIdleCallback(fn) { queued = fn; return 1; },
        cancelIdleCallback() { queued = undefined; },
    };
    const schedule = () => scheduleDemoAssets(env, () => runs++);
    schedule()();
    assert.equal(queued, undefined);
    schedule();
    env.document.hidden = true;
    queued();
    assert.equal(runs, 0);
    env.document.hidden = false;
    for (const connection of [{ saveData: true }, { effectiveType: "2g" }, { effectiveType: "3g" }]) {
        queued = undefined;
        env.navigator.connection = connection;
        schedule();
        assert.equal(queued, undefined);
    }
    env.navigator.connection = {};
    schedule();
    queued();
    assert.equal(runs, 1);
});
