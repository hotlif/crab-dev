import { execFileSync } from "node:child_process";
import { appendFile, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { verifiedChannel } from "./check-release.mjs";
import { checkComponentVersions, npmTag, parseVersion, releaseChannel } from "./component-versions.mjs";
import { loadLibraryManifest, repositoryRoot } from "./library-manifest.mjs";
import { resolveYarnEntry, runYarn } from "./package-manager.mjs";
import { readReleasePlan } from "./version-packages.mjs";

export function publishPlan(packages, channel, existing, ceiling) {
    if (releaseChannel(channel, ceiling) !== channel) throw new Error(channel + " publishing is paused");
    const tag = npmTag(channel);
    const eligible = status => status !== "deprecated" && releaseChannel(status, ceiling) === channel;
    const byName = new Map(packages.map(pkg => [pkg.name, pkg]));
    const ready = [];
    const pending = [];
    const available = new Set(existing);
    const visiting = new Set();
    const blocked = new Set();
    function visit({ name, status, packageJson }) {
        const { version } = packageJson;
        const id = name + "@" + version;
        if (available.has(id)) return true;
        if (!eligible(status) || blocked.has(name)) return false;
        if (parseVersion(version).channel !== channel) throw new Error(name + " cannot publish as " + tag);
        if (visiting.has(name)) throw new Error("Circular publishing dependency: " + name);
        visiting.add(name);
        const dependencies = Object.keys({ ...packageJson.dependencies, ...packageJson.peerDependencies, ...packageJson.optionalDependencies });
        const complete = dependencies.every(dep => !byName.has(dep) || visit(byName.get(dep)));
        visiting.delete(name);
        if (complete) {
            ready.push({ name, version, tag });
            available.add(id);
        } else {
            pending.push(name);
            blocked.add(name);
        }
        return complete;
    }
    for (const pkg of packages) if (eligible(pkg.status)) visit(pkg);
    return { ready, pending };
}

// Engineering presets have their own Changesets, outside the component inventory.
export function engineeringPresets(workspaces) {
    return workspaces.map(w => w.packageJson)
        .filter(pkg => pkg.name.startsWith("@crab-dev/standards-") && !pkg.private && pkg.crab?.status !== "deprecated")
        .map(packageJson => ({ name: packageJson.name, status: "stable", packageJson }));
}

export function checkTag(version, current) {
    if (!current) return;
    const candidate = parseVersion(version);
    const published = parseVersion(current);
    if (candidate.channel !== published.channel) throw new Error("Unexpected npm channel for " + current);
    const parts = v => [...v.base.split(".").map(Number), v.sequence];
    const next = parts(candidate);
    const previous = parts(published);
    const index = next.findIndex((value, i) => value !== previous[i]);
    if (index !== -1 && previous[index] > next[index]) throw new Error("npm already points to a newer version: " + current);
}

async function registryVersions(packages, channel) {
    const existing = new Set();
    const work = packages.slice();
    async function worker() {
        while (work.length) {
            const { name, packageJson, status } = work.pop();
            const response = await fetch("https://registry.npmjs.org/" + name.replace("/", "%2f"), {
                signal: AbortSignal.timeout(20000), headers: { "Cache-Control": "no-cache" },
            });
            if (response.status === 404) continue;
            if (!response.ok) throw new Error(name + ": registry returned " + response.status);
            const record = await response.json();
            if (record.name !== name || !record.versions) throw new Error("Invalid registry response for " + name);
            if (record.versions[packageJson.version]) existing.add(name + "@" + packageJson.version);
            else if (status !== "deprecated" && releaseChannel(status) === channel) checkTag(packageJson.version, record["dist-tags"]?.[npmTag(channel)]);
        }
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    return existing;
}

async function publish() {
    const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, "utf8"));
    const channel = verifiedChannel(event);
    await checkComponentVersions({ publishing: true });
    const { plan, packages: workspaces } = await readReleasePlan();
    if (plan.changesets.length) throw new Error("Pending Changesets must be versioned first.");
    const { packages } = await loadLibraryManifest();
    if (channel === "stable") packages.push(...engineeringPresets(workspaces.packages));
    const { ready, pending } = publishPlan(packages, channel, await registryVersions(packages, channel));
    const yarn = await resolveYarnEntry(process.env.npm_execpath);
    for (const { name, tag, version } of ready) {
        verifiedChannel(event);
        const args = ["workspace", name, "npm", "publish", "--access", "public", "--tag", tag];
        if (await runYarn(yarn, args, { cwd: repositoryRoot })) throw new Error("Publish failed for " + name);
        const id = name + "@" + version;
        const release = ["release", "create", id, "--target", process.env.GITHUB_SHA, "--title", id, "--notes", id + " · npm " + tag];
        if (channel !== "stable") release.push("--prerelease");
        execFileSync("gh", release, { stdio: "inherit" });
        await appendFile(process.env.GITHUB_STEP_SUMMARY, "- " + id + " → " + tag + "\n");
    }
    await appendFile(process.env.GITHUB_OUTPUT, "published=" + ready.length + "\npending=" + pending.length + "\n");
    if (pending.length) {
        const message = "Waiting for exact dependencies in another channel: " + pending.join(", ");
        console.warn("::warning::" + message);
        await appendFile(process.env.GITHUB_STEP_SUMMARY, message + "\n");
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await publish();
