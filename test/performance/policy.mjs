import { budgets, samples, scenarios } from './config.mjs';

export function evaluate(values, budget, baseline = null) {
    const { min, max, noise } = budget;
    if (!values.length || !values.every(v => Number.isFinite(v) && v >= 0)
        || Number.isFinite(min) === Number.isFinite(max) || !Number.isFinite(noise) || noise < 0
        || (baseline !== null && (!Number.isFinite(baseline) || baseline < 0))) throw Error('Invalid performance samples or budget');
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const value = (sorted[mid] + sorted[sorted.length - mid - 1]) / 2;
    const delta = value - baseline;
    const regression = baseline !== null && (min == null ? delta : -delta) > Math.max(noise, baseline * 0.25);
    const change = baseline ? Math.round(delta * 1000 / baseline) / 10 : null;
    return { value, baseline, change, regression, pass: !regression && (min == null ? value <= max : value >= min) };
}

// Recompute gates from raw samples. Never trust a stored pass flag.
export function metricsFor(slug, run, plan = scenarios) {
    const metrics = [];
    for (const scenario of plan.filter(s => s.slug === slug)) {
        const result = run?.results.find(r => r.slug === slug && r.id === scenario.id);
        if (!result) return [];
        for (const key of scenario.metrics) {
            const values = result.samples[key];
            if (!Array.isArray(values) || values.length !== (scenario.static ? 1 : samples)) throw Error('Incomplete samples for ' + slug + '/' + scenario.id);
            const budget = { ...budgets[key] };
            if (scenario.fixedDelay && key === scenario.metrics[0]) {
                budget.max += scenario.fixedDelay;
                budget.label = '含固定等待的交互耗时';
            }
            metrics.push({ ...budget, key, scenario, ...evaluate(values, budget, result.baseline?.[key]) });
        }
    }
    return metrics;
}

export function baselineFor(scenario, baseline) {
    const { slug, id } = scenario;
    if (baseline.added?.includes(slug) || baseline.addedScenarios?.includes(slug + '/' + id)) return undefined;
    const previous = metricsFor(slug, baseline, [scenario]);
    if (previous.length !== scenario.metrics.length) throw Error('Missing baseline for ' + slug + '/' + id);
    return Object.fromEntries(previous.map(m => [m.key, m.value]));
}

function hasComparison(run, metrics) {
    return Boolean(run.environment) && run.base !== run.revision
        && [run.base, run.revision].every(sha => /^[a-f0-9]{40}$/.test(sha) && !/^0+$/.test(sha))
        && metrics.every(m => m.baseline !== null);
}

export function performanceFacts(slug, history) {
    const latest = history.at(-1);
    const metrics = metricsFor(slug, latest);
    const measured = metrics.length > 0;
    const passed = measured && metrics.every(m => m.pass);
    const stress = passed && metrics.some(m => m.scenario.stress || m.scenario.static) && hasComparison(latest, metrics);
    const recent = history.slice(-3);
    const sustained = stress && new Set(recent.map(r => r.revision)).size === 3 && recent.every(run => {
        const previous = metricsFor(slug, run);
        return run.environment === latest.environment && previous.length === metrics.length
            && previous.every(m => m.pass) && hasComparison(run, previous);
    });
    return { measured, passed, stress, sustained };
}

export function appendHistory(history, run, baseline) {
    if (baseline && (baseline.revision === run.revision || run.base !== baseline.revision
        || run.environment !== baseline.environment)) throw Error('Invalid performance comparison');
    const previous = history.filter(item => item.revision !== run.revision);
    // Seed trends on first comparison. Later comparisons must not reorder published revisions.
    if (!previous.length && baseline) previous.push(baseline);
    return [...previous, run].slice(-10);
}
