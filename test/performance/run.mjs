import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { arch, platform } from 'node:os';
import { createDocsPreview } from '../../.website/scripts/dev/preview-docs.mjs';
import { resolveYarnEntry, runYarn } from '../../scripts/package-manager.mjs';
import { configureBrowserEnvironment } from '../../scripts/visual/browser-environment.mjs';
import { loadLibraryManifest } from '../../scripts/library-manifest.mjs';
import { assertCoverage, planFor, samples, scenarios, viewport } from './config.mjs';
import { appendHistory, metricsFor } from './policy.mjs';
import { snapshot } from './comment.mjs';
import { measure } from './scenarios.mjs';

assertCoverage((await loadLibraryManifest()).packages);
const args = process.argv.slice(2);
const option = key => args.find(arg => arg.startsWith(key + '='))?.slice(key.length + 1);
const root = resolve(option('--root') ?? '.');
const packageName = option('--package');
const selected = planFor(packageName, args.includes('--record'));
const out = resolve(option('--out') ?? (packageName ? '.tmp/performance-local/' + selected[0].slug : '.tmp/performance'));
const git = (...flags) => execFileSync('git', flags, { cwd: root, encoding: 'utf8' }).trim();
// A new package has no base workbench. Enforce its absolute limits on the head.
const existing = new Set((await loadLibraryManifest({ root })).packages.map(entry => entry.slug));
const added = args.includes('--measure-only') ? [...new Set(scenarios.map(s => s.slug))].filter(slug => !existing.has(slug)) : [];
const plan = selected.filter(s => !added.includes(s.slug));
const slugs = [...new Set(plan.map(s => s.slug))];
const revision = git('rev-parse', 'HEAD');
const baseline = option('--baseline') ? JSON.parse(await readFile(option('--baseline'), 'utf8')) : null;
const historyFile = 'test/performance/history.json';
// CI only reuses workbenches from a successful producer in this exact run.
const prepared = args.includes('--prepared');
const receipt = resolve(root, '.tmp/workbench.json');
if (prepared) {
    const built = JSON.parse(await readFile(receipt, 'utf8'));
    if (!process.env.GITHUB_RUN_ID || built.run !== process.env.GITHUB_RUN_ID || built.revision !== revision
        || JSON.stringify(built.slugs) !== JSON.stringify(slugs)) throw Error('Stale or incomplete workbenches');
}
if (args.includes('--record')) {
    if ((!args.includes('--build') && !prepared) || root !== resolve('.')) throw Error('Record a fresh local build with --build');
    if (git('status', '--porcelain', '--', 'components', 'yarn.lock')) throw Error('Commit component sources before recording');
    if (baseline?.revision === revision) throw Error('A recorded baseline must use a different commit');
}
await mkdir(out, { recursive: true });
if (args.includes('--build')) {
    const yarn = await resolveYarnEntry(process.env.npm_execpath);
    for (const slug of new Set(plan.filter(s => !s.static).map(s => s.slug))) {
        const code = await runYarn(yarn, ['workspace', '@crab-dev/' + slug, 'exec', 'wake', 'docs', 'build', '.',
            '--mode', 'components', '--outdir', '.cache/performance'], { cwd: root });
        if (code) throw Error('Workbench build failed for ' + slug);
    }
}

if (args.includes('--build-only')) {
    if (!args.includes('--build')) throw Error('Use --build-only with --build');
    if (process.env.GITHUB_RUN_ID) {
        await mkdir(resolve(root, '.tmp'), { recursive: true });
        await writeFile(receipt, JSON.stringify({ revision, slugs, run: process.env.GITHUB_RUN_ID }));
    }
    process.exit(0);
}

async function sample(browser, scenario) {
    const { slug, demo, id, metrics } = scenario;
    if (scenario.static) {
        const dir = resolve(root, 'components', slug, 'esm');
        const files = (await readdir(dir, { recursive: true })).filter(f => f.endsWith('.mjs'));
        if (!files.includes('index.mjs') || !files.includes('_wake/src/token.mjs')) throw Error('Missing ESM for ' + slug);
        let bytes = 0;
        for (const file of files) bytes += (await stat(resolve(dir, file))).size;
        return { slug, id, samples: { [metrics[0]]: [bytes] } };
    }
    const server = createDocsPreview({ root: resolve(root, 'components', slug, '.cache/performance') });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
    page.setDefaultTimeout(8000);
    const data = Object.fromEntries(metrics.map(key => [key, []]));
    try {
        const session = await page.context().newCDPSession(page);
        await session.send('Performance.enable');
        const url = 'http://127.0.0.1:' + server.address().port + '/?__wake_demo=docs%2Fdemos%2F' + demo + '.demo.tsx';
        const errors = [];
        page.on('pageerror', error => errors.push(error));
        async function prepare(i) {
            if (!i || scenario.run) {
                await page.setViewportSize(viewport);
                await page.mouse.move(0, 0);
                await page.goto(url);
                await page.locator('.demo-frame-root').first().waitFor();
                await page.waitForTimeout(scenario.run ? 100 : 650);
            } else await page.waitForTimeout(350);
        }
        for (let i = 0; i <= samples; i++) {
            await prepare(i);
            const result = await measure(page, scenario, i, root);
            if (errors.length) throw errors[0];
            if (metrics.includes('heap')) {
                const perf = await session.send('Performance.getMetrics');
                result.heap = Math.round(perf.metrics.find(m => m.name === 'JSHeapUsedSize').value / 1048576);
            }
            if (i) for (const key of metrics) data[key].push(result[key]);
        }
        if (args.includes('--trace')) {
            await prepare(samples + 1);
            await page.context().tracing.start({ snapshots: true, screenshots: true });
            await measure(page, scenario, samples + 1, root);
            await page.context().tracing.stop({ path: resolve(out, slug + '-' + id + '.zip') });
        }
        console.log(slug, id, data);
        return { slug, id, samples: data };
    } finally {
        await page.close();
        server.close();
    }
}

configureBrowserEnvironment();
const { chromium } = await import('@playwright/test');
const browser = await chromium.launch({ executablePath: process.env.CRAB_TEST_BROWSER_PATH || undefined });
const environment = [platform(), arch(), 'Chromium', browser.version(), viewport.width + '×' + viewport.height].join(' · ');
const errors = [];
const run = { revision, environment, date: new Date().toISOString(), base: baseline?.revision ?? null, added, results: [] };
try {
    if (baseline && baseline.environment !== environment) throw Error('Incompatible baseline environment');
    for (const scenario of plan) {
        console.log('Testing', scenario.slug, scenario.id);
        let result;
        try {
            result = await sample(browser, scenario);
        } catch (error) {
            console.error(scenario.slug, scenario.id, error);
            errors.push(scenario.slug + '/' + scenario.id);
            continue;
        }
        await writeFile(resolve(out, scenario.slug + '-' + scenario.id + '.json'), JSON.stringify(result));
        if (baseline && !baseline.added?.includes(result.slug)) {
            const previous = metricsFor(result.slug, baseline).filter(m => m.scenario.id === result.id);
            if (previous.length !== scenario.metrics.length) throw Error('Missing baseline for ' + result.slug);
            result.baseline = Object.fromEntries(previous.map(m => [m.key, m.value]));
        }
        run.results.push(result);
    }
} finally {
    await browser.close();
}
if (errors.length) {
    const message = '未完成的性能场景：' + errors.join(', ');
    await writeFile(resolve(out, 'summary.md'), message);
    await writeFile(resolve(out, 'comment.json'), JSON.stringify({ revision, base: run.base, errors }));
    throw Error(message);
}
const measurements = slugs.flatMap(slug => metricsFor(slug, run));
await writeFile(resolve(out, 'comment.json'), JSON.stringify(snapshot(run, measurements)));
const failures = measurements.filter(m => !m.pass);
const summary = ['# 组件性能报告', '', environment + ' · ' + revision, '',
    '|组件 / 场景|指标|中位数|预算|基线|变化|结果|', '|---|---|---|---|---|---|---|',
    ...measurements.map(m => [m.scenario.slug + ' / ' + m.scenario.name, m.label, m.value + ' ' + m.unit,
        m.min == null ? '≤ ' + m.max : '≥ ' + m.min, m.baseline ?? '—', m.change == null ? '—' : m.change + '%',
        m.regression ? '回退' : m.pass ? '通过' : '超限'].join(' | '))].join('\n') + '\n';
await writeFile(resolve(out, 'report.json'), JSON.stringify(run, null, 2) + '\n');
await writeFile(resolve(out, 'summary.md'), summary);
console.log(summary);
}
if (args.includes('--record')) {
    const history = JSON.parse(await readFile(historyFile, 'utf8'));
    const next = JSON.stringify(appendHistory(history, run, baseline), null, 2) + '\n';
    await writeFile(historyFile, next);
    await writeFile(resolve(out, 'history.json'), next);
}
if (failures.length && !args.includes('--measure-only')) process.exitCode = 1;
