import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluate, performanceFacts } from './policy.mjs';

test('use medians and enforce both hard limits and a relative change with an absolute floor', () => {
    const budget = { max: 100, noise: 10 };
    assert.deepEqual(evaluate([30, 200, 40], budget, 20), { value: 40, baseline: 20, change: 100, regression: true, pass: false });
    assert.equal(evaluate([12], budget, 6).pass, true);
    assert.equal(evaluate([101], budget).pass, false);
    assert.equal(evaluate([35], { min: 30, noise: 3 }, 60).regression, true);
    assert.equal(evaluate([45], { min: 30, noise: 3 }, 30).pass, true);
    assert.throws(() => evaluate([], budget));
    assert.throws(() => evaluate([NaN], budget));
    assert.throws(() => evaluate([2], {}));
});
test('a missing or incomplete report never satisfies performance gates', () => {
    assert.equal(performanceFacts('rc-table', []).measured, false);
    assert.equal(performanceFacts('rc-dialog', [{ results: [] }]).passed, false);
});

test('stress and sustained performance require distinct comparisons in the same environment', () => {
    const history = ['1', '2', '3'].map(key => ({
        revision: key.repeat(40), base: '0a'.repeat(20), environment: 'linux',
        results: [{ slug: 'rc-virtual', id: 'jump',
            samples: { latency: Array(5).fill(35), nodes: Array(5).fill(8), heap: Array(5).fill(10) },
            baseline: { latency: 30, nodes: 8, heap: 12 } }],
    }));
    const facts = () => performanceFacts('rc-virtual', history);
    assert.equal(facts().sustained, true);
    history[0].environment = 'windows';
    assert.equal(facts().sustained, false);
    history[2].base = history[2].revision;
    assert.equal(facts().stress, false);
    history[2].results[0].samples.latency.fill(180);
    assert.equal(facts().passed, false);
    history[2].results[0].samples.nodes.pop();
    assert.throws(facts, /Incomplete samples/);
});

test('a scenario must have a unique identity and an implementation', async () => {
    const { scenarios } = await import('./config.mjs');
    const { measure } = await import('./scenarios.mjs');
    const names = scenarios.map(s => s.slug + '/' + s.id);
    assert.equal(new Set(names).size, names.length);
    await assert.rejects(measure(null, { slug: 'rc-dialog', id: 'unknown' }, 0), /Unknown scenario/);
});

test('recording a paired run preserves the baseline once and replaces repeated commits', async () => {
    const { appendHistory } = await import('./policy.mjs');
    const base = { revision: 'a'.repeat(40) };
    const current = { revision: 'b'.repeat(40), base: base.revision };
    assert.deepEqual(appendHistory([current], current, base), [base, current]);
    assert.deepEqual(appendHistory([base, current], current, base), [base, current]);
    assert.throws(() => appendHistory([], current, current));
});

test('every manifest package must have a runnable scenario with an explicit budget', async () => {
    const { loadLibraryManifest } = await import('../../scripts/library-manifest.mjs');
    const { assertCoverage } = await import('./config.mjs');
    const { packages } = await loadLibraryManifest();
    assertCoverage(packages);
    assert.throws(() => assertCoverage([...packages, { slug: 'rc-next' }]), /rc-next/);
});

test('tokens use a single static size sample and require a comparison for RC', () => {
    const slug = 'rc-token-global';
    const result = { slug, id: 'esm', samples: { globalBytes: [36000] } };
    const run = { revision: '1'.repeat(40), environment: 'linux', results: [result] };
    assert.equal(performanceFacts(slug, [run]).stress, false);
    result.baseline = { globalBytes: 35888 };
    run.base = '2'.repeat(40);
    assert.equal(performanceFacts(slug, [run]).stress, true);
    result.samples.globalBytes = [50000];
    assert.equal(performanceFacts(slug, [run]).passed, false);
});

test('only the form latency budget includes its simulated request', async () => {
    const { metricsFor } = await import('./policy.mjs');
    const [form, heap] = metricsFor('rc-form', { results: [{
        slug: 'rc-form', id: 'validation', samples: { draw: Array(5).fill(814), heap: Array(5).fill(15) },
    }] });
    assert.equal(form.value, 814);
    assert.equal(form.max, 1100);
    assert.equal(heap.max, 180);
    const [chart] = metricsFor('rc-line-chart', { results: [{
        slug: 'rc-line-chart', id: 'daily-range', samples: { draw: Array(5).fill(814), heap: Array(5).fill(15) },
    }] });
    assert.equal(chart.pass, false);
});

test('a component run checks all of its scenarios and cannot overwrite the shared report', async () => {
    const { planFor } = await import('./config.mjs');
    assert.equal(planFor('rc-table').length, 2);
    assert.equal(planFor('@crab-dev/rc-button')[0].slug, 'rc-button');
    assert.throws(() => planFor('rc-unknown'), /Unknown/);
    assert.throws(() => planFor('rc-button', true), /full/);
});

test('all registered browser workbenches exist in the source tree', async () => {
    const { access } = await import('node:fs/promises');
    const { scenarios } = await import('./config.mjs');
    for (const s of scenarios) {
        if (!s.static) await access(new URL('../../components/' + s.slug + '/docs/demos/' + s.demo + '.demo.tsx', import.meta.url));
    }
});

test('date and range selection, icons, progress and uploads all measure interactions, heap and remounts', async () => {
    const { planFor } = await import('./config.mjs');
    const { lifecycleFacts } = await import('./lifecycle-policy.mjs');
    for (const [slug, demo] of [
        ['rc-date-picker', 'datePicker'], ['rc-date-picker', 'rangePicker'],
        ['rc-icon', 'gallery'], ['rc-progress', 'basic'], ['rc-upload', 'basic'], ['rc-upload', 'retry'],
    ]) {
        const item = planFor(slug).find(s => s.demo === demo);
        assert.ok(item, slug + '/' + demo);
        assert.equal(typeof item.run, 'function');
        assert.ok(item.metrics.includes('heap') && item.metrics.length > 1);
        assert.ok(lifecycleFacts(slug).results.some(row => row.name === item.name));
    }
});
