import { prepareFederationDelivery } from "@crab-dev/wake/federation/delivery";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildFederation } from "@crab-dev/wake";
import { loadLibraryManifest } from "../../../scripts/library-manifest.mjs";
import { demoGroup, isStandaloneDemo } from "../../docs/site/demoDelivery.mjs";

import { componentPreviews } from "../../docs/_generated/component-previews.ts";
import { nextDemoAssets, previewAssets } from "./preview-assets.mjs";

const website = fileURLToPath(new URL("../../", import.meta.url));
const staging = path.join(website, ".tmp");
const publish = path.join(website, "public/federated-demos");

const remoteName = "crab_docs_demos";

async function generateLoaders() {
    const { packages } = await loadLibraryManifest();
    const groups = new Map();
    for (const { slug } of packages) {
        const files = await readdir(path.join(website, "../components", slug, "docs/demos"));
        for (const file of files.sort()) {
            if (!file.endsWith(".demo.tsx")) continue;
            const id = slug + "/docs/demos/" + file;
            if (isStandaloneDemo(id)) continue;
            const source = "../../components/" + id.replace(/\.tsx$/, ".js");
            const group = demoGroup(slug);
            if (!groups.has(group)) groups.set(group, []);
            groups.get(group).push("    " + JSON.stringify(id) + ": () => import(" + JSON.stringify(source) + "),");
        }
    }
    await mkdir(staging, { recursive: true });
    for (const [group, registry] of groups) {
        const entry = [
            'import { createDemoLifecycle } from "../scripts/federation/demo.js";',
            "const loaders = {", ...registry, "};",
            "const lifecycle: ReturnType<typeof createDemoLifecycle> = createDemoLifecycle(loaders);",
            "export default lifecycle;",
        ];
        await writeFile(path.join(staging, "demo-" + group + ".tsx"), entry.join("\n") + "\n");
    }
    return groups.keys();
}

export async function buildDemoRemote(root, group) {
    // Remote publication owns its output separately from the host application.
    const outdir = path.join(root, ".tmp", "demo-remote", group);
    await buildFederation({
        cwd: root,
        outdir,
        federation: {
            enabled: true,
            name: remoteName + "_" + group,
            exposes: {
                "./demo": {
                    entry: ".tmp/demo-" + group + ".tsx",
                    mode: "isolated",
                    scope: "docs-demos",
                    shadow: "open",
                },
            },
        },
    });
    return outdir;
}

export async function buildFederatedDemos() {
    for (const group of await generateLoaders()) await publishGroup(group);
}

// Piggyback on the existing group lock so client-side navigation needs no
// extra round trip. Indices refer to the exact allowedAssets order in this lock.
async function idlePlans(group, outdir, manifest, allowedAssets) {
    const expose = manifest.exposes["./demo"];
    const read = asset => readFile(path.join(outdir, asset.url), "utf8");
    const [remote, entry] = await Promise.all([read(manifest.remoteEntry), read(expose.entry)]);
    const indices = new Map(Object.keys(allowedAssets).map((url, index) => [url, index]));
    const plans = {};
    for (const [slug, preview] of Object.entries(componentPreviews)) {
        if (demoGroup(slug) !== group || isStandaloneDemo(slug + "/" + preview.id)) continue;
        const { demos } = await import("../../docs/_generated/" + slug + ".ts");
        const assets = demo => previewAssets(remote, entry, slug + "/" + demo.id, expose.asynchronousAssets);
        const examples = demos.filter(demo => !isStandaloneDemo(slug + "/" + demo.id));
        const next = nextDemoAssets(assets(preview), examples.map(assets));
        if (next.length) plans[slug] = next.map(asset => indices.get(asset.url));
    }
    return plans;
}

// Only immutable URLs get sidecars. The mutable lock also carries the site's
// idle plan and is compressed from its final bytes by the preview server.
export async function publishDelivery(outdir, directory) {
    const files = await prepareFederationDelivery(outdir);
    const lock = JSON.parse(new TextDecoder().decode(files.get("/lock.json").identity));
    if (!/^sha384-[a-f0-9]{32}$/.test(lock.buildId)) throw Error("Invalid demo build ID");
    for (const [url, file] of files) {
        if (url === "/lock.json") continue;
        const target = path.join(directory, lock.buildId, url.slice(1));
        await mkdir(path.dirname(target), { recursive: true });
        await Promise.all([
            writeFile(target, file.identity),
            file.br && writeFile(target + ".br", file.br),
            file.gzip && writeFile(target + ".gz", file.gzip),
        ]);
    }
    return lock;
}

async function publishGroup(group) {
    const outdir = await buildDemoRemote(website, group);
    const lock = await publishDelivery(outdir, path.join(publish, group));
    lock.idleAssets = await idlePlans(group, outdir, JSON.parse(lock.manifestText), lock.allowedAssets);
    // Publish the pointer after all resources for this build are present.
    const pending = path.join(staging, "federated-demos-lock.json");
    await writeFile(pending, JSON.stringify(lock));
    await rename(pending, path.join(publish, group, "lock.json"));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    await buildFederatedDemos();
}
