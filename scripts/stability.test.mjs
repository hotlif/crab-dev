import test from "node:test";
import assert from "node:assert/strict";
import { coverage, blockers, levels } from "./stability.mjs";

const facts = { regression: { total: 1, passed: 1 }, lifecycle: { passed: true, stress: true }, performance: { measured: true, passed: true, stress: true, sustained: true }, unit: 5, visual: 2, demos: 2, docs: true, coverage: { lines: 90, branches: 85 } };
const review = {
    p0: 0, p1: 0, api: "frozen", days: 90, projects: 3,
    checks: ["engineering", "behavior", "docs", "accessibility", "browsers", "performance", "compatibility", "visual"],
    revision: "a".repeat(40), evidence: "docs/review.md",
};
const entry = { status: "stable", designCoverage: { crab: "verified" }, stability: review };

test("LCOV includes source only, handles Windows paths and never rounds up to a gate", () => {
    const report = "SF:src\\a.ts\r\nLF:10001\r\nLH:9000\r\nBRF:20\r\nBRH:17\r\nend_of_record\r\n"
        + "SF:src/__tests__/helper.ts\nLF:400\nLH:400\nend_of_record\nSF:docs/demo.ts\nLF:10\nLH:10\nend_of_record";
    assert.deepEqual(coverage(report), { lines: 89.99, branches: 85 });
    assert.equal(coverage(""), null);
    assert.equal(coverage("SF:src/a.ts\nLF:10\nLH:7\nBRF:0\nBRH:0\nend_of_record").branches, null);
});

test("no automatic promotion and no missing evidence treated as a pass", () => {
    assert.deepEqual(levels, ["experimental", "alpha", "beta", "rc", "stable", "deprecated"]);
    assert.deepEqual(blockers({ ...entry, status: "experimental", stability: null }, facts), []);
    for (const status of levels.slice(1, 5)) {
        assert.ok(blockers({ ...entry, status, stability: undefined }, facts).length);
        assert.deepEqual(blockers({ ...entry, status }, facts), []);
    }
    for (const patch of [{ p0: 1 }, { p1: 1 }, { days: 89 }, { projects: 2 }, { api: "partial" }, { checks: [] }, { evidence: "../outside" }, { revision: "" }]) {
        assert.ok(blockers({ ...entry, stability: { ...review, ...patch } }, facts).length);
    }
    assert.ok(blockers({ ...entry, designCoverage: { crab: "partial" } }, facts).length);
    assert.ok(blockers(entry, { ...facts, coverage: { lines: 99, branches: 84.99 } }).length);
    assert.ok(blockers(entry, { ...facts, coverage: null }).length);
    assert.ok(blockers({ ...entry, status: "deprecated" }, facts).length);
    assert.ok(blockers({ ...entry, status: "unknown" }, facts).length);
});

test("utility packages skip visual evidence only", () => {
    const utility = { ...entry, designCoverage: { crab: "not-applicable" }, stability: { ...review, checks: review.checks.slice(0, -1) } };
    assert.deepEqual(blockers(utility, { ...facts, visual: 0 }), []);
    assert.ok(blockers(utility, { ...facts, unit: 0 }).length);
    assert.ok(blockers(utility, { ...facts, docs: false }).length);
    assert.ok(blockers(utility, { ...facts, coverage: null }).length);
});

test("alpha and beta gates accept only the evidence required at their stage", () => {
    const alpha = { ...entry, status: "alpha", stability: { revision: review.revision, evidence: review.evidence, p0: 0, checks: ["engineering", "behavior"] } };
    const initial = { ...facts, coverage: { lines: 60, branches: null } };
    assert.deepEqual(blockers(alpha, initial), []);
    assert.ok(blockers(alpha, { ...initial, coverage: { lines: 59.99 } }).length);
    const beta = { ...entry, status: "beta", stability: { ...review, days: 14, projects: 1, p1: 2, api: "partial" } };
    assert.deepEqual(blockers(beta, { ...facts, coverage: { lines: 80, branches: null } }), []);
    assert.ok(blockers({ ...beta, status: "rc" }, facts).length);
    assert.deepEqual(blockers({ ...alpha, slug: "rc-token-global" }, { ...facts, coverage: null, unit: 0 }), []);
});

test("dialog checklist matches the Alpha gate and excludes later requirements", () => {
    const checks = [];
    const missing = blockers({ ...entry, status: "alpha", stability: undefined }, facts, checks);
    assert.deepEqual(checks.filter(([, met]) => !met).map(([label]) => label), missing);
    assert.ok(checks.some(([label, met]) => label === "行覆盖率 ≥ 60%" && met));
    assert.ok(!checks.some(([label]) => label.includes("分支覆盖率")));
});

test("performance evidence is cumulative from Alpha through Stable", () => {
    const evidence = {};
    for (const [status, key] of Object.entries({ alpha: "measured", beta: "passed", rc: "stress", stable: "sustained" })) {
        const check = () => blockers({ ...entry, status }, { ...facts, performance: evidence });
        assert.ok(check().length);
        evidence[key] = true;
        assert.deepEqual(check(), []);
    }
});

test("global tokens skip UI coverage but cannot skip the package size gate", () => {
    const token = { ...entry, slug: "rc-token-global", status: "alpha" };
    assert.ok(blockers(token, { ...facts, performance: null }).includes("令牌产物已测量"));
});

test("lifecycle evidence is required for runtime packages only", () => {
    const missing = { ...facts, lifecycle: undefined };
    assert.ok(blockers(entry, missing).includes("生命周期检测通过"));
    assert.ok(blockers(entry, { ...facts, lifecycle: { passed: true } }).includes("40 轮生命周期压力测试通过"));
    assert.deepEqual(blockers({ ...entry, slug: "rc-token-global" }, missing), []);
});

test("demo regressions gate every promotion, without promoting experimental components", () => {
    const label = "官网交互回归通过";
    for (const status of ["alpha", "beta", "rc", "stable"]) {
        const product = { ...entry, status };
        assert.ok(blockers(product, { ...facts, regression: undefined }).includes(label));
        assert.ok(blockers(product, { ...facts, regression: { total: 0, passed: 0 } }).includes(label));
        assert.ok(blockers(product, { ...facts, regression: { total: 2, passed: 1 } }).includes(label));
        assert.deepEqual(blockers(product, { ...facts, regression: { total: 2, passed: 2 } }), []);
    }
    assert.deepEqual(blockers({ ...entry, status: "experimental" }, { ...facts, regression: { total: 2, passed: 0 } }), []);
});

test("an experimental package cannot claim partial review credit without matching evidence", async () => {
    const { loadLibraryManifest } = await import("./library-manifest.mjs");
    const { audit, readBaseline } = await import("./stability.mjs");
    const { packages } = await loadLibraryManifest();
    const candidate = {
        ...packages[0], status: "experimental",
        stability: { ...review, checks: ["behavior"], evidence: "docs/missing-review.md" },
    };
    const [row] = await audit([candidate], await readBaseline());
    assert.ok(row.errors.includes("验收记录缺失或提交不匹配"));
    assert.ok(row.gaps.includes("验收记录"));
});
