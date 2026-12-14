import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

export const AOT_DOM = "@crab-dev/aot-dom";

export function isLegacyRuntime(specifier) {
    return /^(?:(?:@types\/)?react(?:-dom|-router(?:-dom)?|-test-renderer)?|lucide-react|@crab-dev\/wake\/(?:test|federation)\/react)(?:\/|$)/.test(specifier);
}

const require = createRequire(import.meta.url);

// Only parse candidate files. Token, graph and inventory queries share this path.
export function usesJsx(file, source) {
    if (!/\.[jt]sx$/.test(file) || !source.includes("<")) return false;
    const ts = require("@typescript/old");
    function containsJsx(node) {
        return ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node) || ts.forEachChild(node, containsJsx);
    }
    return Boolean(containsJsx(ts.createSourceFile(file, source, ts.ScriptTarget.Latest)));
}

export function legacyRuntimeImports(source) {
    if (!source.includes("react")) return [];
    const ts = require("@typescript/old");
    const { importedFiles, typeReferenceDirectives } = ts.preProcessFile(source, true, true);
    return [...new Set([...importedFiles, ...typeReferenceDirectives].map(({ fileName }) => fileName).filter(isLegacyRuntime))];
}

/** Peer contracts must pass through every runtime ancestor, including wrapper components. */
export function requiredAotDomPeers(manifest, inspection, externalPeers = new Map()) {
    const result = new Map(manifest.packages.map(({ name }) => {
        const peers = new Set(externalPeers.get(name));
        if (inspection.get(name).productionImports.has(AOT_DOM)) peers.add(AOT_DOM);
        return [name, peers];
    }));
    let changed;
    do {
        changed = false;
        for (const entry of manifest.packages) {
            const peers = result.get(entry.name);
            for (const dependency of Object.keys(entry.packageJson.dependencies ?? {})) {
                if (!result.has(dependency)) continue;
                for (const peer of result.get(dependency)) {
                    if (!peers.has(peer)) { peers.add(peer); changed = true; }
                }
            }
        }
    } while (changed);
    return result;
}

export async function loadAotDomPeerRequirements(manifest, inspection) {
    const pnp = require("pnpapi");
    const names = new Set(manifest.packages.map((entry) => entry.name));
    const externalPeers = new Map();
    for (const entry of manifest.packages) {
        const peers = new Set();
        for (const dependency of Object.keys(entry.packageJson.dependencies ?? {})) {
            if (names.has(dependency)) continue;
            const path = pnp.resolveToUnqualified(dependency, resolve(entry.directory, "package.json"));
            const location = pnp.getPackageInformation(pnp.findPackageLocator(path)).packageLocation;
            const pkg = JSON.parse(await readFile(resolve(location, "package.json"), "utf8"));
            if (pkg.peerDependencies?.[AOT_DOM] && !pkg.peerDependenciesMeta?.[AOT_DOM]?.optional) peers.add(AOT_DOM);
        }
        externalPeers.set(entry.name, peers);
    }
    return requiredAotDomPeers(manifest, inspection, externalPeers);
}
