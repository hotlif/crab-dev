import { scenarios } from './config.mjs';

export function inspect(points, rounds = 10) {
    const checkpoints = [4, Math.floor(rounds * 0.6), rounds];
    if (!Number.isInteger(rounds) || rounds < 10 || points?.length !== 3 ||
        !checkpoints.every((round, i) => points[i]?.round === round &&
            ['roots', 'listeners', 'nodes', 'heap'].every(key => Number.isSafeInteger(points[i][key]) && points[i][key] >= 0))) return '未完成';
    const [start, mid, end] = points;
    if (end.roots > 0) return '旧根残留';
    if (end.listeners > mid.listeners && mid.listeners > start.listeners) return '监听增长';
    // Trends require a second run and a retaining path before treating them as leaks.
    if (end.heap - start.heap > 2048 || end.nodes - start.nodes > 20 || end.listeners > mid.listeners) return '需复测';
    return '通过';
}

export function lifecycleFacts(slug, report) {
    const plan = scenarios.filter(s => s.slug === slug);
    if (plan.length && plan.every(s => s.static)) return { label: '不适用', passed: false, results: [] };
    const results = plan.map(s => {
        const result = report?.results.find(r => r.slug === slug && r.id === s.id);
        const label = result && !result.error && report.rounds >= 10 ? inspect(result.points, report.rounds) : '未完成';
        return { ...result, name: s.name, label };
    });
    const failed = results.find(r => r.label !== '通过');
    return { results, label: failed?.label ?? (results.length ? '通过' : '未完成'), passed: Boolean(results.length && !failed) };
}

export function lifecycleSummary(report) {
    if (!Array.isArray(report?.results) || ![10, 40].includes(report.rounds)) return '**生命周期检测** · 未完成';
    const plan = scenarios.filter(s => !s.static);
    const issues = [];
    let passed = 0;
    for (const { slug, id } of plan) {
        const result = report.results.find(r => r?.slug === slug && r.id === id);
        const label = result && !result.error ? inspect(result.points, report.rounds) : '未完成';
        if (label === '通过') passed++;
        else issues.push(slug + '/' + id + ' ' + label);
    }
    return '**生命周期检测** · 同页重挂载 ' + report.rounds + ' 轮 · ' + passed + ' / ' + plan.length
        + ' 场景通过' + (issues.length ? '\n\n' + issues.join('、') : ' · 未发现旧根残留或监听持续增长');
}
