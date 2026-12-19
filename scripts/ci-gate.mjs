import { inspect } from '../test/performance/lifecycle-policy.mjs';
import { scenarios } from '../test/performance/config.mjs';

// Keep the contract separate from the workflow matrix so dropping a shard fails closed.
const platformJobs = [
    'Build shared packages', 'Build group-1', 'Build group-2', 'Build group-3',
    'DatePicker browser 1/3', 'DatePicker browser 2/3', 'DatePicker browser 3/3',
    'workspace-a-m-and-library', 'workspace-remaining-and-docs', 'required-1', 'required-2',
];
export const requiredJobs = [
    ...['ubuntu-latest', 'windows-latest'].flatMap(os => platformJobs.map(name => 'checks (' + os + ') / ' + name)),
    'workbench (current)', 'workbench (reference)', 'performance', 'lifecycle',
];

const uiStep = 'Test UI regressions in production component demos';

export function checkJobs(jobs) {
    const incomplete = requiredJobs.filter(name => {
        const matches = jobs.filter(job => job.name === name);
        return matches.length !== 1 || matches[0].conclusion !== 'success';
    });
    if (incomplete.length) throw Error('Missing, duplicate or unsuccessful checks: ' + incomplete.join(', '));
    for (const job of jobs.filter(item => item.name.endsWith('/ workspace-remaining-and-docs'))) {
        const ui = job.steps?.filter(step => step.name === uiStep);
        if (ui?.length !== 1 || ui[0].conclusion !== 'success') {
            throw Error('Missing or unsuccessful UI regression step in ' + job.name);
        }
    }
}

export function checkEvidence(comparison, memory, head, base) {
    if (comparison.revision !== head || comparison.base !== base || memory.revision !== head) {
        throw Error('Evidence from another revision');
    }
    const expected = scenarios.flatMap(s => s.metrics.map(key => [s.slug, s.id, key].join('/')));
    const actual = comparison.rows.map(row => [row.slug, row.id, row.key].join('/'));
    if (!expected.length || JSON.stringify(actual.sort()) !== JSON.stringify(expected.sort())
        || comparison.rows.some(row => !Number.isFinite(row.value))) throw Error('Incomplete performance report');
    const plan = scenarios.filter(s => !s.static);
    const results = new Set(memory.results.map(r => r.slug + '/' + r.id));
    if (memory.dirty !== false || memory.rounds !== 10
        || memory.results.some(r => r.error || !['通过', '需复测'].includes(inspect(r.points, memory.rounds))) || memory.results.length !== plan.length
        || plan.some(s => !results.has(s.slug + '/' + s.id))) throw Error('Incomplete lifecycle report');
}

// Aggregate runner seconds. Concurrent jobs overlap, so these are not wall times.
export function timingRows(jobs) {
    const totals = new Map();
    const seconds = (a, b) => Math.max(0, (Date.parse(b) - Date.parse(a)) / 1000) || 0;
    for (const job of jobs) {
        if (!requiredJobs.includes(job.name) || !job.completed_at) continue;
        const group = job.name.match(/^checks \(([^)]+)\)/)?.[1] ?? job.name;
        const values = totals.get(group) ?? [0, 0, 0, 0, 0];
        values[0] += seconds(job.created_at, job.started_at);
        values[1] += seconds(job.started_at, job.completed_at);
        for (const step of job.steps) {
            const elapsed = seconds(step.started_at, step.completed_at);
            if (/install dependencies|Install test harness|Install the pinned browser/.test(step.name)) values[2] += elapsed;
            if (/^Build /.test(step.name)) values[3] += elapsed;
            if (step.name === uiStep || /^Run .*tests|^Run project|^Measure base|^Enforce absolute|^Check same-document/.test(step.name)) values[4] += elapsed;
        }
        totals.set(group, values);
    }
    return Array.from(totals, ([group, values]) => [group, ...values.map(String)]);
}
