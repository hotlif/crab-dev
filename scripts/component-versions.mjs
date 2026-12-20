import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { readLibraryMetadata, repositoryRoot } from "./library-manifest.mjs";
import { readWorkspaceManifests } from "./check-commands.mjs";

export const componentRange = "workspace:*";
export const channels = ["experimental", "alpha", "beta", "rc", "stable"];

// Open channels in order. A quality review alone never opens an npm channel.
export const releaseCeiling = "experimental";

export function releaseChannel(status, ceiling = releaseCeiling) {
    const grade = channels.indexOf(status);
    const limit = channels.indexOf(ceiling);
    if (grade < 0 || limit < 0) throw new Error("Invalid release channel: " + status + " / " + ceiling);
    return channels[Math.min(grade, limit)];
}

export function npmTag(status) {
    if (!channels.includes(status)) throw new Error("No publishing channel for " + status);
    return status === "stable" ? "latest" : status;
}

export function parseVersion(version) {
    const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([a-z]+)\.([1-9]\d*))?$/.exec(version);
    if (!match || (match[4] && !channels.slice(0, -1).includes(match[4]))
        || ![match[1], match[2], match[3], match[5] ?? 0].every(n => Number.isSafeInteger(Number(n)))) {
        throw new Error("Invalid component version " + version);
    }
    return { base: match.slice(1, 4).join("."), channel: match[4] ?? "stable", sequence: Number(match[5] ?? 0) };
}

export function assertComponentVersions(packages, config, { metadata, publishing = false, ceiling = releaseCeiling }) {
    if (config.fixed?.length || config.linked?.length) throw new Error("Remove fixed and linked release groups.");
    if (config.ignore?.length) throw new Error("Changesets ignore must remain empty.");
    const grades = new Map(metadata.map(p => [p.name, p.status]));
    const components = packages.filter(pkg => pkg.name?.startsWith("@crab-dev/rc-"));
    if (components.length !== grades.size || grades.size !== metadata.length) throw new Error("Incomplete component inventory");
    for (const pkg of components) {
        const status = grades.get(pkg.name);
        try {
            if (pkg.private) throw new Error("Component must be public");
            const { base, channel } = parseVersion(pkg.version);
            if (Number(base.split(".")[0]) < 3 || base === "3.0.0") throw new Error("Reserved version " + pkg.version);
            if (status === "deprecated") continue;
            const target = releaseChannel(status, ceiling);
            if (publishing && channel !== target) throw new Error(pkg.version + " does not match " + target);
        } catch (error) {
            throw new Error(pkg.name + ": " + error.message);
        }
    }
    for (const pkg of packages) {
        for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies", "resolutions"]) {
            for (const [name, value] of Object.entries(pkg[field] ?? {})) {
                if (grades.has(name) && value !== componentRange) {
                    throw new Error(`${pkg.name ?? "root"}: ${field}.${name} must use ${componentRange}.`);
                }
            }
        }
    }
}

export async function checkComponentVersions({ root = repositoryRoot, publishing = false } = {}) {
    const workspaces = await readWorkspaceManifests({ root });
    const config = JSON.parse(await readFile(resolve(root, ".changeset/config.json"), "utf8"));
    const rootPackage = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
    for (const { path, packageJson } of workspaces) {
        if (path.startsWith("components/") !== packageJson.name.startsWith("@crab-dev/rc-")) {
            throw new Error(`${path} must match the @crab-dev/rc-* release group.`);
        }
    }
    const metadata = readLibraryMetadata({ root }).packages;
    assertComponentVersions([rootPackage, ...workspaces.map(entry => entry.packageJson)], config, { metadata, publishing });
}
