import assert from 'node:assert/strict';
import test from 'node:test';
import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { regressionFacts } from './policy.mjs';

test('promotion requires fresh, complete, unique and successful browser results for each package', () => {
    const plan = [{ slug: 'rc-card', name: 'click' }, { slug: 'rc-card', name: 'Space' }];
    const results = plan.map(row => ({ ...row, passed: true }));
    const evaluate = (rows, fingerprint = 'current') =>
        regressionFacts(plan, 'current', { fingerprint, results: rows });
    assert.deepEqual(evaluate(results), { total: 2, passed: 2 });
    assert.equal(evaluate(results.slice(1)).passed, 1);
    assert.equal(evaluate([{ ...results[0], passed: false }, results[1]]).passed, 1);
    assert.equal(evaluate([results[0], results[0]]).passed, 0);
    assert.equal(evaluate([{ ...results[0], name: 'wrong' }, results[1]]).passed, 1);
    assert.equal(evaluate(results, 'old').passed, 0);
    assert.equal(regressionFacts(plan, 'current', undefined).passed, 0);
    assert.equal(evaluate([{ ...results[0], passed: 'true' }]).passed, 0);
});

test('the CI suite must retain each reviewed package and unique names', async () => {
    const { groupCases, regressionInputs } = await import('./policy.mjs');
    const scenario = { slug: 'rc-tree', demo: 'keyboard', name: 'Enter', run() {} };
    assert.throws(() => groupCases([scenario, scenario]), /duplicate/);
    assert.throws(() => groupCases([]), /Empty/);
    const plans = await regressionInputs();
    for (const [name, required] of Object.entries({
        button: 7, dialog: 2, card: 3, select: 1, pagination: 3, 'cron-picker': 1, 'date-picker': 4, form: 1,
        tree: 4, table: 1, 'table-pro': 2, tooltip: 1, drawer: 1, tabs: 1,
        empty: 1, alert: 1, divider: 1, skeleton: 2, 'color-picker': 3, prose: 3,
    })) {
        assert.ok(plans.get('rc-' + name)?.plan.length >= required, 'Lost regression coverage for ' + name);
    }
});

test('the eight core packages exercise both the workbench and the deployed demo', async () => {
    const { regressionInputs } = await import('./policy.mjs');
    const plans = await regressionInputs();
    for (const name of ['button', 'spin', 'hooks', 'config-provider', 'auto-sizer', 'theme', 'token-global', 'token-semantic']) {
        assert.ok(plans.get('rc-' + name)?.plan.some(item => item.checkSite), 'Missing site interaction for ' + name);
    }
});

test('every product package exercises a real demo in the UI suite', async () => {
    const { loadLibraryManifest } = await import('../../scripts/library-manifest.mjs');
    const { regressionInputs } = await import('./policy.mjs');
    const { packages } = await loadLibraryManifest();
    const plans = await regressionInputs();
    assert.deepEqual([...plans.keys()].sort(), packages.map(entry => entry.slug).sort());
    for (const { slug, directory } of packages) {
        for (const { demo } of plans.get(slug).plan) {
            await access(join(directory, 'docs', 'demos', demo + '.demo.tsx'));
        }
    }
});
