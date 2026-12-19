import test from 'node:test';
import assert from 'node:assert/strict';
import { requiredJobs, checkJobs } from './ci-gate.mjs';

const jobs = requiredJobs.map(name => ({ name, conclusion: 'success' }));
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
