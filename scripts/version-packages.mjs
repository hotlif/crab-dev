import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { applyReleasePlan } from "@changesets/apply-release-plan";
import { assembleReleasePlan } from "@changesets/assemble-release-plan";
import { readConfig } from "@changesets/config";
import { readPreState } from "@changesets/pre";
import { readChangesets } from "@changesets/read";
import { getPackages } from "@manypkg/get-packages";
import { baseline, checkComponentVersions, firstRelease } from "./component-versions.mjs";
import { repositoryRoot } from "./library-manifest.mjs";

export function componentReleasePlan(changesets, packages, config, preState) {
    const plan = assembleReleasePlan(changesets, packages, config, preState);
    const names = new Set(config.fixed[0]);
    const updates = plan.releases.filter(item => names.has(item.name) && item.type !== "none");
    if (!updates.length) return plan;
    if (updates.length !== names.size || updates.some(item => item.newVersion !== updates[0].newVersion)) {
        throw new Error("Changesets must release every Crab UI component at one version.");
    }
    // Adjust the initial plan before Changesets generates manifests, dependency notes and changelogs.
    if (updates[0].oldVersion === baseline) {
        if (updates[0].newVersion !== "3.0.0") throw new Error("The first Crab UI release requires a major changeset.");
        for (const item of updates) item.newVersion = firstRelease;
    }
    return plan;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    await checkComponentVersions();
    const packages = await getPackages(repositoryRoot);
    const { config, warnings, errors } = await readConfig(repositoryRoot, packages);
    for (const warning of warnings) console.warn(warning);
    if (errors) throw new Error(errors.join("\n"));
    const changesets = await readChangesets(repositoryRoot);
    const preState = await readPreState(repositoryRoot);
    const plan = componentReleasePlan(changesets, packages, config, preState);
    if (process.argv.includes("--dry-run")) {
        console.log(JSON.stringify(plan, null, 2));
    } else {
        if (!changesets.length && preState?.mode !== "exit") throw new Error("No unreleased changesets found.");
        await applyReleasePlan(plan, packages, config);
        await checkComponentVersions({ publishing: true });
    }
}
