import test from 'node:test';
import assert from 'node:assert/strict';
import { lifecycleFacts, inspect } from './lifecycle-policy.mjs';

const point = (round, listeners = 10) => ({ round, listeners, roots: 0, nodes: 40, heap: 2000 });
const points = [point(4), point(6), point(10)];
test('rejects retained roots and repeated listener growth, tolerates warm-up', () => {
    assert.equal(inspect(points), '通过');
    assert.equal(inspect([point(4), point(6, 11), point(10, 11)]), '通过');
    assert.equal(inspect([point(4), point(6, 11), point(10, 12)]), '监听增长');
    assert.equal(inspect([...points.slice(0, 2), { ...point(10), roots: 1 }]), '旧根残留');
    assert.equal(inspect([...points.slice(0, 2), { ...point(10), heap: 5000 }]), '需复测');
});
test('requires every scenario and refuses incomplete evidence', () => {
    const result = { slug: 'rc-tree', id: 'expand', points };
    const report = { rounds: 10, results: [result] };
    assert.equal(lifecycleFacts('rc-tree', report).passed, false);
    report.results.push({ ...result, id: 'collapse' });
    assert.equal(lifecycleFacts('rc-tree', report).passed, true);
    report.results[1].points = [point(4)];
    assert.equal(lifecycleFacts('rc-tree', report).passed, false);
    assert.equal(lifecycleFacts('rc-token-global', report).label, '不适用');
});
