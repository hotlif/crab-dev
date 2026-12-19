import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { loadLibraryManifest, repositoryRoot } from '../../scripts/library-manifest.mjs';

export const evidenceFile = join(repositoryRoot, 'test/ui-regression/evidence.json');

export function regressionFacts(plan, fingerprint, evidence) {
    const rows = evidence?.fingerprint === fingerprint && Array.isArray(evidence.results) ? evidence.results : [];
    const passed = plan.filter(({ name, demo }) => {
        const matches = rows.filter(row => row?.name === name && row.demo === demo);
        return matches.length === 1 && matches[0].passed === true;
    }).length;
    return { total: plan.length, passed };
}

export function groupCases(cases) {
    const plans = new Map();
    for (const scenario of cases) {
        const { slug, name, demo, run } = scenario;
        const plan = plans.get(slug) ?? [];
        if (!name || !demo || typeof run !== 'function' || plan.some(item => item.name === name)) {
            throw Error('Invalid or duplicate UI scenario in ' + slug + ': ' + name);
        }
        plan.push(scenario);
        plans.set(slug, plan);
    }
    if (!plans.size) throw Error('Empty UI regression suite');
    return plans;
}

function digest(value) {
    return createHash('sha256').update(value).digest('hex');
}

async function fingerprint(root, files) {
    const hash = createHash('sha256');
    for (const path of files.sort()) {
        const normalized = path.replaceAll('\\', '/');
        const text = await readFile(join(root, normalized), 'utf8');
        hash.update(normalized).update('\0').update(digest(text.replaceAll('\r\n', '\n')));
    }
    return hash.digest('hex');
}

// Scope evidence to the exercised demos, production sources and their workspace dependencies.
// A docs rebuild or a version-only release must not invalidate a captured result.
export async function regressionInputs() {
    const { actions } = await import('./actions.mjs');
    const { navigation } = await import('./navigation.mjs');
    const { layout } = await import('./layout.mjs');
    const { loading } = await import('./loading.mjs');
    const { core } = await import('./core.mjs');
    const plans = groupCases([...actions, ...navigation, ...layout, ...loading, ...core]);
    const { packages } = await loadLibraryManifest();
    const products = new Map(packages.map(entry => [entry.name, entry]));
    const suite = await fingerprint(repositoryRoot, [
        'test/ui-regression/actions.mjs', 'test/ui-regression/navigation.mjs', 'test/ui-regression/layout.mjs',
        'test/ui-regression/core.mjs', 'test/ui-regression/loading.mjs', 'test/ui-regression/run.mjs', 'test/ui-regression/policy.mjs', 'test/visual/text-contrast.mjs',
    ]);
    const sources = new Map();
    async function component(entry) {
        const files = await readdir(join(entry.directory, 'src'), { recursive: true });
        const source = await fingerprint(entry.directory, files
            .filter(file => !file.includes('__tests__') && /\.(?:tsx?|css|mjs|js|json)$/.test(file))
            .map(file => 'src/' + file));
        return digest(JSON.stringify([source, entry.packageJson.exports]));
    }
    const inputs = new Map();
    for (const [slug, plan] of plans) {
        const entry = products.get('@crab-dev/' + slug);
        if (!entry) throw Error('Unknown UI regression package ' + slug);
        const included = new Set();
        function include(product) {
            if (!product || included.has(product)) return;
            included.add(product);
            if (!sources.has(product)) sources.set(product, component(product));
            for (const name of Object.keys(product.packageJson.dependencies ?? {})) include(products.get(name));
        }
        include(entry);
        include(products.get('@crab-dev/rc-theme'));
        const dependencies = await Promise.all([...included].map(async item => item.slug + ':' + await sources.get(item)));
        const files = await readdir(join(entry.directory, 'docs'), { recursive: true });
        const demos = files.filter(file => /\.tsx?$/.test(file) && (!file.endsWith('.demo.tsx')
            || plan.some(item => file.endsWith(item.demo + '.demo.tsx'))));
        const demoSource = await fingerprint(join(entry.directory, 'docs'), demos);
        inputs.set(slug, { plan, fingerprint: digest(JSON.stringify([suite, demoSource, ...dependencies.sort()])) });
    }
    return inputs;
}

export async function recordedRegressions() {
    const stored = await readFile(evidenceFile, 'utf8').then(JSON.parse).catch(error => {
        if (error.code !== 'ENOENT') throw error;
        return {};
    });
    const results = new Map();
    for (const [slug, { plan, fingerprint }] of await regressionInputs()) {
        results.set(slug, regressionFacts(plan, fingerprint, stored.packages?.[slug]));
    }
    return results;
}
