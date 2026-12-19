import assert from 'node:assert/strict';
import test from 'node:test';
import { buildComment, publish, snapshot } from './comment.mjs';
import { metricsFor } from './policy.mjs';
import { readFileSync } from 'node:fs';

const head = 'a'.repeat(40);
const base = 'b'.repeat(40);
const meta = { head, base, url: 'https://github.com/hotlif/crab-dev/actions/runs/42', status: 'success' };
const metric = { slug: 'rc-test', name: '示例', label: '耗时', unit: 'ms', value: 40, baseline: 50, max: 100, noise: 5 };
const data = { revision: head, base, rows: [
    metric, { ...metric, label: '响应', value: 70 },
    { ...metric, label: '帧率', min: 30, max: undefined, unit: 'FPS', value: 60 },
    { ...metric, label: '波动', value: 48 }, { ...metric, label: '新增', baseline: null },
    { ...metric, label: '零值', baseline: 0, value: 8 },
    { ...metric, label: '超限', baseline: 120, value: 119 },
] };

test('PR comment respects metric direction, noise, zero and absent baselines and independent limits', () => {
    const body = buildComment(meta, data);
    assert.match(body, /提升 2.*下降 2.*稳定 2.*无基线 1/);
    assert.match(body, /帧率.*50 FPS.*60 FPS.*20%/);
    assert.match(body, /响应.*回退/);
    assert.match(body, /超限.*超出预算/);
    assert.match(body, /<details>.*稳定/s);
    assert.doesNotMatch(body, /Infinity|NaN/);
    assert.match(body, /未通过/);
});

test('incomplete reports and untrusted names cannot produce a misleading success or mention', () => {
    assert.match(buildComment(meta, null), /未完成/);
    assert.match(buildComment(meta, { ...data, revision: base }), /未完成/);
    const body = buildComment(meta, { ...data, rows: [{ ...metric, name: '@someone | <img> [x](https://example.com)' }] });
    assert.doesNotMatch(body, /@someone|<img>|example.com/);
    assert.ok(buildComment(meta, { ...data, rows: Array(1500).fill(metric) }).length < 65000);
});

test('all recorded performance metrics fit the GitHub comment and agree with the gate', () => {
    const run = JSON.parse(readFileSync(new URL('./history.json', import.meta.url))).at(-1);
    const metrics = [...new Set(run.results.map(r => r.slug))].flatMap(slug => metricsFor(slug, run));
    const body = buildComment({ ...meta, head: run.revision, base: run.base }, snapshot(run, metrics));
    assert.ok(body.includes(metrics.length + ' 项指标'));
    assert.equal(body.includes('未通过'), metrics.some(m => !m.pass));
    assert.ok(body.length < 65000);
});

test('publish creates once, updates its own comment, ignores stale commits and handles forks', async () => {
    const run = { id: 42, run_attempt: 1, head_sha: head, head_branch: 'feature', head_repository: { id: 88, owner: { login: 'fork' } }, pull_requests: [] };
    const pr = { number: 9, state: 'open', head: { sha: head, ref: 'feature', repo: { id: 88 } }, base: { sha: base } };
    const comments = [];
    const issues = {
        listComments: () => comments,
        createComment: ({ body }) => comments.push({ user: { login: 'github-actions[bot]' }, id: 12, body }),
        updateComment: ({ body, comment_id }) => { assert.equal(comment_id, 12); comments[1].body = body; },
    };
    const github = {
        rest: { issues, pulls: { get: () => ({ data: pr }), list: () => [pr] } },
        paginate: fn => fn(),
    };
    const send = () => publish(github, { owner: 'hotlif', repo: 'crab-dev' }, run, meta, data);
    comments.push({ id: 8, user: { login: 'human' }, body: '<!-- crab-performance:1:1 -->' });
    await send();
    assert.equal(comments.length, 2);
    run.pull_requests = [{ number: 9 }];
    run.run_attempt++;
    await send();
    assert.equal(comments.length, 2);
    assert.match(comments[1].body, /crab-performance:42:2/);
    run.run_attempt--;
    await send();
    assert.match(comments[1].body, /crab-performance:42:2/);
    pr.head.sha = base;
    run.id++;
    await send();
    assert.match(comments[1].body, /crab-performance:42:2/);
});

test('PR lifecycle evidence must belong to this head and cannot inject untrusted labels', () => {
    const lifecycle = { revision: head, rounds: 10, results: [{ slug: '@someone', id: 'bad' }] };
    const body = buildComment({ ...meta, lifecycle }, data);
    assert.match(body, /生命周期检测.*10 轮.*0 \/ \d+/);
    assert.doesNotMatch(body, /@someone/);
    assert.match(buildComment({ ...meta, lifecycle: { ...lifecycle, revision: base } }, data), /生命周期检测.*未完成/);
});

test('the comment includes the lifecycle verdict for every browser scenario', async () => {
    const { scenarios } = await import('./config.mjs');
    const results = scenarios.filter(s => !s.static).map(({ slug, id }) => ({
        slug, id, points: [4, 6, 10].map(round => ({ round, nodes: 10, roots: 0, listeners: 2, heap: 30 })),
    }));
    const lifecycle = { revision: head, rounds: 10, results };
    assert.match(buildComment({ ...meta, lifecycle }, data), /未发现旧根残留或监听持续增长/);
    results[0].points[2].roots = 1;
    assert.match(buildComment({ ...meta, lifecycle, status: 'failure' }, data), /旧根残留/);
});
