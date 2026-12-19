import { execFileSync } from "node:child_process";
import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadLibraryManifest, repositoryRoot } from "./library-manifest.mjs";

import { recordedRegressions } from "../test/ui-regression/policy.mjs";
import { lifecycleFacts } from "../test/performance/lifecycle-policy.mjs";
import { performanceFacts } from "../test/performance/policy.mjs";

export async function readPerformanceHistory() {
    return JSON.parse(await readFile(resolve(repositoryRoot, "test/performance/history.json"), "utf8"));
}

export async function readLifecycleReport() {
    return JSON.parse(await readFile(resolve(repositoryRoot, ".website/public/performance/lifecycle.json"), "utf8"));
}

export const levels = ["experimental", "alpha", "beta", "rc", "stable", "deprecated"];
const gates = {
    alpha: { lines: 60, projects: 0, days: 0 },
    beta: { lines: 80, projects: 1, days: 14 },
    rc: { lines: 90, projects: 2, days: 30 },
    stable: { lines: 90, projects: 3, days: 90 },
};
const baselinePath = resolve(repositoryRoot, "stability-baseline.json");
const sha = /^[a-f0-9]{40}$/;
const hasReport = review => sha.test(review?.revision) && /^docs\/[\w/-]+\.md$/.test(review?.evidence);
const tokenOnly = entry => entry.slug === "rc-token-global";

// Wake emits LCOV summaries per file. Exclude fixtures, docs and tests, and
// round down so a displayed percentage can never clear a higher threshold.
export function coverage(text) {
    const totals = { LF: 0, LH: 0, BRF: 0, BRH: 0 };
    for (const record of text.replaceAll("\\", "/").split("end_of_record")) {
        if (!/^SF:src\/(?!.*__tests__\/)/m.test(record)) continue;
        for (const [, key, value] of record.matchAll(/^(LF|LH|BRF|BRH):(\d+)\r?$/gm)) totals[key] += Number(value);
    }
    const ratio = (hit, total) => total && hit <= total ? Math.floor(hit * 10000 / total) / 100 : null;
    const lines = ratio(totals.LH, totals.LF);
    return lines === null ? null : { lines, branches: ratio(totals.BRH, totals.BRF) };
}

export function blockers(entry, facts, checks = []) {
    const { status, stability: review = {} } = entry;
    if (!levels.includes(status)) return ["未知生命周期"];
    if (status === "deprecated") return typeof entry.deprecation === "string" && entry.deprecation.trim() ? [] : ["缺少迁移方案"];
    if (status === "experimental") return [];
    const gate = gates[status];
    const missing = [];
    function check(label, met) {
        checks.push([label, Boolean(met)]);
        if (!met) missing.push(label);
    }
    const candidate = status === "rc" || status === "stable";
    const visual = Object.values(entry.designCoverage).some(value => value !== "not-applicable");
    check("文档及演示", facts.docs && facts.demos);
    check("官网交互回归通过", facts.regression?.total > 0 && facts.regression.passed === facts.regression.total);
    const tokens = entry.slug === "rc-token-global" || entry.slug === "rc-token-semantic";
    check(tokens ? "令牌产物已测量" : "性能场景已实测", facts.performance?.measured);
    if (!tokens) {
        check("生命周期检测通过", facts.lifecycle?.passed);
        if (candidate) check("40 轮生命周期压力测试通过", facts.lifecycle?.stress);
    }
    if (status !== "alpha") check("性能预算达标", facts.performance?.passed);
    if (candidate) check(tokens ? "令牌体积与基线对比" : "压力测试与基线对比", facts.performance?.stress);
    if (status === "stable") check("最近三个提交性能持续达标", facts.performance?.sustained);
    if (!tokenOnly(entry)) {
        check("组件测试", facts.unit);
        check("行覆盖率 ≥ " + gate.lines + "%", facts.coverage?.lines >= gate.lines);
        if (candidate) check("分支覆盖率 ≥ 85%", facts.coverage?.branches >= 85);
    }
    const required = ["engineering", "behavior"];
    if (status !== "alpha") {
        required.push("browsers", "docs", "accessibility");
        if (visual) {
            required.push("visual");
            check("视觉矩阵验收", facts.visual && !Object.values(entry.designCoverage).includes("partial"));
        }
        check("API 收敛", ["partial", "frozen"].includes(review?.api));
    }
    if (candidate) {
        required.push("performance", "compatibility");
        check("API 冻结", review?.api === "frozen");
        check("P1 清零", review?.p1 === 0);
    }
    check("P0 清零", review?.p0 === 0);
    for (const key of ["projects", "days"]) {
        if (gate[key]) {
            check(key === "days" ? gate.days + " 天观察" : gate.projects + " 个生产项目",
                Number.isInteger(review?.[key]) && review[key] >= gate[key]);
        }
    }
    for (const item of required) {
        check(item, Array.isArray(review?.checks) && review.checks.includes(item));
    }
    check("验收记录", hasReport(review));
    return missing;
}

async function files(directory) {
    try { return await readdir(directory, { recursive: true }); }
    catch (error) { if (error.code !== "ENOENT") throw error; return []; }
}

async function inventory(entry) {
    const src = await files(resolve(entry.directory, "src"));
    const docs = await files(resolve(entry.directory, "docs"));
    const tests = src.filter(file => /\.(test|spec)\.[cm]?[jt]sx?$/.test(file));
    return {
        unit: tests.length,
        browser: tests.filter(file => /[/\\]browser[^/\\]*[/\\]/.test(file)).length,
        visual: docs.filter(file => file.endsWith(".visual.spec.mjs")).length,
        demos: docs.filter(file => file.endsWith(".demo.tsx")).length,
        docs: docs.includes("index.mdx"),
    };
}

export async function audit(packages, baseline, live = false) {
    const history = await readPerformanceHistory();
    const lifecycle = await readLifecycleReport();
    const regressions = await recordedRegressions();
    return Promise.all(packages.map(async entry => {
        const { slug, status, title, directory } = entry;
        const facts = await inventory(entry);
        facts.regression = regressions.get(slug);
        facts.performance = performanceFacts(slug, history);
        const memory = lifecycleFacts(slug, lifecycle);
        facts.lifecycle = { passed: memory.passed, stress: memory.passed && lifecycle.rounds >= 40 && lifecycle.dirty === false };
        const errors = [];
        const saved = baseline.packages[slug];
        if (live && !tokenOnly(entry)) {
            const report = resolve(directory, "coverage/lcov.info");
            facts.coverage = coverage(await readFile(report, "utf8"));
        } else facts.coverage = saved?.coverage ?? null;
        if (!facts.docs || !facts.demos) errors.push("缺少文档或演示");
        if (!tokenOnly(entry) && (!entry.packageJson.scripts.test || !facts.unit)) errors.push("缺少测试");
        if (saved?.visual && !facts.visual) errors.push("视觉用例全部丢失");
        if (saved?.browser && !facts.browser) errors.push("浏览器用例全部丢失");
        if (saved?.coverage && !facts.coverage) errors.push("源码覆盖数据丢失");
        let reviewed = entry;
        // An in-progress review can already light up checks in the docs.
        // Verify its source before crediting any manual checks.
        if (entry.stability && status !== "deprecated") {
            const report = hasReport(entry.stability) && resolve(directory, entry.stability.evidence);
            const file = report && await stat(report).catch(() => null);
            if (!file || !file.isFile() || !(await readFile(report, "utf8")).includes(entry.stability.revision)) {
                errors.push("验收记录缺失或提交不匹配");
                reviewed = { ...entry, stability: undefined };
            }
        }
        errors.push(...blockers(reviewed, facts));
        const next = levels[levels.indexOf(status) + 1];
        const checks = [];
        const gaps = Object.hasOwn(gates, next) ? blockers({ ...reviewed, status: next }, facts, checks) : [];
        return { slug, title, status, ...facts, next: Object.hasOwn(gates, next) ? next : null, checks, gaps, errors };
    }));
}

export async function readBaseline() {
    return JSON.parse(await readFile(baselinePath, "utf8"));
}

async function main(args) {
    const { packages } = await loadLibraryManifest();
    const shard = args.find(arg => arg.startsWith("--shard="))?.slice(8);
    if (args.some(arg => !["--json", "--record", "--live", "--shard=a-m", "--shard=remaining"].includes(arg))
        || (shard && args.includes("--record"))) throw Error("Invalid stability arguments");
    const record = args.includes("--record");
    const live = record || Boolean(shard) || args.includes("--live");
    if (record && execFileSync("git", ["status", "--porcelain", "--", "components"], { cwd: repositoryRoot, encoding: "utf8" }).trim()) {
        throw Error("Commit component changes before recording a revision-bound baseline.");
    }
    const baseline = await readBaseline();
    if (!record && !sha.test(baseline.revision)) throw Error("Invalid stability baseline revision");
    const selected = packages.filter(entry => !shard || /^rc-[a-m]/.test(entry.slug) === (shard === "a-m"));
    const rows = await audit(selected, baseline, live);
    const failed = rows.filter(row => row.errors.length);
    if (record && !failed.length) {
        const revision = execFileSync("git", ["rev-parse", "HEAD"], { cwd: repositoryRoot, encoding: "utf8" }).trim();
        const data = Object.fromEntries(rows.map(({ slug, coverage, visual, browser }) => {
            const saved = baseline.packages[slug];
            const passed = revision === baseline.revision ? saved?.passed : undefined;
            return [slug, { coverage, visual, browser, passed }];
        }));
        await writeFile(baselinePath, JSON.stringify({ revision, packages: data }, null, 2) + "\n");
    }
    if (args.includes("--json")) console.log(JSON.stringify({ revision: live ? null : baseline.revision, rows }, null, 2));
    else {
        console.log(live ? "当前 LCOV" : "覆盖基线 " + baseline.revision);
        for (const row of rows) console.log([row.slug, row.status, row.coverage?.lines ?? "—", row.coverage?.branches ?? "—",
            row.errors.length ? "阻断 " + row.errors.join(", ") : row.gaps.join(", ")].join("\t"));
        console.log(rows.length + " 个包，" + failed.length + " 个未满足当前等级");
    }
    if (failed.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main(process.argv.slice(2));
