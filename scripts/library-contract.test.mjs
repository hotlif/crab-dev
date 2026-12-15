import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, mkdir, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { join, posix } from "node:path";
import { extractPackageImports, findDependencyCycle, inspectPackage, libraryBuildGraph, packageName } from "./library-graph.mjs";
import { createTurboConfig } from "./generate-library-tasks.mjs";
import { validateReleaseEvent } from "./check-release.mjs";
import { resolveYarnEntry, runYarn } from "./package-manager.mjs";
import { buildEnvironment } from "./build-library.mjs";
import { packageBuildGroups } from "./ci-build-groups.mjs";
import { generatedContentChanges, generatedLibraryPaths } from "./check-generated.mjs";
import { exportTargets, publishedRuntimeProblems, verifyTarget } from "./check-exports.mjs";
import { consumerManifest, offlineConsumerEnvironment } from "./check-consumer.mjs";
import { validateAotDomPeers, validateLibrary } from "./check-library.mjs";
import { requiredAotDomPeers } from "./aot-dom-peer-contract.mjs";
import { validateDesignVerification } from "./design-verification.mjs";
import { readWorkspaceManifests, requiredCheckScripts, validateWakeToolchain } from "./check-commands.mjs";
import { requiredCheckPlan, requiredCheckShard, requiredTestArgs } from "./check-required.mjs";
import { waitForOwnDevTools } from "./published-browser-readiness.mjs";
import { projectCheckGroup, repositoryCheckPlan, repositoryProjectCheckPlan, workspaceCheckPlan } from "./check-plan.mjs";
import { libraryMetadataOutputs } from "./generate-library-metadata.mjs";
import { loadLibraryManifest, readLibraryMetadata, repositoryRoot } from "./library-manifest.mjs";

test("all component workspaces share a single stable version and exact internal dependencies", async () => {
    const packages = (await loadLibraryManifest()).packages;
    const versions = new Set(packages.map(entry => entry.packageJson.version));
    assert.equal(versions.size, 1, "Component versions must move together");
    const config = JSON.parse(await readFile(join(repositoryRoot, ".changeset/config.json"), "utf8"));
    assert.deepEqual(config.fixed, [["@crab-dev/rc-*"]]);
    const names = new Set(packages.map(entry => entry.name));
    for (const { packageJson: pkg } of packages) {
        for (const field of ["dependencies", "optionalDependencies", "peerDependencies", "devDependencies"]) {
            for (const [name, range] of Object.entries(pkg[field] ?? {})) {
                if (names.has(name)) assert.equal(range, "workspace:*", pkg.name + " -> " + name);
            }
        }
    }
});

test("component release guards reject split versions, ranged internal edges and skipped components", async () => {
    const { assertComponentVersions } = await import("./component-versions.mjs");
    const library = (version, range = "workspace:*") => [
        { name: "@crab-dev/rc-button", version, dependencies: { "@crab-dev/rc-spin": range } },
        { name: "@crab-dev/rc-spin", version },
        { name: "@crab-dev/standards-typescript-preset", version: "0.1.0" },
    ];
    const config = { fixed: [["@crab-dev/rc-*"]], ignore: [] };
    assert.doesNotThrow(() => assertComponentVersions(library("2.0.0"), config));
    for (const version of ["2.0.0", "3.0.0"]) {
        assert.throws(() => assertComponentVersions(library(version), config, { publishing: true }), /3\.0\.1/);
    }
    assert.doesNotThrow(() => assertComponentVersions(library("3.0.1"), config, { publishing: true }));
    const mixed = library("3.0.1");
    mixed[1].version = "3.0.2";
    assert.throws(() => assertComponentVersions(mixed, config), /rc-spin/);
    assert.throws(() => assertComponentVersions(library("3.0.1", "workspace:^"), config), /workspace:\*/);
    assert.throws(() => assertComponentVersions(library("3.0.1"), { ...config, fixed: [] }), /fixed/);
    assert.throws(() => assertComponentVersions(library("3.0.1"), { ...config, ignore: ["@crab-dev/rc-spin"] }), /ignore/);
});

test("Changesets promotes the first major to 3.0.1 and then versions every component on a single change", async () => {
    const { componentReleasePlan } = await import("./version-packages.mjs");
    const { getPackages } = await import("@manypkg/get-packages");
    const { readConfig } = await import("@changesets/config");
    const packages = await getPackages(repositoryRoot);
    const { config } = await readConfig(repositoryRoot, packages);
    const names = (await loadLibraryManifest()).packages.map(pkg => pkg.name).sort();
    for (const [version, type, target] of [
        ["2.0.0", "major", "3.0.1"], ["3.0.1", "patch", "3.0.2"],
        ["3.0.1", "minor", "3.1.0"], ["3.0.1", "major", "4.0.0"],
    ]) {
        for (const { packageJson } of packages.packages) if (names.includes(packageJson.name)) packageJson.version = version;
        const changesets = [{ id: "example", summary: "Example", releases: [{ name: "@crab-dev/rc-button", type }] }];
        const plan = componentReleasePlan(changesets, packages, config);
        const updates = plan.releases.filter(release => release.type !== "none");
        assert.deepEqual(updates.map(item => item.name).sort(), names);
        assert.deepEqual([...new Set(updates.map(item => item.newVersion))], [target]);
    }
});

// Remove the Yarn core patch when the SDK supports tar 8's async entry iterator upstream.
test("the editor SDK's Yarn core extracts compressed packages with the resolved tar version", async () => {
    const sdk = createRequire(createRequire(import.meta.url).resolve("@yarnpkg/sdks"));
    const core = createRequire(sdk.resolve("@yarnpkg/core"));
    const { tgzUtils } = sdk("@yarnpkg/core");
    const { JailFS, npath } = core("@yarnpkg/fslib");
    // A portable .tgz containing package/index.js, independent of the installed tar writer.
    const archive = Buffer.from(
        "H4sIAAAAAAAA/ytITM5OTE/Vz8xLSa3QyypmoAEwMDAwMzFRwCYOBkZGCmji5mam5goMBrRwDDooLS5JLGIwoNguiFcU4PQQAakVBflFJQopqWmJpTklCiZG1gPtolEwCkbBKBgF9AAAqoK5zAAIAAA=",
        "base64",
    );
    const directory = await mkdtemp(join(tmpdir(), "crab-sdk-"));
    try {
        const target = new JailFS(npath.toPortablePath(directory));
        await tgzUtils.extractArchiveTo(archive, target, { stripComponents: 1 });
        assert.equal(await readFile(join(directory, "index.js"), "utf8"), "export default 42;");
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});

test('offline consumer isolation preserves parent PR hardening and rejects workspace loader inheritance', () => {
    const parent = { YARN_ENABLE_HARDENED_MODE: 'true', YARN_ENABLE_NETWORK: 'true',
        NODE_OPTIONS: '--require ./.pnp.cjs', NODE_PATH: '/workspace', WAKE_NATIVE_PATH: '/native', WAKE_TEST_HOST_PATH: '/host', CI: 'true' };
    const before = { ...parent };
    const child = offlineConsumerEnvironment(parent);
    assert.equal(child.YARN_ENABLE_NETWORK, 'false');
    assert.equal(child.YARN_ENABLE_HARDENED_MODE, 'false');
    assert.ok(!('NODE_OPTIONS' in child));
    assert.ok(!('NODE_PATH' in child));
    assert.ok(!('WAKE_NATIVE_PATH' in child));
    assert.ok(!('WAKE_TEST_HOST_PATH' in child));
    assert.equal(child.CI, 'true');
    assert.deepEqual(parent, before);
    assert.equal(offlineConsumerEnvironment({}).YARN_ENABLE_NETWORK, 'false');
});

test("the independent consumer pins AOT DOM and carries only local runtime archives", async () => {
    const directory = await mkdtemp(join(tmpdir(), "crab-consumer-"));
    try {
        const root = { packageManager: "yarn@4.18.0", devDependencies: { [runtime]: release, typescript: "7.0.2" } };
        const components = { button: "file:./packages/button.tgz" };
        const registry = await consumerManifest(root, components, directory, directory);
        assert.deepEqual(registry.dependencies, { ...components, typescript: "7.0.2", [runtime]: release });
        assert.deepEqual(registry.resolutions, components);
        await mkdir(join(directory, "packages"));
        for (const archive of ["dom.tgz", "css.tgz"]) await writeFile(join(directory, archive), archive);
        const resolutions = { [runtime]: "file:./dom.tgz", "@crab-dev/css": "file:./css.tgz", "@crab-dev/wake": "file:./ignored.tgz" };
        const local = await consumerManifest({ ...root, resolutions }, components, directory, directory);
        assert.deepEqual(local.resolutions, { ...components, [runtime]: "file:./packages/dom.tgz", "@crab-dev/css": "file:./packages/css.tgz" });
        for (const archive of ["dom.tgz", "css.tgz"]) assert.equal(await readFile(join(directory, "packages", archive), "utf8"), archive);
        const portals = { [runtime]: "portal:../wake/npm/aot-dom", "@crab-dev/css": "portal:../wake/npm/css" };
        const packed = [];
        const sibling = await consumerManifest({ ...root, resolutions: portals }, components, directory, directory,
            async (source, archive) => packed.push([source, archive]));
        assert.deepEqual(sibling.resolutions, { ...components,
            [runtime]: "file:./packages/aot-dom.tgz", "@crab-dev/css": "file:./packages/css.tgz" });
        assert.deepEqual(packed, ["aot-dom", "css"].map(name =>
            [join(directory, "..", "wake", "npm", name), join(directory, "packages", name + ".tgz")]));
        assert.deepEqual(components, { button: "file:./packages/button.tgz" });
    } finally { await rm(directory, { recursive: true, force: true }); }
});

test("Wake, AOT DOM and Crab CSS use the exact version pinned by the root workspace", async () => {
    const root = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
    const version = root.devDependencies["@crab-dev/wake"];
    assert.deepEqual(validateWakeToolchain(root, await readWorkspaceManifests()), []);

    assert.ok(validateWakeToolchain({ devDependencies: { "@crab-dev/wake": version } }, []).some(problem => problem.includes("@crab-dev/aot-dom")));
    const mismatchedWorkspace = {
        packageJson: {
            name: "fixture",
            dependencies: { "@crab-dev/css": `^${version}` },
            devDependencies: { "@crab-dev/wake": "^" + version, "@crab-dev/aot-dom": "^" + version },
        },
    };
    assert.deepEqual(validateWakeToolchain(root, [mismatchedWorkspace]), [
        `fixture: @crab-dev/css must be pinned to ${version}.`,
        `fixture: @crab-dev/wake must be pinned to ${version}.`,
        `fixture: @crab-dev/aot-dom must be pinned to ${version}.`,
    ]);
    assert.deepEqual(validateWakeToolchain({ devDependencies: { "@crab-dev/wake": `^${version}` } }, []), [
        "Root devDependencies must pin an exact @crab-dev/wake release.",
    ]);
});

test('declared generated files preserve LF on Windows checkouts', async () => {
    const paths = [...generatedLibraryPaths(await loadLibraryManifest()), 'turbo.json'];
    const attributes = (await readFile(join(repositoryRoot, '.gitattributes'), 'utf8')).split(/\r?\n/).map(line => line.trim().split(/\s+/));
    for (const file of paths) assert.ok(attributes.some(([pattern, ...values]) => values.includes('eol=lf') && posix.matchesGlob(file, pattern.replace(/^\//, ''))), `${file} must preserve generated LF bytes`);
});

test("published runtime rejects relative imports into another package or the documentation environment", async () => {
    const directory = await mkdtemp(join(tmpdir(), "crab-boundary-"));
    try {
        await mkdir(join(directory, "src", "__tests__"), { recursive: true });
        await mkdir(join(directory, "src", ".cache"));
        await writeFile(join(directory, "src", "index.ts"), `export * from "./engine.js"; import "../../.website/runtime.js"; export type { Protocol } from "../../rc-other/src/protocol.js";`);
        await writeFile(join(directory, "src", "__tests__", "engine.test.ts"), 'import "../../../test/fixture.js";');
        await writeFile(join(directory, "src", ".cache", "stale.ts"), 'import "@crab-dev/stale";');
        const facts = await inspectPackage({ directory });
        assert.deepEqual(facts.boundaryImports.map(item => item.specifier).sort(), ["../../.website/runtime.js", "../../rc-other/src/protocol.js"]);
        assert.ok(!facts.productionImports.has("@crab-dev/stale"));
    } finally { await rm(directory, { recursive: true, force: true }); }
});

test("shared verification plans reference real scripts and retain every registered regression", async () => {
    const root = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
    assert.equal(new Set(repositoryCheckPlan).size, repositoryCheckPlan.length);
    assert.ok(!repositoryCheckPlan.includes("check"));
    assert.ok(!repositoryCheckPlan.includes("test:visual"));
    for (const name of repositoryCheckPlan) assert.ok(root.scripts[name], `Missing root script: ${name}`);
    assert.deepEqual(
        [...repositoryProjectCheckPlan, "test", "test:required"].sort(),
        [...repositoryCheckPlan].sort(),
    );
    assert.deepEqual(["source", "library", "docs"].flatMap(projectCheckGroup), repositoryProjectCheckPlan);
    assert.equal(projectCheckGroup("library")[0], "build:library");
    assert.throws(() => projectCheckGroup("unknown"), /--project-group/);
    for (const { packageJson: pkg } of await readWorkspaceManifests()) {
        const plan = workspaceCheckPlan(pkg);
        assert.ok(!plan.some(step => step.args[0] === "run" && step.args[1] === "test:visual"), pkg.name);
        if (pkg.scripts["build:library"]) {
            assert.equal(plan[0].root, true);
            assert.ok(plan[0].args.includes("build:library"));
        }
        for (const name of requiredCheckScripts(pkg)) assert.equal(plan.filter(step => step.args[0] === "run" && step.args[1] === name).length, 1, pkg.name);
    }
});

test("Crab UI is the only library design, including for newly added packages", () => {
    const manifest = readLibraryMetadata();
    assert.deepEqual(manifest.designSystems.map(({ id }) => id), ["crab"]);
    assert.equal(manifest.defaultDesignSystem, "crab");
    const empty = { ...manifest, packages: [] };
    assert.deepEqual(validateLibrary(empty, new Map(), "", new Set()), []);
    const second = { ...manifest.designSystems[0], id: "extra" };
    assert.ok(validateLibrary({ ...empty, designSystems: [...empty.designSystems, second] }, new Map(), "", new Set()).length > 0);
});

test("design registry and selectors follow authored identities instead of a second name table", () => {
    const manifest = readLibraryMetadata();
    const before = libraryMetadataOutputs(manifest);
    manifest.designSystems[0].title = "Updated registry title";
    const after = libraryMetadataOutputs(manifest);
    assert.equal(before.length, 1);
    assert.notEqual(before[0].content, after[0].content);
    assert.ok(after[0].content.includes("Updated registry title"));
    for (const design of manifest.designSystems) assert.ok(after[0].content.includes(`data-crab-design=\\\"${design.id}\\\"`));
});

const browserAlive = () => ({ exitCode: null, signalCode: null, launchError: undefined });
const browserNotExited = new Promise(() => {});

test("own DevTools readiness retries transport/status failures and records the exact endpoint and cause", async () => {
    const trace = {}, targets = [{ type: "page", url: "about:blank" }];
    let attempt = 0;
    const result = await waitForOwnDevTools({ readPort: async () => 65533, processState: browserAlive, processExited: browserNotExited, trace, pollMs: 0,
        fetchImpl: async (endpoint) => {
            assert.equal(endpoint, "http://127.0.0.1:65533/json/list");
            if (++attempt === 1) throw new TypeError("fetch failed", { cause: Object.assign(new Error("connect refused"), { code: "ECONNREFUSED", address: "127.0.0.1", port: 65533 }) });
            if (attempt === 2) return { ok: false, status: 503 };
            return { ok: true, status: 200, json: async () => targets };
        },
    });
    assert.deepEqual(result.targets, targets); assert.equal(result.port, 65533); assert.equal(trace.status, "ready");
    assert.deepEqual(trace.requests.map(request => request.status), [null, 503, 200]);
    assert.equal(trace.requests[0].error.cause.code, "ECONNREFUSED"); assert.equal(trace.requests[0].error.cause.port, 65533);
    assert.equal(trace.timeoutMs, 10000); assert.equal(trace.requests[2].ready, true);
});

test("own DevTools readiness shares one budget across port discovery and a hanging fetch", async () => {
    const trace = {}; let reads = 0, aborted = false;
    await assert.rejects(waitForOwnDevTools({ readPort: async () => ++reads < 2 ? null : 23456, processState: browserAlive, processExited: browserNotExited, trace, timeoutMs: 40, pollMs: 0,
        fetchImpl: async (_, { signal }) => { signal.addEventListener("abort", () => { aborted = true; }); return new Promise(() => {}); },
    }), /Timed out: own Chrome DevTools readiness/);
    assert.equal(trace.status, "failed"); assert.equal(trace.timeoutMs, 40); assert.equal(trace.requests.length, 1); assert.equal(aborted, true);
});

test("own Chrome exit interrupts a pending readiness request without waiting for the startup timeout", async () => {
    const trace = {}; let state = browserAlive(), notifyExit, aborted = false;
    const processExited = new Promise(resolve => { notifyExit = resolve; });
    await assert.rejects(waitForOwnDevTools({ readPort: async () => 23456, processState: () => state, processExited, trace, timeoutMs: 1000,
        fetchImpl: async (_, { signal }) => {
            signal.addEventListener("abort", () => { aborted = true; });
            queueMicrotask(() => { state = { exitCode: 7, signalCode: null }; notifyExit(state); });
            return new Promise(() => {});
        },
    }), /Own Chrome exited before DevTools readiness/);
    assert.equal(trace.processState.exitCode, 7); assert.equal(trace.requests.length, 1); assert.equal(aborted, true); assert.ok(trace.elapsedMs < 1000);
});

test("already exited Chrome refuses before reading or fetching any endpoint", async () => {
    const trace = {};
    await assert.rejects(waitForOwnDevTools({ readPort: () => { throw Error("must not read"); }, fetchImpl: () => { throw Error("must not fetch"); }, processState: () => ({ exitCode: 9, signalCode: null }), processExited: browserNotExited, trace }), /Own Chrome exited before DevTools readiness/);
    assert.deepEqual(trace.requests, []); assert.deepEqual(trace.portReads, []);
});

test("port-file readiness is separate from the unchanged unique blank-page acceptance", async () => {
    const trace = {}; let reads = 0;
    const targets = [{ type: "page", url: "not-blank" }, { type: "page", url: "about:blank" }];
    const result = await waitForOwnDevTools({
        readPort: async () => { if (++reads === 1) throw Object.assign(new Error("not yet created"), { code: "ENOENT" }); return reads === 2 ? NaN : 23456; },
        processState: browserAlive, processExited: browserNotExited, trace, pollMs: 0,
        fetchImpl: async () => ({ ok: true, status: 200, json: async () => targets }),
    });
    assert.equal(trace.portReads.length, 3); assert.equal(trace.portReads[0].error.code, "ENOENT"); assert.equal(trace.portReads[1].port, null);
    assert.strictEqual(result.targets, targets); // Launcher must reject these pages; helper must never select or hide one.
});

test("required workspace checks reject malformed, duplicate, missing and non-test declarations", () => {
    const pkg = { name: "component", scripts: { "test:browser": "wake test --environment browser" } };
    assert.deepEqual(requiredCheckScripts(pkg), []);
    assert.deepEqual(requiredCheckScripts({ ...pkg, crab: { requiredChecks: ["test:browser"] } }), ["test:browser"]);
    for (const requiredChecks of [null, "test:browser", ["test:browser", "test:browser"], ["test:missing"], ["build"], ["test"], ["test:"], [42]]) {
        assert.throws(() => requiredCheckScripts({ ...pkg, crab: { requiredChecks } }));
    }
    assert.throws(() => requiredCheckScripts({ ...pkg, scripts: { "test:browser": " " }, crab: { requiredChecks: ["test:browser"] } }));
});

test("root additional checks derive only from explicit workspace registrations", () => {
    const workspaces = [
        { packageJson: { name: "registered", scripts: { "test:browser": "browser" }, crab: { requiredChecks: ["test:browser"] } } },
        { packageJson: { name: "explicit-only", scripts: { "test:browser": "browser" } } },
        { packageJson: { name: "regular", scripts: { test: "dom" } } },
    ];
    assert.deepEqual(requiredCheckPlan(workspaces), [{ workspace: "registered", task: "test:browser" }]);
    assert.throws(() => requiredCheckPlan([...workspaces, { packageJson: { name: "broken", crab: { requiredChecks: ["test:missing"] } } }]));
});

test("CI build groups cover each library once and consume only local or shared prerequisites", async () => {
    const { tasks } = JSON.parse(await readFile(join(repositoryRoot, "turbo.json"), "utf8"));
    const groups = packageBuildGroups(tasks);
    const manifest = await loadLibraryManifest();
    assert.deepEqual(Object.values(groups).flat().sort(), manifest.packages.map(entry => entry.name).sort());
    assert.ok(groups.shared.includes("@crab-dev/rc-date-picker"));
    for (const packages of Object.values(groups)) {
        assert.ok(packages.length);
        const available = new Set([...groups.shared, ...packages].map(name => `${name}#build:library`));
        for (const name of packages) {
            for (const dep of tasks[`${name}#build:library`].dependsOn) assert.ok(available.has(dep), `${name} needs ${dep}`);
        }
    }
});

test("DatePicker forwards native Wake shards and runs additional registrations once", () => {
    const workspace = "@crab-dev/rc-date-picker";
    const checks = ["test:browser", "test:extra"].map(task => ({ workspace, task }));
    assert.deepEqual(requiredTestArgs(checks, "date-picker", "1/3").map(check => check.args), [["--shard", "1/3"], []]);
    assert.deepEqual(requiredTestArgs(checks, "date-picker", "2/3"), [{ ...checks[0], args: ["--shard", "2/3"] }]);
    assert.throws(() => requiredTestArgs(checks, "1/2", "1/3"), /browser-shard/);
    assert.throws(() => requiredTestArgs(checks, "date-picker", "4/3"), /browser-shard/);
});

test("CI required test shards run each registered check once and keep workspaces together", async () => {
    const checks = requiredCheckPlan(await readWorkspaceManifests());
    const datePicker = "@crab-dev/rc-date-picker";
    const shards = ["date-picker", "1/2", "2/2"].map(shard => requiredCheckShard(checks, shard));
    assert.deepEqual(requiredCheckShard(checks), checks);
    assert.ok(shards.every(shard => shard.length > 0));
    assert.deepEqual(shards[0], checks.filter(({ workspace }) => workspace === datePicker));
    assert.deepEqual(shards.flat().map(({ workspace, task }) => `${workspace} ${task}`).sort(),
        checks.map(({ workspace, task }) => `${workspace} ${task}`).sort());
    assert.equal(shards.reduce((count, shard) => count + new Set(shard.map(({ workspace }) => workspace)).size, 0),
        new Set(checks.map(({ workspace }) => workspace)).size);
    for (const invalid of ["", "0/2", "3/2", "1/0", "1/9007199254740992", "unknown"]) {
        assert.throws(() => requiredCheckShard(checks, invalid), /Expected --shard/);
    }
});

test("workspace discovery follows root declarations and rejects unsupported patterns", async () => {
    const root = await mkdtemp(join(tmpdir(), "crab-workspaces-"));
    try {
        for (const path of ["packages/one", "site", "unused"]) {
            await mkdir(join(root, path), { recursive: true });
            await writeFile(join(root, path, "package.json"), JSON.stringify({ name: path }));
        }
        const writeRoot = (workspaces) => writeFile(join(root, "package.json"), JSON.stringify({ workspaces }));
        await writeRoot(["packages/*", "site", "site"]);
        assert.deepEqual((await readWorkspaceManifests({ root })).map((entry) => entry.path), ["packages/one", "site"]);
        await writeRoot(["packages/**"]);
        await assert.rejects(readWorkspaceManifests({ root }), /Unsupported workspace pattern/);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test("wildcard export targets require matching files within the package", async () => {
    const root = await mkdtemp(join(tmpdir(), "crab-exports-"));
    try {
        await mkdir(join(root, "dist", "nested"), { recursive: true });
        await writeFile(join(root, "dist", "readme.txt"), "unrelated");
        assert.equal(await verifyTarget(root, "./dist/*.js"), false);
        assert.equal(await verifyTarget(root, "./dist/nested*"), false);
        assert.equal(await verifyTarget(root, "../outside/*"), false);
        await writeFile(join(root, "dist", "nested", "entry.js"), "export {};");
        assert.equal(await verifyTarget(root, "./dist/*.js"), true);
        assert.equal(await verifyTarget(root, "./dist/*/entry.js"), true);
        assert.equal(await verifyTarget(root, "./dist/*.css"), false);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test("verified design coverage requires source, artifact, matrix and recorded evidence", () => {
    const coverage = { md3: "verified", macos: "partial", shadcn: "partial" };
    const ids = ["md3", "macos", "shadcn"];
    assert.ok(validateDesignVerification({ designCoverage: coverage, verification: {} }, ids).length > 0);
    const record = {
        source: { kind: "worktree", ref: `sha256:${"a".repeat(64)}` },
        artifactFingerprint: `sha256:${"b".repeat(64)}`,
        matrixScope: { colorModes: ["light", "dark"], sizes: ["medium"], densities: ["comfortable"], directions: ["ltr"], locales: ["zh-CN"], states: ["default", "focus"] },
        evidencePaths: ["review/button/md3.md"],
    };
    assert.deepEqual(validateDesignVerification({ designCoverage: coverage, verification: { md3: record } }, ids), []);
    assert.deepEqual(validateDesignVerification({ designCoverage: coverage, verification: { md3: { ...record, matrixScope: { ...record.matrixScope, sizes: ["xs", "s", "m", "l", "xl"] } } } }, ids), []);
    assert.ok(validateDesignVerification({ designCoverage: coverage, verification: { md3: { ...record, source: { kind: "commit", ref: "" } } } }, ids).length > 0);
    assert.ok(validateDesignVerification({ designCoverage: coverage, verification: { md3: { ...record, artifactFingerprint: "" } } }, ids).length > 0);
    assert.ok(validateDesignVerification({ designCoverage: coverage, verification: { md3: { ...record, matrixScope: {} } } }, ids).length > 0);
    assert.ok(validateDesignVerification({ designCoverage: coverage, verification: { md3: { ...record, evidencePaths: ["../outside.md"] } } }, ids).length > 0);
    assert.ok(validateDesignVerification({ designCoverage: coverage, verification: { macos: record } }, ids).length > 0);
});

test("local generated freshness compares content snapshots independently of uncommitted changes", () => {
    assert.deepEqual(generatedContentChanges(new Map([["token.ts", "same"]]), new Map([["token.ts", "same"]])), []);
    assert.deepEqual(generatedContentChanges(new Map([["token.ts", "old"], ["removed.ts", "hash"]]), new Map([["token.ts", "new"], ["added.ts", "hash"]])), ["added.ts", "removed.ts", "token.ts"]);
});

const runtime = "@crab-dev/aot-dom";
const release = "0.2.0";

test("AOT DOM peer requirements propagate through wrapper components and external runtime dependencies", () => {
    const manifest = { packages: [
        { name: "page", packageJson: { dependencies: { dialog: "workspace:^" } } },
        { name: "dialog", packageJson: { dependencies: { positioning: "1.0.0" } } },
        { name: "button", packageJson: {} },
        { name: "tokens", packageJson: { devDependencies: { [runtime]: release } } },
    ] };
    const facts = new Map(manifest.packages.map(({ name }) => [name, { productionImports: new Set(name === "button" ? [runtime] : []) }]));
    const peers = requiredAotDomPeers(manifest, facts, new Map([["dialog", new Set([runtime])]]));
    assert.deepEqual([...peers.get("page")], [runtime]);
    assert.deepEqual([...peers.get("button")], [runtime]);
    assert.deepEqual([...peers.get("tokens")], []);
});

test("AOT DOM is an exact development dependency and a required peer only on runtime chains", () => {
    const needs = new Set([runtime]);
    const devDependencies = { [runtime]: release };
    const pkg = { peerDependencies: { [runtime]: `^${release}` }, devDependencies };
    assert.deepEqual(validateAotDomPeers(pkg, needs, release), []);
    assert.deepEqual(validateAotDomPeers({ devDependencies }, new Set(), release), []);
    for (const value of [
        { devDependencies },
        { ...pkg, dependencies: devDependencies },
        { ...pkg, optionalDependencies: devDependencies },
        { ...pkg, peerDependencies: { [runtime]: "*" } },
        { ...pkg, peerDependenciesMeta: { [runtime]: { optional: true } } },
        { ...pkg, devDependencies: { [runtime]: `^${release}` } },
        { ...pkg, dependencies: { react: "19.3.0" } },
        { ...pkg, devDependencies: { ...devDependencies, "@types/react": "*" } },
        { ...pkg, peerDependencies: { ...pkg.peerDependencies, "react-dom": "*" } },
    ]) assert.ok(validateAotDomPeers(value, needs, release).length > 0, JSON.stringify(value));
    assert.ok(validateAotDomPeers({}, new Set(), release).length > 0);
    assert.ok(validateAotDomPeers(pkg, new Set(), release).some(error => error.includes("unused")));
});

test("JSX in production introduces the automatic runtime but strings, tests and demos do not", async () => {
    const directory = await mkdtemp(join(tmpdir(), "crab-runtime-"));
    try {
        await mkdir(join(directory, "src", "__tests__"), { recursive: true });
        await mkdir(join(directory, "docs"));
        await writeFile(join(directory, "src", "index.tsx"), 'export const label = "<span/>";');
        await writeFile(join(directory, "docs", "demo.tsx"), "export const demo = <main/>;");
        await writeFile(join(directory, "src", "__tests__", "example.tsx"), "export const demo = <>ok</>;");
        assert.ok(!(await inspectPackage({ directory })).productionImports.has(runtime));
        await writeFile(join(directory, "src", "index.tsx"), "export function View() { return <><span/></>; }");
        assert.ok((await inspectPackage({ directory })).productionImports.has(runtime));
        await writeFile(join(directory, "src", "old.ts"), 'export { render } from "@crab-dev/wake/test/react";');
        assert.deepEqual((await inspectPackage({ directory })).legacyImports, [{ source: "src/old.ts", specifier: "@crab-dev/wake/test/react" }]);
    } finally { await rm(directory, { recursive: true, force: true }); }
});

test("published output rejects legacy runtime, test adapters and type-only entrypoints", async () => {
    const directory = await mkdtemp(join(tmpdir(), "crab-published-"));
    try {
        const files = {
            "esm/internal/runtime.mjs": 'export{jsx}from"react/jsx-runtime";',
            "cjs/index.cjs": 'const renderer = require("react-dom/client");',
            "declarations/props.d.ts": 'export type Props = import("react").ReactNode;',
            "declarations/setup.d.ts": '/// <reference types="react-dom" />',
            "esm/test.mjs": 'export { render } from "@crab-dev/wake/test/react";',
            "esm/valid.mjs": 'const docs = "React example"; /* import "react"; */ export { jsx } from "@crab-dev/aot-dom/jsx-runtime";',
        };
        for (const [file, source] of Object.entries(files)) {
            await mkdir(join(directory, posix.dirname(file)), { recursive: true });
            await writeFile(join(directory, file), source);
        }
        const problems = await publishedRuntimeProblems(directory);
        assert.equal(problems.length, 5, problems.join("\n"));
        for (const file of Object.keys(files).filter(path => !path.includes("valid"))) assert.ok(problems.some(issue => issue.includes(file)), file);
    } finally { await rm(directory, { recursive: true, force: true }); }
});

test("export verification follows root and internal condition targets without treating CSS as JavaScript", () => {
    const targets = exportTargets({
        ".": { types: "./declarations/index.d.ts", import: "./esm/index.mjs", require: "./cjs/index.cjs" },
        "./internal": { types: "./declarations/_wake/src/internal.d.ts", import: "./esm/_wake/src/internal.mjs" },
        "./css/index.css": "./css/index.css",
    });
    assert.equal(targets.length, 6);
    assert.deepEqual(targets.at(-1), { subpath: "./css/index.css", condition: "default", target: "./css/index.css" });
    assert.equal(targets.filter(({ subpath, condition }) => subpath === "./internal" && condition === "types").length, 1);
});

test("additional generated density artifacts participate in CI freshness checks", () => {
    const packages = [{ path: "components/tokens", packageJson: {
        scripts: { "generate:token": "generate" },
        crab: { generatedArtifacts: { "generate:token": ["src/token.ts", "src/density-geometry.ts"] } },
    } }];
    assert.deepEqual(generatedLibraryPaths({ packages }), ["components/tokens/src/density-geometry.ts", "components/tokens/src/token.ts"]);
});

test('generated runtime assets are restored by their owning build cache without hashing themselves as source', () => {
    const entry = { name: 'assets', packageJson: { scripts: {}, crab: { generatedArtifacts: { 'build:library': ['public/runtime/**', 'public/runtime/**'] } } } };
    const other = { name: 'other', packageJson: { scripts: {} } };
    const manifest = { packages: [entry, other] };
    const inspection = new Map(manifest.packages.map(product => [product.name, { productionImports: new Set(), testImports: new Set(), tokenImports: new Set() }]));
    const tasks = createTurboConfig(manifest, inspection).tasks;
    assert.equal(tasks['assets#build:library'].outputs.filter(file => file === 'public/runtime/**').length, 1);
    assert.ok(tasks['assets#build:library'].inputs.includes('!public/runtime/**'));
    assert.ok(!tasks['other#build:library'].outputs.includes('public/runtime/**'));
    for (const invalid of [null, 'public/runtime/**', [''], ['../source/**'], ['/root/**'], ['C:/outside/**'], ['public\\runtime\\**'], ['!public/runtime/**']]) {
        entry.packageJson.crab.generatedArtifacts['build:library'] = invalid;
        assert.throws(() => createTurboConfig(manifest, inspection), /relative positive output patterns/);
    }
});

test("workspace checks resolve both direct Yarn entries and Windows shell wrappers", async () => {
    assert.equal(await resolveYarnEntry("/tools/yarn.cjs"), "/tools/yarn.cjs");
    const entry = "C:\\Program Files\\nodejs\\node_modules\\corepack\\dist\\yarn.js";
    const wrapper = `#!/bin/sh\nexec "C:\\Program Files\\nodejs\\node.exe" '${entry}' "$@"\n`;
    assert.equal(await resolveYarnEntry("C:\\Temp\\xfs-123\\yarn", async () => wrapper), entry);
    await assert.rejects(() => resolveYarnEntry("/tmp/yarn", async () => "#!/bin/sh\necho invalid"));
});

test("workspace check runner preserves child exit codes", async () => {
    assert.equal(await runYarn("-e", ["process.exit(0)"]), 0);
    assert.equal(await runYarn("-e", ["process.exit(7)"]), 7);
});

test("Windows builds give nested processes a writable local temp directory", async () => {
    const root = await mkdtemp(join(tmpdir(), "crab-build-env-"));
    try {
        const original = { ...process.env, TEMP: "unusable-temp", TMP: "unusable-temp", TMPDIR: "unusable-temp" };
        const env = await buildEnvironment({ root, platform: "win32", env: original });
        assert.equal(original.TEMP, "unusable-temp");
        assert.equal(env.TEMP, join(root, ".tmp", "build-library"));
        assert.equal(env.TMP, env.TEMP);
        assert.equal(env.TMPDIR, env.TEMP);
        const probe = "const fs = require('node:fs'); const os = require('node:os'); const path = require('node:path'); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xfs-')); fs.rmdirSync(dir);";
        assert.equal(await runYarn("-e", [probe], { env }), 0);
        assert.deepEqual(await buildEnvironment({ root, platform: "linux", env: original }), original);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test("release authorization rejects a different checkout or action SHA, failed run and pull request trigger", () => {
    const run = { conclusion: "success", event: "push", head_branch: "canary", head_repository: { full_name: "owner/library" }, head_sha: "abc" };
    assert.equal(validateReleaseEvent({ workflow_run: run }, "owner/library", "abc", "abc"), true);
    assert.equal(validateReleaseEvent({ workflow_run: run }, "owner/library", "def", "abc"), false);
    assert.equal(validateReleaseEvent({ workflow_run: run }, "owner/library", "abc", "def"), false);
    assert.equal(validateReleaseEvent({ workflow_run: run }, "owner/library", "abc", undefined), false);
    assert.equal(validateReleaseEvent({ workflow_run: { ...run, conclusion: "failure" } }, "owner/library", "abc", "abc"), false);
    assert.equal(validateReleaseEvent({ workflow_run: { ...run, event: "pull_request" } }, "owner/library", "abc", "abc"), false);
    assert.equal(validateReleaseEvent({ workflow_run: run }, "fork/library", "abc", "abc"), false);
});

test("dependency extraction includes public type contracts and lazy runtime imports", () => {
    const imports = extractPackageImports(`
        import type { Row } from '@crab-dev/rc-table';
        export { Button } from '@crab-dev/rc-button';
        import '@crab-dev/css';
        const module = import('elkjs/lib/elk.bundled.js');
        // import Broken from 'not-a-dependency';
    `);
    assert.deepEqual([...imports].sort(), ["@crab-dev/css", "@crab-dev/rc-button", "@crab-dev/rc-table", "elkjs"]);
    assert.equal(packageName("node:fs"), null);
    assert.equal(packageName("../../src/index.js"), null);
});

test("dependency extraction preserves comment markers in strings and ignores actual comments", () => {
    const imports = extractPackageImports(`
        const marker = "/*";
        import { Button } from '@crab-dev/rc-button';
        /* import Missing from 'not-a-dependency'; */
        const end = "*/";
        const url = "https://example.test"; // import('ignored')
        import('@crab-dev/rc-table');
    `);
    assert.deepEqual([...imports].sort(), ["@crab-dev/rc-button", "@crab-dev/rc-table"]);
});

test("cycles report the dependency path instead of silently omitting prerequisites", () => {
    assert.deepEqual(findDependencyCycle(new Map([["button", ["spin"]], ["spin", ["button"]]])), ["button", "spin", "button"]);
    assert.equal(findDependencyCycle(new Map([["button", ["spin"]], ["spin", []]])), null);
});

test("documentation cycles do not enter library builds while token and runtime prerequisites remain", () => {
    const manifest = { packages: [
        { name: "button", packageJson: { dependencies: { spin: "workspace:^" }, devDependencies: { preview: "workspace:^", tokens: "workspace:^" }, scripts: {} } },
        { name: "spin", packageJson: { scripts: {} } },
        { name: "preview", packageJson: { dependencies: { button: "workspace:^" }, scripts: {} } },
        { name: "tokens", packageJson: { scripts: {} } },
    ] };
    const empty = () => ({ productionImports: new Set(), testImports: new Set(), tokenImports: new Set() });
    const inspection = new Map(manifest.packages.map((entry) => [entry.name, empty()]));
    inspection.get("button").tokenImports.add("tokens");
    const graph = libraryBuildGraph(manifest, inspection);
    assert.deepEqual(graph.get("button"), ["spin", "tokens"]);
    assert.equal(findDependencyCycle(graph), null);
    const config = createTurboConfig(manifest, inspection);
    assert.equal(config.tasks.test.cache, false);
    assert.equal(config.tasks['@crab-dev/standards-typescript-preset#test'].cache, false);
    for (const variable of ['RAYON_NUM_THREADS', 'TEMP', 'TMP', 'TMPDIR', 'PLAYWRIGHT_BROWSERS_PATH', 'CRAB_TEST_BROWSER_PATH']) assert.ok(config.globalPassThroughEnv.includes(variable));
    assert.ok(!config.globalPassThroughEnv.includes('*'));
    assert.deepEqual(config.tasks["preview#build:library"].dependsOn, ["button#build:library"]);
    assert.deepEqual(config.tasks["preview#build:library"].outputs, config.tasks["build:library"].outputs);
});
