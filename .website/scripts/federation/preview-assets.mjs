import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { demoGroup, isStandaloneDemo } from "../../docs/site/demoDelivery.mjs";

// The public manifest lists all lazy assets but doesn't map individual imports
// to files. Read the emitted numeric tables as data only. A different output
// format must leave the normal verified runtime import in charge.
export function previewAssets(remote, entry, id, assets) {
    const start = entry.split(JSON.stringify(id) + ":")[1]?.match(/^\(\)=>\$r\.import\((\d+),/);
    if (!start) return [];
    const table = pattern => {
        const raw = remote.match(pattern)?.[1];
        return raw && JSON.parse(raw.replace(/([{,]\s*)(\d+):/g, '$1"$2":'));
    };
    try {
        const scripts = table(/^__wake__\.f = (\{.*\});$/m);
        const deps = table(/^Object\.assign\(__wake__\.d, (\{.*\})\);$/m);
        const styles = table(/^Object\.assign\(__wake__\.s, (\{.*\})\);$/m);
        if (!scripts || !deps || !styles) return [];
        const seen = new Set();
        const files = new Set();
        function visit(chunk) {
            if (seen.has(chunk)) return;
            seen.add(chunk);
            for (const dep of deps[chunk] ?? []) visit(dep);
            for (const css of styles[chunk] ?? []) files.add(css);
            files.add(scripts[chunk]);
        }
        visit(Number(start[1]));
        return assets.filter(asset => files.has(basename(asset.url)));
    } catch (error) {
        if (error instanceof SyntaxError || error instanceof TypeError) return [];
        throw error;
    }
}

async function readGroup(root, group) {
    const dir = join(root, "federated-demos", group);
    const { buildId, allowedAssets } = JSON.parse(await readFile(join(dir, "lock.json"), "utf8"));
    if (!/^sha384-[a-f0-9]{32}$/.test(buildId)) throw Error("Invalid demo build ID");
    const read = file => readFile(join(dir, buildId, file), "utf8");
    const manifest = JSON.parse(await read("wake-federation.json"));
    const expose = manifest.exposes["./demo"];
    const [remote, entry] = await Promise.all([read(manifest.remoteEntry.url), read(expose.entry.url)]);
    const base = group + "/" + buildId + "/";
    // Wake starts verified GETs for the remote, expose and synchronous assets.
    // Only hint chunks for the preview's dynamic import, including its lazy CSS.
    return id => {
        const paths = new Set();
        const lazy = previewAssets(remote, entry, id, expose.asynchronousAssets);
        // Bound speculation even for complex charts and editors. Bytes are uncompressed.
        let remaining = 512 * 1024;
        for (const asset of lazy) {
            if (paths.size >= 32) break;
            if (!/^\.\/(?:[\w-]+\/)+[\w.-]+\.(?:m?js|css)$/.test(asset.url)
                || allowedAssets[asset.url] !== asset.integrity) continue;
            const path = base + asset.url.slice(2);
            if (paths.has(path) || asset.size > remaining) continue;
            remaining -= asset.size;
            paths.add(path);
        }
        return [...paths];
    };
}

export function createPreviewHints(root) {
    const groups = new Map();
    return async (slug, demo) => {
        const id = slug + "/" + demo.id;
        if (isStandaloneDemo(id)) return [];
        const group = demoGroup(slug);
        if (!groups.has(group)) groups.set(group, readGroup(root, group));
        const hints = await groups.get(group);
        return hints(id);
    };
}

// Prefer complete examples with fewer additional bytes. Equal costs retain
// reading order. Shared files count only once against the idle download budget.
export function nextDemoAssets(hero, examples) {
    const seen = new Set(hero.map(asset => asset.url));
    const selected = new Map();
    let bytes = 0;
    const candidates = examples.map(example => ({
        example,
        cost: example.reduce((sum, asset) => seen.has(asset.url) ? sum : sum + asset.size, 0),
    }));
    candidates.sort((a, b) => a.cost - b.cost);
    for (const { example } of candidates) {
        const extra = example.filter(asset => !seen.has(asset.url));
        const size = extra.reduce((sum, asset) => sum + asset.size, 0);
        if (selected.size + extra.length > 24 || bytes + size > 320 * 1024) continue;
        bytes += size;
        for (const asset of extra) {
            selected.set(asset.url, { asset, uses: 0 });
            seen.add(asset.url);
        }
        for (const asset of example) {
            const item = selected.get(asset.url);
            if (item) item.uses++;
        }
    }
    return [...selected.values()].sort((a, b) => b.uses - a.uses).map(item => item.asset);
}
