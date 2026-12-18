import { access, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadLibraryManifest, repositoryRoot } from "./library-manifest.mjs";
import { findDependencyCycle, inspectLibrary, libraryBuildGraph } from "./library-graph.mjs";
import { AOT_DOM, isLegacyRuntime, loadAotDomPeerRequirements, requiredAotDomPeers } from "./aot-dom-peer-contract.mjs";
import { checkComponentVersions } from "./component-versions.mjs";
import { validateDesignVerification } from "./design-verification.mjs";

import { levels } from "./stability.mjs";

const maturity = new Set(levels);
const coverage = new Set(["partial", "verified", "not-applicable"]);
const allowedFamilies = {
    foundation: new Set(["foundation"]),
    base: new Set(["foundation", "base"]),
    composite: new Set(["foundation", "base", "composite"]),
    extension: new Set(["foundation", "base", "composite", "extension"]),
    integration: new Set(["foundation", "base", "composite", "integration"]),
    devtool: new Set(["foundation", "base", "composite", "extension", "integration", "devtool"]),
};
export function validateAotDomPeers(pkg, requiredPeers, version) {
    const errors = [];
    for (const section of ["dependencies", "optionalDependencies", "peerDependencies", "devDependencies"]) {
        for (const [name, value] of Object.entries(pkg[section] ?? {})) {
            if (isLegacyRuntime(name) || (value.startsWith("npm:") && isLegacyRuntime(value.slice(4).replace(/@[^@]+$/, "")))) {
                errors.push(`${section} must not reference the legacy runtime ${name}.`);
            }
        }
    }
    if (pkg.dependencies?.[AOT_DOM] || pkg.optionalDependencies?.[AOT_DOM]) errors.push(`${AOT_DOM} must be provided by the consumer.`);
    if (!version || pkg.devDependencies?.[AOT_DOM] !== version) errors.push(`${AOT_DOM} must be pinned to ${version} for local checks.`);
    if (requiredPeers.has(AOT_DOM)) {
        if (pkg.peerDependencies?.[AOT_DOM] !== `^${version}` || pkg.peerDependenciesMeta?.[AOT_DOM]?.optional) {
            errors.push(`${AOT_DOM} runtime dependency chain requires a non-optional ^${version} peer.`);
        }
    } else if (pkg.peerDependencies?.[AOT_DOM]) errors.push(`${AOT_DOM} peer is unused by the runtime dependency graph.`);
    return errors;
}

export function validateLibrary(manifest, inspection, version, peers = requiredAotDomPeers(manifest, inspection)) {
    const errors = [];
    const report = (entry, problem) => errors.push(`${entry.name}: ${problem}`);
    const packages = new Map(manifest.packages.map((entry) => [entry.name, entry]));
    const paths = new Set();
    const categories = new Set(manifest.categories.map(({ id }) => id));
    const designs = manifest.designSystems.map(({ id }) => id);
    if (!designs.includes(manifest.defaultDesignSystem)) errors.push("The default design system must be registered.");
    for (const design of manifest.designSystems) {
        if (!design.fullName?.trim() || !/^https:\/\//.test(design.source ?? "")) errors.push(`${design.id}: design identity requires a full name and HTTPS source.`);
    }
    if (manifest.schemaVersion !== 1) errors.push("Unsupported library manifest schema.");
    if (packages.size !== manifest.packages.length) errors.push("Duplicate library package names.");
    if (designs.length !== 1 || designs[0] !== "crab") errors.push("Only the Crab UI design system is supported.");
    for (const entry of manifest.packages) {
        const pkg = entry.packageJson;
        const facts = inspection.get(entry.name);
        if (entry.name !== pkg.name) report(entry, "manifest name disagrees with package.json.");
        if (!/^components\/rc-[a-z0-9-]+$/.test(entry.path) || paths.has(entry.path)) report(entry, "invalid or duplicate workspace path.");
        paths.add(entry.path);
        if (!allowedFamilies[entry.family]) report(entry, "unknown architecture family.");
        if (!categories.has(entry.category)) report(entry, "unknown usage category.");
        if (!entry.title?.trim()) report(entry, "product title is required.");
        if (!maturity.has(entry.status)) report(entry, "invalid maturity status.");
        if (entry.status === "deprecated" && !entry.deprecation) report(entry, "deprecated packages need a migration destination.");
        if (Object.keys(entry.designCoverage ?? {}).length !== designs.length || designs.some((id) => !coverage.has(entry.designCoverage?.[id]))) report(entry, "complete design coverage is required.");
        for (const problem of validateDesignVerification(entry, designs)) report(entry, problem);
        if (pkg.websiteConfig) report(entry, "product metadata belongs in library.manifest.json.");
        if (pkg.type !== "module") report(entry, "all packages must be ESM.");
        if (pkg.nx) report(entry, "obsolete task-runner configuration is not supported.");
        for (const task of ["lint", "typecheck", "build:library"]) if (!pkg.scripts?.[task]) report(entry, `missing ${task} command.`);
        if (pkg.scripts?.check !== "node ../../scripts/check-package.mjs") report(entry, "check must use the shared package check contract.");
        if (facts.testImports.size > 0 && !pkg.scripts?.test?.includes("wake test --serial --coverage")) report(entry, "component tests must use Wake serial coverage.");
        const docsDependencies = new Set(pkg.crab?.docsDependencies ?? []);
        for (const name of docsDependencies) {
            if (!pkg.devDependencies?.[name] || !facts.docsImports.has(name)) report(entry, `${name} is not a declared, used docs dependency.`);
            if (facts.productionImports.has(name) || facts.tokenImports.has(name)) report(entry, `${name} cannot be marked docs-only.`);
        }
        for (const section of ["dependencies", "devDependencies"]) {
            for (const [name, version] of Object.entries(pkg[section] ?? {})) {
                if (name.startsWith("@crab-dev/standards-") && version !== "workspace:^") report(entry, `${name} must use workspace:^.`);
                if (section === "dependencies" && pkg.devDependencies?.[name]) report(entry, `${name} is duplicated in dependency sections.`);
            }
        }
        for (const problem of validateAotDomPeers(pkg, peers.get(entry.name), version)) report(entry, problem);
        for (const { source, specifier } of facts.legacyImports ?? []) report(entry, `${source} imports obsolete runtime ${specifier}.`);
        for (const { source, specifier } of facts.boundaryImports ?? []) {
            report(entry, `${source} imports ${specifier} outside its package; runtime and declarations must use declared public package entries.`);
        }
        for (const name of facts.productionImports) {
            if (name === entry.name || name === AOT_DOM || isLegacyRuntime(name) || name.startsWith("@types/")) continue;
            if (!pkg.dependencies?.[name]) report(entry, `production import ${name} is missing from dependencies.`);
        }
        for (const name of Object.keys(pkg.devDependencies ?? {})) {
            if (name !== AOT_DOM && facts.docsImports.has(name) && !facts.productionImports.has(name) && !facts.tokenImports.has(name) && !docsDependencies.has(name)) report(entry, `${name} needs an explicit docs dependency role.`);
        }
        for (const name of Object.keys(pkg.dependencies ?? {})) {
            const dependency = packages.get(name);
            if (dependency && !allowedFamilies[entry.family]?.has(dependency.family)) report(entry, `cannot depend on ${dependency.family} package ${name}.`);
        }
    }
    const cycle = findDependencyCycle(libraryBuildGraph(manifest, inspection));
    if (cycle) errors.push(`Library build dependency cycle: ${cycle.join(" -> ")}`);
    return errors;
}

export async function checkLibrary({ root = repositoryRoot } = {}) {
    await checkComponentVersions({ root });
    const manifest = await loadLibraryManifest({ root });
    const inspection = await inspectLibrary(manifest);
    const rootPackage = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
    const errors = validateLibrary(manifest, inspection, rootPackage.devDependencies["@crab-dev/wake"], await loadAotDomPeerRequirements(manifest, inspection));
    for (const entry of manifest.packages) {
        for (const record of Object.values(entry.verification ?? {})) {
            for (const path of Array.isArray(record?.evidencePaths) ? record.evidencePaths : []) {
                if (typeof path !== "string" || path.startsWith("/") || path.includes("\\") || path.split("/").includes("..") || /^[a-z]+:/i.test(path)) continue;
                try { await access(resolve(root, path)); }
                catch { errors.push(`${entry.name}: recorded design evidence does not exist: ${path}`); }
            }
        }
    }
    const actual = (await readdir(resolve(root, "components"), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => `components/${entry.name}`).sort();
    const listed = manifest.packages.map((entry) => entry.path).sort();
    if (JSON.stringify(actual) !== JSON.stringify(listed)) errors.push("Library inventory must cover every component workspace exactly once.");
    if (errors.length) throw new Error(`Library contract check failed:\n${errors.map((error) => `- ${error}`).join("\n")}`);
    return manifest.packages.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        console.log(`Library contracts verified for ${await checkLibrary()} packages.`);
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
