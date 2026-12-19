import assert from 'node:assert/strict';
import test from 'node:test';
import { assertPrepared } from './config.mjs';

test('only restores the exact run, revision and package plan', () => {
    const receipt = { run: '1234', revision: 'head', slugs: ['a', 'b'] };
    assertPrepared(receipt, '1234', 'head', ['a', 'b']);
    assert.throws(() => assertPrepared(receipt, '1235', 'head', ['a', 'b']));
    assert.throws(() => assertPrepared(receipt, '1234', 'base', ['a', 'b']));
    assert.throws(() => assertPrepared(receipt, '1234', 'head', ['a']));
    assert.throws(() => assertPrepared({ ...receipt, run: undefined }, undefined, 'head', ['a', 'b']));
});

test('a new demo in an existing package does not hide the reference measurements for its siblings', async t => {
    const { mkdtemp, mkdir, rm, writeFile } = await import('node:fs/promises');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { referencePlan } = await import('./config.mjs');
    const { baselineFor, metricsFor, performanceFacts } = await import('./policy.mjs');
    const directory = await mkdtemp(join(tmpdir(), 'crab-reference-'));
    t.after(() => rm(directory, { recursive: true, force: true }));
    const slug = 'rc-date-picker';
    const date = { slug, id: 'datePicker', demo: 'datePicker', metrics: ['draw', 'heap'] };
    const range = { ...date, id: 'rangePicker', demo: 'rangePicker' };
    const added = { slug: 'rc-upload', id: 'basic', demo: 'basic' };
    const token = { slug: 'rc-token-global', id: 'esm', static: true };
    await mkdir(join(directory, 'docs/demos'), { recursive: true });
    await writeFile(join(directory, 'docs/demos/datePicker.demo.tsx'), '');
    const selected = [date, range, added, token];
    const packages = [{ slug, directory }, { slug: token.slug, directory }];
    const reference = referencePlan(selected, packages);
    assert.deepEqual(reference.plan, [date, token]);
    assert.deepEqual(reference.added, [added.slug]);
    assert.deepEqual(reference.addedScenarios, [slug + '/rangePicker']);
    const previous = { slug, id: date.id, samples: { draw: Array(5).fill(100), heap: Array(5).fill(10) } };
    const report = { ...reference, results: [previous] };
    assert.deepEqual(baselineFor(date, report), { draw: 100, heap: 10 });
    assert.equal(baselineFor(range, report), undefined);
    assert.equal(baselineFor(added, report), undefined);
    assert.throws(() => baselineFor(date, { ...report, results: [] }), /Missing baseline/);
    assert.equal(metricsFor(slug, report, reference.plan).length, 2);
    // The partial reference alone must never count as complete promotion evidence.
    assert.equal(performanceFacts(slug, [report]).measured, false);
    await writeFile(join(directory, 'docs/demos/rangePicker.demo.tsx'), '');
    assert.deepEqual(referencePlan(selected, packages).plan, [date, range, token]);
});
