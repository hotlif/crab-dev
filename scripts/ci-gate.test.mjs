import { scenarios } from '../test/performance/config.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { requiredJobs, checkJobs, checkEvidence, timingRows } from './ci-gate.mjs';

const uiStep = { name: 'Test UI regressions in production component demos', conclusion: 'success' };
const jobs = requiredJobs.map(name => ({
    name, conclusion: 'success', steps: name.endsWith('/ workspace-remaining-and-docs') ? [uiStep] : [],
}));
test('requires both platforms and all test shards, including lifecycle evidence', () => {
    assert.equal(new Set(requiredJobs).size, 26);
    assert.ok(requiredJobs.includes('checks (windows-latest) / DatePicker browser 3/3'));
    assert.ok(requiredJobs.includes('lifecycle'));
    checkJobs(jobs);
    for (const status of ['failure', 'skipped', 'cancelled', null]) {
        assert.throws(() => checkJobs([...jobs.slice(1), { ...jobs[0], conclusion: status }]));
    }
    assert.throws(() => checkJobs(jobs.slice(1)));
    assert.throws(() => checkJobs([...jobs, jobs[0]]));
});

test('requires the production UI step on both platforms even when the parent job succeeds', () => {
    for (const docs of jobs.filter(job => job.steps.length)) {
        for (const steps of [undefined, [], [uiStep, uiStep], [{ ...uiStep, conclusion: 'skipped' }]]) {
            assert.throws(() => checkJobs(jobs.map(job => job === docs ? { ...job, steps } : job)), /UI regression/);
        }
    }
});

test('rejects stale, missing and duplicated performance or lifecycle evidence', () => {
    const comparison = { revision: 'head', base: 'base',
        rows: scenarios.flatMap(s => s.metrics.map(key => ({ slug: s.slug, id: s.id, key, value: 1 }))) };
    const points = [4, 6, 10].map(round => ({ round, roots: 0, nodes: 1, listeners: 1, heap: 1 }));
    const memory = { revision: 'head', rounds: 10, dirty: false,
        results: scenarios.filter(s => !s.static).map(({ slug, id }) => ({ slug, id, points })) };
    checkEvidence(comparison, memory, 'head', 'base');
    assert.throws(() => checkEvidence(comparison, { ...memory, dirty: true }, 'head', 'base'));
    assert.throws(() => checkEvidence({ ...comparison, rows: comparison.rows.map(r => ({ ...r, key: 'other' })) }, memory, 'head', 'base'));
    assert.throws(() => checkEvidence(comparison, { ...memory, results: memory.results.map(r => ({ ...r, points: [] })) }, 'head', 'base'));
    assert.throws(() => checkEvidence(comparison, memory, 'head', 'old'));
    assert.throws(() => checkEvidence(comparison, memory, 'old', 'base'));
    assert.throws(() => checkEvidence(comparison, { ...memory, rounds: 1 }, 'head', 'base'));
    assert.throws(() => checkEvidence(comparison, { ...memory, results: memory.results.slice(1) }, 'head', 'base'));
    assert.throws(() => checkEvidence({ ...comparison, rows: comparison.rows.slice(1) }, memory, 'head', 'base'));
    assert.throws(() => checkEvidence(comparison, { ...memory, results: [...memory.results.slice(1), memory.results.at(-1)] }, 'head', 'base'));
});

test('timings separate queue and execution and skip incomplete timestamps', () => {
    const start = '2026-01-01T00:00:00Z';
    const job = { name: requiredJobs[0], created_at: start, started_at: '2026-01-01T00:00:04Z',
        completed_at: '2026-01-01T00:00:14Z', steps: [
            { name: 'Build package group', started_at: '2026-01-01T00:00:06Z', completed_at: '2026-01-01T00:00:10Z' },
            { ...uiStep, started_at: '2026-01-01T00:00:10Z', completed_at: '2026-01-01T00:00:13Z' },
        ] };
    assert.deepEqual(timingRows([job, { name: 'quality-gate', started_at: start }]),
        [['ubuntu-latest', '4', '10', '0', '4', '3']]);
});
