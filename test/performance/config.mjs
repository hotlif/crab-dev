import { statSync } from 'node:fs';
import { join } from 'node:path';
import { catalog } from './catalog.mjs';

// Durations are in milliseconds. A relative regression must also exceed the noise floor.
export const samples = 5;
export const viewport = { width: 1440, height: 900 };
export const budgets = {
    interaction: { label: '交互耗时', unit: 'ms', max: 350, noise: 80 },
    draw: { label: '复杂交互耗时', unit: 'ms', max: 600, noise: 120 },
    drag: { label: '拖动全程', unit: 'ms', max: 1000, noise: 200 },
    batch: { label: '批量操作耗时', unit: 'ms', max: 1000, noise: 180 },
    tooltip: { label: '悬停至可见', unit: 'ms', max: 900, noise: 150 },
    document: { label: '文档打开耗时', unit: 'ms', max: 3000, noise: 500 },
    globalBytes: { label: '全局令牌 ESM', unit: 'B', max: 40960, noise: 512 },
    semanticBytes: { label: '语义令牌 ESM', unit: 'B', max: 204800, noise: 2048 },
    latency: { label: '响应耗时', unit: 'ms', max: 250, noise: 45 },
    close: { label: '退场耗时', unit: 'ms', max: 600, noise: 65 },
    frames: { label: '帧率', unit: 'FPS', min: 30, noise: 8 },
    p95: { label: 'P95 帧间隔', unit: 'ms', max: 80, noise: 20 },
    longTasks: { label: '长任务', unit: '次', max: 5, noise: 2 },
    nodes: { label: '挂载行数', unit: '行', max: 60, noise: 4 },
    heap: { label: 'JS 堆占用', unit: 'MiB', max: 180, noise: 25 },
};
export const scenarios = [
    ...catalog,
    ...['global', 'semantic'].map(layer => ({
        slug: 'rc-token-' + layer, id: 'esm', name: '发布产物体积', static: true, metrics: [layer + 'Bytes'],
    })),
    { slug: 'rc-dialog', demo: 'base', id: 'open', name: '打开确认对话框', metrics: ['latency'] },
    { slug: 'rc-dialog', demo: 'base', id: 'dismiss', name: '按 Esc 关闭', metrics: ['close'] },
    { slug: 'rc-tree', demo: 'expand-all', id: 'expand', name: '展开全部节点', metrics: ['latency'] },
    { slug: 'rc-tree', demo: 'expand-all', id: 'collapse', name: '折叠全部节点', metrics: ['close'] },
    { slug: 'rc-virtual', demo: 'million', id: 'jump', name: '百万行首尾跳转', stress: true, metrics: ['latency', 'nodes', 'heap'] },
    ...['x', 'y'].map(axis => ({
        slug: 'rc-table', demo: 'largeScale', id: axis, stress: true,
        name: '千行千列 · ' + (axis === 'x' ? '横向滚动' : '纵向滚动'),
        metrics: ['frames', 'p95', 'longTasks', 'nodes', 'heap'],
    })),
];

export function assertCoverage(packages) {
    const expected = new Set(packages.map(entry => entry.slug));
    const seen = new Set();
    for (const scenario of scenarios) {
        const { slug, id, metrics, demo } = scenario;
        const key = slug + '/' + id;
        if (!expected.has(slug) || seen.has(key) || !id || (!demo && !scenario.static)
            || !metrics.length || metrics.some(metric => !Object.hasOwn(budgets, metric))) {
            throw Error('Invalid performance scenario: ' + key);
        }
        seen.add(key);
    }
    const missing = [...expected].filter(slug => !scenarios.some(s => s.slug === slug));
    if (missing.length) throw Error('Missing performance scenarios: ' + missing.join(', '));
}

export function planFor(name, record = false) {
    if (name === undefined) return scenarios;
    if (record) throw Error('Recording requires a full performance run');
    const slug = name.replace(/^@crab-dev\//, '');
    const matches = scenarios.filter(s => s.slug === slug);
    if (!matches.length) throw Error('Unknown performance package: ' + name);
    return matches;
}

// Only the reference checkout can lack a package or a newly introduced demo.
// Keep the other scenarios of that same package in the paired comparison.
export function referencePlan(selected, packages) {
    const directories = new Map(packages.map(({ slug, directory }) => [slug, directory]));
    const added = new Set();
    const addedScenarios = [];
    const plan = selected.filter(({ slug, demo, id, static: artifact }) => {
        const directory = directories.get(slug);
        if (!directory) {
            added.add(slug);
            return false;
        }
        if (!artifact && !statSync(join(directory, 'docs', 'demos', demo + '.demo.tsx'), { throwIfNoEntry: false })) {
            addedScenarios.push(slug + '/' + id);
            return false;
        }
        return true;
    });
    return { plan, added: [...added], addedScenarios };
}

export function assertPrepared(built, run, revision, slugs) {
    if (!run || built.run !== run || built.revision !== revision
        || JSON.stringify(built.slugs) !== JSON.stringify(slugs)) throw Error('Stale or incomplete workbenches');
}
