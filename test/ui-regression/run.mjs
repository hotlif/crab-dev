import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isStandaloneDemo } from '../../.website/docs/site/demoDelivery.mjs';
import { createDocsPreview } from '../../.website/scripts/dev/preview-docs.mjs';
import { repositoryRoot } from '../../scripts/library-manifest.mjs';
import { resolveYarnEntry, runYarn } from '../../scripts/package-manager.mjs';
import { configureBrowserEnvironment } from '../../scripts/visual/browser-environment.mjs';
import { evidenceFile, regressionInputs, regressionFacts } from './policy.mjs';

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !['--built', '--record'].includes(args[0]))) {
    throw Error('Expected yarn test:ui-regression [--built | --record]');
}
configureBrowserEnvironment();
const { chromium } = await import('@playwright/test');
const out = join(repositoryRoot, '.tmp/ui-regression');
await mkdir(out, { recursive: true });
const prepared = args.includes('--built');
const root = prepared ? join(repositoryRoot, '.website/docs-dist') : join(repositoryRoot, '.tmp/ui-workbenches');
const yarn = prepared ? undefined : await resolveYarnEntry(process.env.npm_execpath);
if (!prepared && await runYarn(yarn, ['build:library'], { cwd: repositoryRoot })) throw Error('Library build failed');
const inputs = await regressionInputs();
// Recording only needs the registered workbenches. CI exercises the entire production site's build.
if (!prepared) {
    for (const slug of inputs.keys()) {
        const base = '/components/' + slug + '/workbench/';
        const code = await runYarn(yarn, ['workspace', '@crab-dev/' + slug, 'exec', 'wake', 'docs', 'build', '.',
            '--mode', 'components', '--outdir', join(root, base), '--base', base], { cwd: repositoryRoot });
        if (code) throw Error('Workbench build failed for ' + slug);
    }
}
const browser = await chromium.launch({ executablePath: process.env.CRAB_TEST_BROWSER_PATH || undefined });
const server = createDocsPreview({ root, base: '' });
const packages = {};
const work = [];
const report = { browser: 'Chromium ' + browser.version(), packages };
const failures = [];

async function verify({ slug, demo, name, run, checkSite, width = 320, height = 768 }, result, index) {
    const page = await browser.newPage({ viewport: { width, height }, locale: 'zh-CN', reducedMotion: 'no-preference' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(8000);
    try {
        const origin = 'http://127.0.0.1:' + server.address().port;
        const url = new URL('/components/' + slug + '/workbench/', origin);
        url.searchParams.set('__wake_demo', 'docs/demos/' + demo + '.demo.tsx');
        const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' });
        if (!response?.ok()) throw Error('Unable to load ' + url.pathname);
        await page.waitForSelector('.demo-default-preview', { state: 'attached' });
        await page.locator('.demo-default-preview').evaluate(root => root.ownerDocument.fonts.ready.then(() => undefined));
        await run(page);
        // Production also delivers demos into isolated shadow roots. Verify
        // their styles without inheriting anything from the workbench.
        if (prepared && checkSite) {
            await page.setViewportSize({ width: 1280, height: 820 });
            await page.emulateMedia({ colorScheme: 'dark' });
            await page.goto(origin + '/components/' + slug + '#demo-' + demo, { waitUntil: 'domcontentloaded' });
            const card = page.locator('#demo-' + demo);
            await card.scrollIntoViewIfNeeded();
            if (isStandaloneDemo(slug + '/docs/demos/' + demo + '.demo.tsx')) {
                const link = card.getByRole('link', { name: '在工作台中打开（新窗口）' });
                const href = new URL(await link.getAttribute('href'), origin);
                const path = '#/components/' + url.searchParams.get('__wake_demo');
                if (href.origin !== origin || href.pathname !== url.pathname || decodeURIComponent(href.hash) !== path) {
                    throw Error('Unexpected workbench link: ' + href.href);
                }
            } else {
                const preview = card.locator('[data-federated-demo][aria-busy="false"]');
                await preview.waitFor({ state: 'visible', timeout: 20000 });
                await run(page, preview);
            }
        }
        if (errors.length) throw Error(errors.join('\n'));
        result.passed = true;
        console.log('PASS', slug, name);
    } catch (error) {
        const id = slug + '-' + index;
        failures.push({ slug, name, error: error.message, errors });
        console.error('FAIL', slug, name, error);
        await page.screenshot({ path: join(out, id + '.png'), timeout: 3000 }).catch(() => {});
    } finally {
        await page.close();
    }
}

try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    for (const [slug, { plan, fingerprint }] of inputs) {
        const results = plan.map(({ demo, name }) => ({ demo, name, passed: false }));
        packages[slug] = { fingerprint, results };
        plan.forEach((item, index) => work.push(() => verify(item, results[index], index)));
    }
    // Pages have isolated browser contexts. Bound concurrency on small hosted runners.
    async function worker() {
        while (work.length) await work.shift()();
    }
    await Promise.all([worker(), worker()]);
} finally {
    server.close();
    await browser.close();
}
await writeFile(join(out, 'report.json'), JSON.stringify({ ...report, failures }, null, 2) + '\n');
let count = 0;
for (const [slug, { plan, fingerprint }] of inputs) {
    const { passed, total } = regressionFacts(plan, fingerprint, packages[slug]);
    if (passed !== total) throw Error(slug + ' passed ' + passed + '/' + total + ' UI regressions');
    count += passed;
}
console.log(count + ' UI regressions passed across ' + inputs.size + ' packages');
if (args.includes('--record')) {
    for (const [slug, input] of await regressionInputs()) {
        if (inputs.get(slug)?.fingerprint !== input.fingerprint) throw Error('Source changed while testing ' + slug);
    }
    await writeFile(evidenceFile, JSON.stringify(report, null, 2) + '\n');
}
