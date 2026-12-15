import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { repositoryRoot } from "./library-manifest.mjs";
import { readWorkspaceManifests } from "./check-commands.mjs";

export const componentRange = "workspace:*";
export const baseline = "2.0.0";
export const firstRelease = "3.0.1";

export function assertComponentVersions(packages, config, { publishing = false } = {}) {
    if (JSON.stringify(config.fixed) !== JSON.stringify([["@crab-dev/rc-*"]])) {
        throw new Error("Changesets fixed must group all @crab-dev/rc-* packages together.");
    }
    if (config.ignore?.length) throw new Error("Changesets ignore must remain empty for synchronized releases.");
    const components = packages.filter(pkg => pkg.name?.startsWith("@crab-dev/rc-"));
    const version = components[0]?.version;
    if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) throw new Error("Expected a stable Crab UI version.");
    // 2.0.0 already exists for rc-token-semantic. Skip 3.0.0 for the first coordinated release.
    if ((publishing || version !== baseline) && (Number(version.split(".")[0]) < 3 || version === "3.0.0")) {
        throw new Error(`Crab UI ${version} cannot be published. The first shared release is ${firstRelease}.`);
    }
    const names = new Set(components.map(pkg => pkg.name));
    for (const pkg of components) {
        if (pkg.private || pkg.version !== version) {
            throw new Error(`${pkg.name} must be public and match Crab UI ${version}, got ${pkg.version}.`);
        }
    }
    for (const pkg of packages) {
        for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies", "resolutions"]) {
            for (const [name, value] of Object.entries(pkg[field] ?? {})) {
                if (names.has(name) && value !== componentRange) {
                    throw new Error(`${pkg.name ?? "root"}: ${field}.${name} must use ${componentRange}.`);
                }
            }
        }
    }
    return version;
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
    return assertComponentVersions([rootPackage, ...workspaces.map(entry => entry.packageJson)], config, { publishing });
}
