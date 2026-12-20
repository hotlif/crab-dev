import test from "node:test";
import assert from "node:assert/strict";
import { readConfig } from "@changesets/config";
import { getPackages } from "@manypkg/get-packages";
import { repositoryRoot } from "./library-manifest.mjs";
import { componentReleasePlan } from "./version-packages.mjs";
import * as policy from "./component-versions.mjs";

const all = await getPackages(repositoryRoot);
const { config } = await readConfig(repositoryRoot, all);
const name = "@crab-dev/rc-button";
const spin = "@crab-dev/rc-spin";
const icon = "@crab-dev/rc-icon";
function plan(version, status, type = "patch") {
    const inputs = [
        { name, version, dependencies: { [spin]: "workspace:*" } },
        { name: spin, version: "3.2.1-experimental.7" },
        { name: icon, version: "4.0.0-beta.1", devDependencies: { [name]: "workspace:*" } },
    ];
    const packages = { ...all, packages: inputs.map(packageJson => ({
        ...all.packages.find(pkg => pkg.packageJson.name === packageJson.name), packageJson,
    })) };
    const metadata = [{ name, status }, { name: spin, status: "experimental" }, { name: icon, status: "beta" }];
    const changes = type ? [{ id: "example", summary: "Example", releases: [{ name: type === "dependency" ? spin : name, type: type === "dependency" ? "patch" : type }] }] : [];
    return componentReleasePlan(changes, packages, config, metadata, "stable").releases
        .filter(r => r.type !== "none").map(r => [r.name, r.newVersion, r.tag]);
}

test("the highest bump is local, runtime dependents follow exact pins but development consumers do not", () => {
    assert.deepEqual(plan("3.0.1", "alpha", "major"), [[name, "4.0.0-alpha.1", "alpha"]]);
    assert.deepEqual(plan("4.0.0-alpha.8", "alpha", "dependency"), [
        [spin, "3.2.1-experimental.8", "experimental"], [name, "4.0.0-alpha.9", "alpha"],
    ]);
    assert.deepEqual(plan("4.0.0", "stable", null), []);
});
test("promotion alone opens a version plan, increments stay inside each channel", () => {
    for (const [previous, status, expected] of [
        ["3.0.1", "experimental", "3.0.2-experimental.1"],
        ["4.0.0-experimental.9", "alpha", "4.0.0-alpha.1"],
        ["4.0.0-alpha.3", "beta", "4.0.0-beta.1"],
        ["4.0.0-beta.4", "rc", "4.0.0-rc.1"],
        ["4.0.0-rc.5", "stable", "4.0.0"],
    ]) assert.deepEqual(plan(previous, status, null), [[name, expected, status === "stable" ? "latest" : status]]);
    assert.deepEqual(plan("4.0.0", "stable", "minor"), [[name, "4.1.0", "latest"]]);
    assert.deepEqual(plan("3.2.1-alpha.2", "alpha", "major"), [[name, "4.0.0-alpha.1", "alpha"]]);
    assert.throws(() => plan("4.0.0-beta.3", "alpha"), /demotion/);
    assert.throws(() => plan("4.0.0-alpha.1", "deprecated"), /deprecated/);
});
test("release guards retain exact workspace dependencies and reject ungraded or mismatched versions", () => {
    const metadata = [{ name, status: "alpha" }, { name: spin, status: "stable" }];
    const verify = (version, range = "workspace:*", policyConfig = config) => policy.assertComponentVersions([
        { name, version, dependencies: { [spin]: range } }, { name: spin, version: "3.5.1" },
    ], policyConfig, { metadata, publishing: true, ceiling: "stable" });
    assert.doesNotThrow(() => verify("4.0.0-alpha.2"));
    for (const version of ["2.0.0", "3.0.0", "4.0.0", "4.0.0-alpha.0", "4.0.0-beta.1", "4.0.0-alpha.01"]) {
        assert.throws(() => verify(version), /rc-button/);
    }
    assert.throws(() => verify("4.0.0-alpha.1", "workspace:^"), /workspace:\*/);
    assert.throws(() => verify("4.0.0-alpha.1", undefined, { ...config, fixed: [[name, spin]] }), /fixed/);
    assert.throws(() => verify("4.0.0-alpha.1", undefined, { ...config, ignore: [spin] }), /ignore/);
});

test("promotion PRs must come from the immediate upstream channel in this repository", async () => {
    const { checkPromotion } = await import("./check-release.mjs");
    for (const [source, target] of [["topic", "experimental"], ["experimental", "alpha"], ["alpha", "beta"], ["beta", "rc"], ["rc", "stable"]]) {
        assert.doesNotThrow(() => checkPromotion(source, target, true));
    }
    assert.throws(() => checkPromotion("experimental", "stable", true), /rc/);
    assert.throws(() => checkPromotion("rc", "stable", false), /rc/);
    assert.throws(() => checkPromotion("changeset-release/canary", "experimental", true), /obsolete/);
});

test("publish only the current branch, with exact dependency versions and explicit npm tags", async () => {
    const { publishPlan } = await import("./publish-packages.mjs");
    const enabled = (packages, channel, existing) => publishPlan(packages, channel, existing, "stable");
    const entry = (name, status, version, dependencies = {}) => ({ name, status, packageJson: { name, version, dependencies } });
    const packages = [
        entry(name, "alpha", "4.0.0-alpha.2", { [spin]: "workspace:*" }),
        entry(spin, "experimental", "4.0.0-experimental.2"),
        entry(icon, "stable", "3.2.0"),
    ];
    const existing = new Set([spin + "@4.0.0-experimental.1"]);
    assert.deepEqual(enabled(packages, "alpha", existing).ready, []);
    assert.deepEqual(enabled(packages, "alpha", existing).pending, [name]);
    assert.deepEqual(enabled(packages, "stable", existing).ready, [{ name: icon, version: "3.2.0", tag: "latest" }]);
    existing.add(spin + "@4.0.0-experimental.2");
    assert.deepEqual(enabled(packages, "alpha", existing).ready, [{ name, version: "4.0.0-alpha.2", tag: "alpha" }]);
    assert.deepEqual(enabled(packages, "experimental", existing).ready, []);
    assert.throws(() => enabled(packages, "canary", existing), /channel/);
    packages[1] = entry(spin, "alpha", "4.0.0-alpha.1");
    assert.deepEqual(enabled(packages, "alpha", existing).ready.map(item => item.name), [spin, name]);
    packages[0].status = "stable";
    assert.throws(() => enabled(packages, "stable", existing), /rc-button/);
});

test("the Test workflow gates every promotion and the token is confined to publishing", async () => {
    const { readFile } = await import("node:fs/promises");
    const workflow = file => readFile(new URL("../.github/workflows/" + file + ".yml", import.meta.url), "utf8");
    const verify = await workflow("verify");
    const release = await workflow("release");
    assert.match(verify, /branches: \[experimental, alpha, beta, rc, stable\]/);
    for (const eol of ["\n", "\r\n"]) {
        const checkout = verify.replace(/\r?\n/g, eol);
        assert.match(checkout, /needs: quality\r?\n.*needs\.quality\.result == 'success'/);
    }
    assert.match(verify, /check-release.mjs --ci/);
    assert.match(release, /workflow_call:/);
    assert.match(release, /pr-base-branch: experimental/);
    assert.match(release, /mode == 'publish'[\s\S]*NODE_AUTH_TOKEN:.*NPM_TOKEN/);
    assert.doesNotMatch(release, /changeset tag|publish-script:/);
});

test("dependency retries target only verified, waiting publish jobs at the current branch head", async () => {
    const { retryCandidates } = await import("./resume-releases.mjs");
    const run = { head_branch: "alpha", head_sha: "abc", event: "push", conclusion: "success", path: ".github/workflows/verify.yml", head_repository: { full_name: "org/library" } };
    const publish = { id: 7, name: "release / release", conclusion: "success", steps: [{ name: "Waiting for channel dependencies", conclusion: "success" }] };
    const ready = { id: 9, name: "release / release", conclusion: "success", steps: [{ name: "Published new versions", conclusion: "success" }] };
    const job = { run, head: "abc", jobs: [publish] };
    const select = (candidates, trigger = [ready]) => retryCandidates("org/library", "experimental", trigger, candidates);
    assert.deepEqual(select([job]), [7]);
    assert.deepEqual(select([job], [publish]), []);
    assert.deepEqual(select([{ ...job, jobs: [ready] }, { ...job, head: "newer" }, { ...job, jobs: [{ ...publish, conclusion: "failure" }] }]), []);
    for (const override of [{ head_branch: "experimental" }, { head_branch: "feature" }, { event: "pull_request" },
        { head_repository: { full_name: "fork/library" } }, { conclusion: "failure" }, { path: "other.yml" }]) {
        assert.deepEqual(select([{ ...job, run: { ...run, ...override } }]), []);
    }
});

test("the full component graph can finish through adjacent promotions and retries", async () => {
    const { readReleasePlan } = await import("./version-packages.mjs");
    const { loadLibraryManifest } = await import("./library-manifest.mjs");
    const { publishPlan } = await import("./publish-packages.mjs");
    const { plan, packages: workspaces } = await readReleasePlan();
    const { packages } = await loadLibraryManifest();
    const future = componentReleasePlan(plan.changesets, workspaces, config, packages, "stable");
    const versions = new Map(future.releases.map(r => [r.name, r.newVersion]));
    const existing = new Set();
    for (const pkg of packages) {
        pkg.packageJson.version = versions.get(pkg.name) ?? pkg.packageJson.version;
        if (pkg.status === "deprecated") existing.add(pkg.name + "@" + pkg.packageJson.version);
    }
    let before;
    do {
        before = existing.size;
        for (const channel of policy.channels) {
            const { ready } = publishPlan(packages, channel, existing, "stable");
            for (const { name, version } of ready) existing.add(name + "@" + version);
        }
    } while (existing.size !== before);
    assert.equal(existing.size, packages.length);
    for (const channel of policy.channels) assert.deepEqual(publishPlan(packages, channel, existing, "stable"), { ready: [], pending: [] });
});

test("only maintained public engineering presets are eligible for stable publication", async () => {
    const { engineeringPresets } = await import("./publish-packages.mjs");
    const pkg = { name: "@crab-dev/standards-example", version: "1.0.1" };
    const fixtures = [pkg, { ...pkg, private: true }, { ...pkg, crab: { status: "deprecated" } }, { name }];
    assert.deepEqual(engineeringPresets(fixtures.map(packageJson => ({ packageJson }))), [
        { name: pkg.name, status: "stable", packageJson: pkg },
    ]);
});

test("registry checks cannot roll back a newer version on the same tag", async () => {
    const { checkTag } = await import("./publish-packages.mjs");
    assert.doesNotThrow(() => checkTag("3.0.0-alpha.10", "3.0.0-alpha.9"));
    assert.doesNotThrow(() => checkTag("3.1.0", undefined));
    assert.throws(() => checkTag("3.0.1", "3.1.0"), /newer/);
    assert.throws(() => checkTag("3.0.0-beta.9", "3.0.0-beta.10"), /newer/);
});

test("CI previews the exact tag, version and branch before and after versioning", async () => {
    const { releaseSummary } = await import("./check-release.mjs");
    const inventory = [
        { name, status: "experimental", packageJson: { version: "3.0.1" } },
        { name: spin, status: "stable", packageJson: { version: "3.0.2" } },
        { name: icon, status: "deprecated", packageJson: { version: "3.0.1" } },
    ];
    const planned = releaseSummary(inventory, [{ name, type: "major", newVersion: "4.0.0-experimental.1" }, { name: spin, type: "none" }]);
    assert.match(planned, /rc-button.*4\.0\.0-experimental\.1.*experimental.*experimental/);
    assert.doesNotMatch(planned, /latest|rc-spin|rc-icon/);
    inventory[0].packageJson.version = "4.0.0-experimental.1";
    const versioned = releaseSummary(inventory, [], "stable");
    assert.match(versioned, /rc-button.*4\.0\.0-experimental\.1.*experimental.*experimental/);
    assert.match(versioned, /rc-spin.*3\.0\.2.*stable.*latest/);
    assert.doesNotMatch(versioned, /rc-icon/);
});

test("the v4 rollout publishes every active component on experimental without changing its grade", async () => {
    const { readReleasePlan } = await import("./version-packages.mjs");
    const { loadLibraryManifest } = await import("./library-manifest.mjs");
    const { publishPlan } = await import("./publish-packages.mjs");
    const { packages } = await loadLibraryManifest();
    const { plan } = await readReleasePlan();
    const versions = new Map(plan.releases.filter(r => r.type !== "none").map(r => [r.name, r]));
    const active = packages.filter(p => p.status !== "deprecated");
    for (const pkg of active) {
        const change = versions.get(pkg.name);
        if (change) assert.equal(change.tag, "experimental", pkg.name);
        const version = change?.newVersion ?? pkg.packageJson.version;
        if (pkg.packageJson.version === "3.0.1") assert.equal(version, "4.0.0-experimental.1", pkg.name);
        assert.equal(policy.parseVersion(version).channel, "experimental");
        pkg.packageJson.version = version;
    }
    const grades = active.map(p => p.status);
    const { releaseSummary } = await import("./check-release.mjs");
    assert.match(releaseSummary(active, []), /alpha.*experimental.*experimental/);
    const { ready, pending } = publishPlan(active, "experimental", new Set());
    assert.deepEqual(pending, []);
    assert.equal(ready.length, active.length);
    assert.ok(ready.every(r => r.tag === "experimental"));
    assert.deepEqual(active.map(p => p.status), grades);
    for (const channel of ["alpha", "beta", "rc", "stable"]) {
        assert.throws(() => publishPlan(active, channel, new Set()), /paused/);
    }
});

test("a higher grade alone does not publish a new experimental release", () => {
    const pkg = { name, version: "4.0.0-experimental.1" };
    const packages = { ...all, packages: [{ ...all.packages.find(p => p.packageJson.name === name), packageJson: pkg }] };
    const metadata = [{ name, status: "alpha" }];
    const changes = [{ id: "example", summary: "Example", releases: [{ name, type: "patch" }] }];
    assert.deepEqual(componentReleasePlan([], packages, config, metadata).releases, []);
    assert.equal(componentReleasePlan(changes, packages, config, metadata).releases[0].newVersion, "4.0.0-experimental.2");
    assert.doesNotThrow(() => policy.assertComponentVersions([pkg], config, { metadata, publishing: true }));
    assert.throws(() => policy.assertComponentVersions([{ ...pkg, version: "4.0.0-alpha.1" }], config, { metadata, publishing: true }), /does not match/);
});
