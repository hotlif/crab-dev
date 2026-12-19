import { lifecycleSummary } from './lifecycle-policy.mjs';
import { evaluate } from './policy.mjs';

// Only transfer data across the read-only PR / writable workflow boundary.
export function snapshot(run, metrics) {
    return {
        revision: run.revision, base: run.base,
        rows: metrics.map(({ scenario, key, label, unit, value, baseline, max, min, noise }) =>
            ({ slug: scenario.slug, id: scenario.id, key, name: scenario.name, label, unit, value, baseline, max, min, noise })),
    };
}

const clean = value => String(value).replaceAll('/', ' · ').replace(/[^\p{L}\p{N} ·（）%-]/gu, '').slice(0, 80);
const groups = ['提升', '下降', '稳定', '无基线'];

function compare(row) {
    const { min, max, value, noise, baseline } = row;
    if ((min != null && !Number.isFinite(min)) || (max != null && !Number.isFinite(max))
        || baseline === undefined) throw Error('Invalid comparison');
    const { change, regression, pass } = evaluate([value], row, baseline);
    const higher = min != null;
    const gain = (higher ? 1 : -1) * (value - baseline);
    const group = baseline === null ? 3 : Math.abs(gain) <= noise ? 2 : gain > 0 ? 0 : 1;
    const over = higher ? value < min : value > max;
    const unit = clean(row.unit);
    const format = n => n === null ? '—' : n + ' ' + unit;
    const diff = change === null ? baseline === null ? '—' : format(Math.abs(gain)) : Math.abs(change) + '%';
    const reason = [regression && '显著回退', over && '超出预算'].filter(Boolean).join('、');
    const limit = (higher ? '≥ ' + min : '≤ ' + max) + ' ' + unit;
    const cells = [clean(row.slug), clean(row.name), clean(row.label), format(baseline), format(value),
        groups[group] + ' ' + diff, limit, reason || '通过'];
    return { group, pass, delta: Math.abs(change ?? 0), line: '| ' + cells.join(' | ') + ' |' };
}

export function buildComment({ head, base, url, artifact, status, lifecycle }, data) {
    const link = artifact ? ' · [完整报告与 Trace](' + artifact + ')' : '';
    const header = '## ⚡ Crab UI 性能对比报告\n\n基线 `' + base.slice(0, 8) + '` → 当前 `' + head.slice(0, 8)
        + '` · [Actions 日志](' + url + ')' + link
        + '\n\n' + lifecycleSummary(lifecycle?.revision === head ? lifecycle : null);
    const incomplete = header + '\n\n⚠️ **性能检查未完成**，本次没有可用的完整对比结果。请查看运行日志。';
    if (!data || data.revision !== head || data.base !== base) return incomplete;
    if (!Array.isArray(data.rows) || !data.rows.length) {
        const missing = Array.isArray(data.errors) ? data.errors.slice(0, 20).map(clean).join('、') : '';
        return incomplete + (missing ? '\n\n未完成场景：' + missing : '');
    }
    const rows = data.rows.map(compare).sort((a, b) => b.delta - a.delta);
    const failed = rows.filter(r => !r.pass);
    const counts = groups.map((label, i) => label + ' ' + rows.filter(r => r.group === i).length);
    const conclusion = status === 'success' && !failed.length ? '✅ 通过' : '❌ 未通过';
    let body = header + '\n\n**' + conclusion + '** · ' + new Set(data.rows.map(r => r.slug)).size
        + ' 个包 · ' + rows.length + ' 项指标 · ' + counts.join(' · ')
        + '\n\n' + (rows.length - failed.length) + ' 项达标，' + failed.length + ' 项未达标。'
        + (status !== 'success' && !failed.length ? ' 性能任务执行异常，请查看日志。' : '')
        + '\n\n帧率越高越好，耗时、内存和体积越低越好。容限内的变化归为稳定，基线为零时显示绝对差值。';
    const sections = [['🚫 未达标', failed], ...[1, 0, 3, 2].map(i =>
        [groups[i], rows.filter(r => r.pass && r.group === i)])];
    for (const [title, entries] of sections) {
        if (!entries.length) continue;
        const fold = title === '稳定';
        body += fold ? '\n\n<details><summary>稳定指标（' + entries.length + '）</summary>' : '\n\n### ' + title;
        body += '\n\n| 组件 | 场景 | 指标 | 基线 | 当前 | 变化 | 预算 | 结果 |\n|---|---|---|---:|---:|---:|---:|---|\n';
        for (const entry of entries) {
            if (Buffer.byteLength(body + entry.line) > 62000) {
                return body + (fold ? '\n</details>' : '') + '\n\n其余指标见 Actions 完整报告。';
            }
            body += entry.line + '\n';
        }
        if (fold) body += '\n</details>';
    }
    return body;
}

export async function publish(github, repo, run, meta, data) {
    const { pulls, issues } = github.rest;
    const candidates = run.pull_requests?.length ? run.pull_requests : await github.paginate(pulls.list, {
        ...repo, state: 'open', head: run.head_repository.owner.login + ':' + run.head_branch, per_page: 100,
    });
    const targets = candidates.filter(p => !meta.number || p.number === meta.number);
    if (targets.length !== 1) return;
    const number = targets[0].number;
    const comments = await github.paginate(issues.listComments, { ...repo, issue_number: number, per_page: 100 });
    const marker = /^<!-- crab-performance:(\d+):(\d+) -->/;
    const existing = comments.find(c => c.user?.login === 'github-actions[bot]' && marker.test(c.body));
    if (existing) {
        const [, id, attempt] = existing.body.match(marker);
        if (+id > run.id || (+id === run.id && +attempt > run.run_attempt)) return;
    }
    const { data: pr } = await pulls.get({ ...repo, pull_number: number });
    if (pr.state !== 'open' || pr.head.sha !== run.head_sha || pr.head.ref !== run.head_branch
        || pr.head.repo?.id !== run.head_repository.id) return;
    const base = run.pull_requests?.find(p => p.number === number)?.base?.sha ?? (/^[0-9a-f]{40}$/.test(meta.base) ? meta.base : pr.base.sha);
    const info = { ...meta, head: pr.head.sha, base };
    let report;
    try { report = buildComment(info, data); }
    catch { report = buildComment(info, null); }
    const body = '<!-- crab-performance:' + run.id + ':' + run.run_attempt + ' -->\n' + report;
    if (existing) await issues.updateComment({ ...repo, comment_id: existing.id, body });
    else await issues.createComment({ ...repo, issue_number: number, body });
}
