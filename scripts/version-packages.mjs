import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { applyReleasePlan } from "@changesets/apply-release-plan";
import { assembleReleasePlan } from "@changesets/assemble-release-plan";
import { readConfig } from "@changesets/config";
import { readPreState } from "@changesets/pre";
import { readChangesets } from "@changesets/read";
import { getPackages } from "@manypkg/get-packages";
import { channels, checkComponentVersions, npmTag, parseVersion, releaseChannel } from "./component-versions.mjs";
import { readLibraryMetadata, repositoryRoot } from "./library-manifest.mjs";

// A review can promote a package without a source edit. The action must see a
// changeset before it decides whether to open a version PR.
export function channelChanges(changesets, packages, metadata, ceiling) {
    const declared = new Set(changesets.flatMap(change => change.releases.map(r => r.name)));
    const current = new Map(packages.packages.map(({ packageJson: pkg }) => [pkg.name, pkg.version]));
    const releases = [];
    for (const { name, status } of metadata) {
        if (status === "deprecated") continue;
        const { channel } = parseVersion(current.get(name));
        if (channel !== releaseChannel(status, ceiling) && !declared.has(name)) releases.push({ name, type: "patch" });
    }
    return { id: "component-channel-transition", summary: "按组件评级和已开放的 npm 渠道更新版本。", releases };
}

export function componentReleasePlan(changesets, packages, config, metadata, ceiling) {
    const changes = channelChanges(changesets, packages, metadata, ceiling);
    const plan = assembleReleasePlan(changes.releases.length ? [...changesets, changes] : changesets, packages, config);
    const statuses = new Map(metadata.map(item => [item.name, item.status]));
    for (const item of plan.releases) {
        if (item.type === "none" || !statuses.has(item.name)) continue;
        const channel = releaseChannel(statuses.get(item.name), ceiling);
        item.tag = npmTag(channel);
        const previous = parseVersion(item.oldVersion);
        // Changesets calculates the semver base, including bumps from exact
        // workspace dependencies. Only the channel owns the prerelease counter.
        const sameBase = item.newVersion === previous.base;
        if (sameBase && channels.indexOf(channel) < channels.indexOf(previous.channel)) {
            throw new Error(item.name + ": channel demotion requires a new version base");
        }
        if (channel !== "stable") {
            const number = sameBase && channel === previous.channel ? previous.sequence + 1 : 1;
            item.newVersion += "-" + channel + "." + number;
        }
    }
    return plan;
}

export async function readReleasePlan() {
    await checkComponentVersions();
    const packages = await getPackages(repositoryRoot);
    const { config, warnings, errors } = await readConfig(repositoryRoot, packages);
    for (const warning of warnings) console.warn(warning);
    if (errors) throw new Error(errors.join("\n"));
    if (await readPreState(repositoryRoot)) throw new Error("Global Changesets pre mode conflicts with component channels.");
    const changesets = await readChangesets(repositoryRoot);
    const metadata = readLibraryMetadata().packages;
    return { packages, config, plan: componentReleasePlan(changesets, packages, config, metadata) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const { packages, config, plan } = await readReleasePlan();
    if (process.argv.includes("--dry-run")) {
        console.log(JSON.stringify(plan, null, 2));
    } else if (process.argv.includes("--prepare")) {
        const transition = plan.changesets.find(c => c.id === "component-channel-transition");
        if (transition && plan.changesets.length === 1) {
            const lines = transition.releases.map(r => JSON.stringify(r.name) + ": patch");
            await writeFile(resolve(repositoryRoot, ".changeset", transition.id + ".md"),
                ["---", ...lines, "---", "", transition.summary, ""].join("\n"), { flag: "wx" });
        }
    } else {
        if (!plan.changesets.length) throw new Error("No unreleased changesets found.");
        await applyReleasePlan(plan, packages, config);
        await checkComponentVersions({ publishing: true });
    }
}
