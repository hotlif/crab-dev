import { describeProperty } from "./api-guidance.mjs";
import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, rm, writeFile, readFile, readdir } from "node:fs/promises";
import { parse } from "@babel/parser";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { loadLibraryManifest } from "../../../scripts/library-manifest.mjs";
import { createTokenReferenceData, readButtonStateTokens, readGlobalTokens } from "./generate-token-reference.mjs";
import { normalizeNewlines } from "./format.mjs";
import { publicDemos, readPresentation, validatePresentation } from "./presentation.mjs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateTutorial, assertExampleImports, loadTutorial, validateTeachingInventory, createLearningMap, createHomeExample } from "./generate-tutorials.mjs";

import {
    componentGuideMarkup,
    createDataModule,
    createComponentPreviews,
    createLibraryNavigation,
    createDependencyRecords,
    createDesignCoverage,
    createDemoSearchMetadata,
    createPage,
    createSearchableApiSource,
    splitApiRecord,
    densityFor,
    extractDemoMeta,
    extractDemoLearning,
    extractApiRecord,
    isValidTypeText,
    normalizeApiProps,
    organizeDemos,
    parseSourceApiProps,
    removeOrphanGeneratedFiles,
    resolveApiSourcePath,
    validateComponentGuide,
    withGeneratedFileRetry,
} from "./generate-component-docs.mjs";

const temporaryDirectory = await mkdtemp(path.join(tmpdir(), "crab-docs-generator-"));
const tests = [];
test("开启分步教学后同时提供教程和业务示例", () => {
    const lesson = { title: "门店补货单", showTutorial: true, faq: [] };
    const page = createPage('+++\ntitle = "组件"\n+++\n# 组件\n[打开工作台](/components/rc-example/workbench/)\n<Demos />',
        "rc-example", [{ title: "补货", description: "修改数量", group: null }], null, lesson);
    assert.match(page, /import Tutorial from/);
    assert.match(page, /<Tutorial tutorial=\{tutorial\} \/>/);
    assert.match(page, /<ComponentDemos demos=\{demos\} \/>/);
    assert.ok(page.indexOf("### 门店补货单") < page.indexOf("## 示例"));
});

test("TablePro 的草稿错误、默认值和校验时机使用表格语义", () => {
    const read = (symbol, name) => describeProperty(symbol, { name, description: "暂无说明。" });
    assert.match(read("TableController", "error").description, /表格/);
    assert.match(read("ColumnEdit", "defaultValue").description, /getDefaults/);
    assert.equal(read("ColumnRule", "trigger").defaultValue, "submit");
});

test("区间选择可从日期组件目录找到，报告交付相关原型均可独立导航", async () => {
    const overview = JSON.parse(await readFile(new URL("../../content/catalog/overview.json", import.meta.url), "utf8"));
    assert.match(overview["rc-date-picker"], /RangePicker/);
    const navigation = createLibraryNavigation(await loadLibraryManifest());
    for (const route of ["date-picker", "icon", "progress", "upload"]) {
        assert.ok(navigation.includes(`"design/${route}"`), route);
    }
});

test("Wake 页面元数据兼容六个生命周期，正文示例保持原样", () => {
    for (const [status, expected] of Object.entries({
        experimental: "experimental", alpha: "experimental", beta: "beta", rc: "beta", stable: "stable", deprecated: "deprecated",
    })) {
        const source = `+++
title = "组件"
kind = "component"
status = "${status}"
+++

# 组件

[打开组件工作台](/components/rc-button/workbench/)

<Demos glob="./demos/*.demo.tsx" />

status = "alpha"
`;
        for (const slug of ["rc-button", "rc-token-global"]) {
            const page = createPage(source, slug, [], null);
            assert.ok(page.split("+++")[1].includes(`status = "${expected}"`), slug + " " + status);
            if (slug === "rc-token-global") assert.ok(page.split("+++")[2].includes('status = "alpha"'));
        }
    }
});

test("稳定性详情覆盖每个包，缺失指标保留待测状态", async () => {
    const { stabilityDetails } = await import("./render-stability.mjs");
    const manifest = await loadLibraryManifest();
    const rows = manifest.packages.map(({ slug }) => ({ slug, checks: [] }));
    const details = stabilityDetails(manifest, { packages: { "rc-alert": { passed: 12 } } }, rows);
    assert.deepEqual(Object.keys(details), manifest.packages.map(p => p.slug));
    assert.equal(details["rc-flex"].lines, null);
    assert.equal(details["rc-token-global"].passed, null);
    assert.equal(details["rc-alert"].passed, 12);
});
test("稳定性审计区分已验证、证据缺失与未登记的交互回归", async () => {
    const { regressionSummary } = await import("./render-stability.mjs");
    assert.equal(regressionSummary({ total: 3, passed: 3 }), "3 / 3");
    assert.equal(regressionSummary({ total: 3, passed: 0 }), "待复测");
    assert.equal(regressionSummary(undefined), "—");
});
test("性能报告区分未测和回退，保留每个场景及同环境趋势", async () => {
    const { buildPerformancePages } = await import("./render-performance.mjs");
    const packages = [{ slug: "rc-dialog", title: "Dialog" }, { slug: "rc-button", title: "Button" }];
    const history = [40, 130].map((value, index) => ({
        environment: "Chromium", date: "2026-01-01T00:00:00Z", revision: String(index + 1).repeat(40), base: "a".repeat(40),
        results: [
            { slug: "rc-dialog", id: "open", samples: { latency: Array(5).fill(value) }, baseline: { latency: 40 } },
            { slug: "rc-dialog", id: "dismiss", samples: { close: Array(5).fill(300) }, baseline: { close: 300 } },
        ],
    }));
    const { details, overview, summary } = buildPerformancePages(packages, history);
    assert.equal(Object.keys(details).length, 1);
    assert.equal(summary["rc-dialog"].regressions, 1);
    assert.equal(summary["rc-dialog"].baselineCount, 2);
    assert.match(overview, /暂无数据.*Button/s);
    assert.match(overview, /guides\/performance-detail#rc-dialog/);
    assert.match(JSON.stringify(details["rc-dialog"]), /40 → 130/);
    assert.match(JSON.stringify(details["rc-dialog"]), /按 Esc 关闭/);
});
test("新增场景只缺自己的基线，旧场景仍显示对比提交、回退与历史趋势", async () => {
    const { buildPerformancePages } = await import("./render-performance.mjs");
    const slug = "rc-dialog";
    const base = "b".repeat(40);
    const environment = "Chromium";
    const open = value => ({ slug, id: "open", samples: { latency: Array(5).fill(value) } });
    const { details, summary } = buildPerformancePages([{ slug, title: "Dialog" }], [
        { environment, revision: base, results: [open(40)] },
        { environment, revision: "a".repeat(40), base, date: "2026-01-01T00:00:00Z", results: [
            { ...open(130), baseline: { latency: 40 } },
            { slug, id: "dismiss", samples: { close: Array(5).fill(300) } },
        ] },
    ]);
    assert.equal(summary[slug].baselineCount, 1);
    assert.equal(summary[slug].regressions, 1);
    assert.equal(summary[slug].total, 2);
    assert.equal(details[slug].base, base);
    assert.match(details[slug].trend[0], /40 → 130/);
    assert.match(details[slug].trend[1], /仅有一次/);
    assert.equal(details[slug].sections[1].rows[0][3], "—");
});
test("令牌性能报告显示构建体积，不承诺浏览器采样或不存在的演示链接", async () => {
    const { buildPerformancePages } = await import("./render-performance.mjs");
    const slug = "rc-token-global";
    const { details, overview, summary } = buildPerformancePages([{ slug, title: "全局令牌" }], [{
        environment: "Linux", date: "2026-01-01T00:00:00Z", revision: "a".repeat(40),
        results: [{ slug, id: "esm", samples: { globalBytes: [42000] } }],
    }]);
    assert.match(JSON.stringify(details[slug]), /静态检查.*每次构建测量一次/);
    assert.match(JSON.stringify(details[slug]), /42000 B.*超限/);
    assert.doesNotMatch(JSON.stringify(details[slug]), /#demo-|undefined/);
    assert.doesNotMatch(overview, /暂无数据/);
    assert.equal(summary[slug].baselineCount, 0);
    assert.equal(details[slug].base, null);
});

test("导航元数据不携带搜索专用的属性和示例索引", async () => {
    const info = await readFile(new URL("../../docs/_generated/component-info.ts", import.meta.url), "utf8");
    assert.equal(/apiOwners|propertyGroups|exampleIds/.test(info), false);
    const index = await readFile(new URL("../../docs/_generated/component-search.ts", import.meta.url), "utf8");
    for (const name of ["apiOwners", "propertyGroups", "exampleIds"]) assert.ok(index.includes("export const " + name));
});

test("组件体积合并包内 ESM，单独压缩公开 CSS，排除源码映射与其他格式", async () => {
    const { gzipSync } = await import("node:zlib");
    const { measureComponent } = await import("./component-sizes.mjs");
    const root = path.join(temporaryDirectory, "size");
    await mkdir(path.join(root, "esm/lib"), { recursive: true });
    await writeFile(path.join(root, "esm/index.mjs"), "export * from './lib/a.mjs';");
    await writeFile(path.join(root, "esm/lib/a.mjs"), "export const a = 1;");
    await writeFile(path.join(root, "esm/index.mjs.map"), "ignored");
    await writeFile(path.join(root, "index.cjs"), "ignored");
    await writeFile(path.join(root, "style.css"), ".a{}");
    const js = gzipSync("export * from './lib/a.mjs';\nexport const a = 1;").length;
    assert.equal(await measureComponent(root), js);
    assert.equal(await measureComponent(root, "./style.css"), js + gzipSync(".a{}").length);
    await assert.rejects(measureComponent(root, "./missing.css"), { code: "ENOENT" });
});

test("Hooks 的每个公开运行时导出都有分组示例", async () => {
    const root = new URL("../../../components/rc-hooks/", import.meta.url);
    const source = await readFile(new URL("src/index.ts", root), "utf8");
    const { program } = parse(source, { sourceType: "module", plugins: ["typescript"] });
    const demos = readPresentation("rc-hooks").groups.flatMap(group => group.demos);
    for (const node of program.body) {
        if (node.type !== "ExportNamedDeclaration" || node.exportKind === "type") continue;
        for (const spec of node.specifiers) {
            if (spec.exportKind === "type") continue;
            const name = spec.exported.name;
            const file = name.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase()) + ".demo.tsx";
            assert.ok(demos.includes(file), name + " 缺少分组示例");
            const demo = await readFile(new URL("docs/demos/" + file, root), "utf8");
            assert.match(demo, new RegExp("\\b" + name + "(?:<[^>]+>)?\\("));
        }
    }
});

test("原生属性保留逐页明细和锚点，不让每个组件的 DOM 类型进入全站初始 API 索引", () => {
    const api = { symbol: "CardProps", component: "Card", props: [
        { name: "variant", typeText: "string", native: false },
        { name: "aria-label", typeText: "string", native: true },
    ] };
    const page = createPage('+++\ntitle = "Card"\n+++\n\n# Card\n\n[打开组件工作台](/components/rc-card/workbench/)\n\n<Demos />\n\n<API />', "rc-card", [], api);
    assert.ok(!page.includes('<API source="../_generated_api/rc-card-native.ts"'), "原生属性不应再进入全站 API 索引");
    assert.match(page, /<NativeAttributes symbol="CardPropsNativeAttributes"/);
    assert.match(page, /rc-card-native.js/);
});

test("复制按钮示例时使用公开入口并带上实际使用的图标，不携带工作台元数据", async () => {
    const directory = fileURLToPath(new URL("../../../components/rc-button/", import.meta.url));
    const id = "docs/demos/icon-after.demo.tsx";
    const sourceCode = await readFile(path.join(directory, id), "utf8");
    const output = createDataModule([{ id, sourceCode }], directory, "@crab-dev/rc-button");
    const example = JSON.parse(output.match(/"sourceCode": (".*")/)[1]);
    assert.match(example, /import Button from ["']@crab-dev\/rc-button["']/);
    assert.doesNotMatch(example, /from ["']\.|export const meta/);
    assert.match(example, /const ArrowRight = icon/);
    assert.doesNotMatch(example, /const Underline = icon/);
    parse(example, { sourceType: "module", plugins: ["typescript", "jsx"] });
});

test("SpinIndicator 的 SVG 字体度量属性放在继承的原生属性中，尺寸保留在主要 API", async () => {
    const directory = fileURLToPath(new URL("../../../components/rc-spin/", import.meta.url));
    const file = path.join(directory, "docs/index.mdx");
    const mdx = await readFile(file, "utf8");
    const tag = mdx.match(/<API\b[^>]*symbol="SpinIndicatorProps"[^>]*\/>/)[0];
    const api = await extractApiRecord(directory, mdx, file, tag);
    for (const name of ["accentHeight", "accent-height", "xHeight", "x-height"]) {
        assert.equal(api.props.find(prop => prop.name === name).native, true, name);
    }
    assert.equal(api.props.find(prop => prop.name === "size").native, false);
});

test("内嵌日期面板的公开用法明确由选择器打开，不伪装成面板导出", async () => {
    const directory = fileURLToPath(new URL("../../../components/rc-date-picker/", import.meta.url));
    for (const name of ["datePicker", "dateTimePicker", "timePicker"]) {
        const id = "docs/demos/" + name + "Panel.demo.tsx";
        const sourceCode = await readFile(path.join(directory, id), "utf8");
        const data = createDataModule([{ id, sourceCode }], directory, "@crab-dev/rc-date-picker");
        const example = JSON.parse(data.match(/"sourceCode": (".*")/)[1]);
        assert.doesNotMatch(example, /PickerPanel/);
        assert.match(example, /打开面板/);
    }
});

test("按钮原型从令牌读取状态层，语义引用和局部覆盖变化同步传递", () => {
    const button = '[token]\nstate-layer.opacity-hover = "$ref(state.opacity.hover)"\nstate-layer.opacity-focus = "0.17"\nstate-layer.opacity-active = "0.21"';
    const semantic = '[token]\nstate.opacity.hover = "$ref(opacity.5)"';
    const globals = [{ key: "opacity.5", value: "0.05" }];
    assert.deepEqual(readButtonStateTokens(button, semantic, globals), { hover: 0.05, focus: 0.17, active: 0.21 });
    assert.throws(() => readButtonStateTokens(button, semantic, []), /opacity.5/);
    assert.throws(() => readButtonStateTokens(button.replace("0.17", "1.4"), semantic, globals), /opacity-focus/);
});

test("公开示例只接受 Crab UI，工程验收样例不进入文档", () => {
    const basic = { id: "docs/demos/basic.demo.tsx", title: "基础", description: "基础示例", sourceCode: "" };
    const matrix = { ...basic, id: "docs/demos/visual-matrix.demo.tsx" };
    const desktop = { ...basic, id: "docs/demos/desktop.demo.tsx", title: "macOS", sourceCode: '<ConfigProvider designSystem="macos" />' };
    const select = (demos, config = {}) => publicDemos(demos, validatePresentation(config, "fixture"), "fixture");
    assert.deepEqual(select([basic, matrix]), [basic]);
    const config = { demoDesigns: { "desktop.demo.tsx": ["crab"] } };
    assert.deepEqual(select([basic], { demoDesigns: { "basic.demo.tsx": ["crab"] } }), [{ ...basic, designs: ["crab"] }]);
    assert.throws(() => select([basic], config), /不存在/);
    assert.throws(() => select([basic, desktop]), /其他主题/);
    assert.throws(() => select([{ ...basic, sourceCode: desktop.sourceCode }]), /固定了其他主题/);
    for (const ids of [[], ["apple"], ["md3"], ["macos"], ["shadcn"], ["crab", "crab"]]) {
        assert.throws(() => select([basic], { demoDesigns: { "basic.demo.tsx": ids } }), /demoDesigns/);
    }
});

test("组件正文从可复制的快速开始进入基础示例，末尾链接到清单中的相关组件", async () => {
    const { packages } = await loadLibraryManifest();
    const titles = new Map(packages.map(item => [item.slug, item.title]));
    for (const { slug } of packages) {
        if (slug === "rc-token-global") continue;
        const page = await readFile(new URL(`../../docs/components/${slug}.mdx`, import.meta.url), "utf8");
        const start = page.split("## 示例")[0];
        assert.match(start, /^## 快速开始$/m, slug);
        if (slug === "rc-pdf-editor") assert.match(start, /在独立工作台运行示例/);
        else {
            const code = start.match(/```tsx\n([\s\S]*?)\n```/)?.[1];
            assert.ok(code, slug);
            assertExampleImports(code, slug);
            if (slug === "rc-table") assert.doesNotMatch(code, /Array\.from|AutoSizer/);
        }
        const related = page.split("## 相关组件")[1];
        assert.ok(related, slug);
        const links = [...related.matchAll(/\[([^\]]+)\]\(\/components\/(rc-[\w-]+)\)/g)];
        assert.ok(links.length > 0, slug);
        for (const [, title, target] of links) {
            assert.notEqual(target, slug);
            assert.equal(title, titles.get(target));
        }
        if (["rc-button", "rc-select", "rc-line-edit", "rc-table"].includes(slug)) {
            assert.match(page.split("##### ")[1], /^基础/, slug);
        }
    }
});

test("组件页只发布公共用法与可用示例，设计依据和验收矩阵留在设计区", async () => {
    const manifest = await loadLibraryManifest();
    const guides = JSON.parse(await readFile(new URL("../../content/component-guides.json", import.meta.url), "utf8"));
    for (const { slug } of manifest.packages) {
        const page = await readFile(new URL(`../../docs/components/${slug}.mdx`, import.meta.url), "utf8");
        assert.match(page, /<ComponentDemos demos=\{demos\} \/>/);
        assert.doesNotMatch(page, /DesignIntroduction|ComponentDesignGuide|设计与用法|设计依据与覆盖|打开完整组件工作台/);
        assert.equal(guides[slug].designSystems, undefined);
        if (slug !== "rc-token-global") {
            assert.match(page, /### 适用场景/);
            assert.match(page, /### 无障碍/);
        }
        const data = await readFile(new URL(`../../docs/_generated/${slug}.ts`, import.meta.url), "utf8");
        assert.doesNotMatch(data, /export const documents|visual-(matrix|states)\.demo\.tsx/);
    }
});

function test(name, run) {
    tests.push({ name, run });
}

test("示例统一单列，展示配置拒绝单独调整布局、越界文件与重复分组", () => {
    const defaults = validatePresentation({}, "fixture");
    assert.equal("layout" in defaults, false);
    assert.equal(defaults.previewDensity, "regular");
    for (const value of [{ layout: "grid" }, { layout: "wide" }, { previewDensity: "unknown" }, { heroDemo: "../outside.demo.tsx" }, { unknown: true }]) {
        assert.throws(() => validatePresentation(value, "fixture"));
    }
    assert.throws(() => validatePresentation({ groups: [{ title: "Basics", demos: ["basic.demo.tsx"] }, { title: "State", demos: ["basic.demo.tsx"] }] }, "fixture"), /Demo 分组重复/);
});

test("展示配置随源文件内容更新", async () => {
    const root = path.join(temporaryDirectory, "presentation-fixture");
    const directory = path.join(root, "components/rc-fixture/docs");
    await mkdir(directory, { recursive: true });
    assert.equal(readPresentation("rc-fixture", { root }).previewDensity, "regular");
    await writeFile(path.join(directory, "presentation.json"), '{"previewDensity":"compact"}');
    assert.equal(readPresentation("rc-fixture", { root }).previewDensity, "compact");
});

test("Windows 生成文件短暂访问冲突有限重试，非临时错误直接失败", async () => {
    let attempts = 0;
    assert.equal(await withGeneratedFileRetry(async () => {
        if (++attempts < 3) throw Object.assign(new Error("Transient sharing conflict"), { code: "UNKNOWN" });
        return "written";
    }, "win32"), "written");
    assert.equal(attempts, 3);
    await assert.rejects(() => withGeneratedFileRetry(async () => { throw Object.assign(new Error("missing"), { code: "ENOENT" }); }, "win32"), /missing/);
    await assert.rejects(() => withGeneratedFileRetry(async () => { throw Object.assign(new Error("not a Windows conflict"), { code: "UNKNOWN" }); }, "linux"), /not a Windows conflict/);
});



test("依赖图从真实角色来源生成三类边，排除自身与清单外依赖", () => {
    const packages = ["a", "b", "c"].map(slug => ({ name: `@crab-dev/rc-${slug}`, slug: `rc-${slug}`, title: slug, family: "base", packageJson: {} }));
    packages[0].packageJson = { dependencies: { "@crab-dev/rc-b": "workspace:^", "@crab-dev/css": "*" }, crab: { docsDependencies: ["@crab-dev/rc-c"] } };
    const inspection = new Map(packages.map(item => [item.name, { productionImports: new Set(), docsImports: new Set(), tokenImports: new Set() }]));
    inspection.set(packages[0].name, { productionImports: new Set([packages[0].name, packages[1].name]), docsImports: new Set([packages[1].name]), tokenImports: new Set([packages[2].name]) });
    const graph = createDependencyRecords({ packages }, inspection);
    assert.deepEqual(graph[0].production, ["rc-b"]);
    assert.deepEqual(graph[0].docs, ["rc-b", "rc-c"]);
    assert.deepEqual(graph[0].token, ["rc-c"]);
    assert.deepEqual(graph[1].production, []);
});

test("开始按练习顺序串联可访问的指南，参考资料单独分组", async () => {
    const navigation = createLibraryNavigation(await loadLibraryManifest());
    const section = id => JSON.parse(navigation.match(new RegExp('id = "' + id + '"\\ntitle = .*\\npages = (.*)'))?.[1] ?? "[]");
    const lessons = section("guides");
    assert.deepEqual(lessons, [
        "guides/getting-started", "guides/setup", "guides/first-app", "guides/first-button",
        "guides/first-interaction", "guides/first-form", "guides/first-theme", "guides/profile-card",
    ]);
    assert.deepEqual(section("reference"), ["guides/public-api", "guides/accessibility", "guides/library-architecture", "guides/stability", "guides/stability-report", "guides/performance", "guides/performance-report", "guides/migration"]);
    for (const [index, slug] of lessons.entries()) {
        const source = await readFile(new URL(`../../docs/${slug}.mdx`, import.meta.url), "utf8");
        if (lessons[index + 1]) assert.ok(source.includes(`(/${lessons[index + 1]})`), slug);
        assert.equal(navigation.split(JSON.stringify(slug)).length - 1, 1);
    }
});

test("个人名片的可复制代码与运行示例保持一致", async () => {
    const source = await readFile(new URL("../../docs/site/profileCard.tsx", import.meta.url), "utf8");
    const lesson = await readFile(new URL("../../docs/guides/profile-card.mdx", import.meta.url), "utf8");
    // Git pins MDX to LF, while Windows may check out the TSX source with CRLF.
    const example = "```tsx\n" + normalizeNewlines(source).trimEnd() + "\n```";
    assert.ok(normalizeNewlines(lesson).includes(example), "profile-card.mdx 中的 TSX 示例须与 profileCard.tsx 保持一致");
});

test("导航与覆盖矩阵从产品清单派生能力族、完整包集合和独立用途", async () => {
    const manifest = await loadLibraryManifest();
    const navigation = createLibraryNavigation(manifest);
    assert.deepEqual(navigation.match(/"learn\/[^"]+"/g), ['"learn/components"']);
    const designFiles = await readdir(new URL("../../docs/design/", import.meta.url));
    const pages = designFiles.filter(file => file.endsWith(".mdx")).map(file => "design/" + file.slice(0, -4));
    const library = await readFile(new URL("../../docs/_generated/library.ts", import.meta.url), "utf8");
    const paths = JSON.parse(library.match(/export const prototypePaths[^=]*= (.+);/)?.[1] ?? "{}");
    assert.equal(paths["rc-button"], "/design/button");
    assert.equal(paths["rc-hooks"], undefined);
    for (const [slug, route] of Object.entries(paths)) {
        const source = await readFile(new URL(`../../docs${route}.mdx`, import.meta.url), "utf8");
        const modulePath = source.match(/import \w+Prototype from "([^"]+)"/)?.[1];
        assert.ok(modulePath && library.includes(`"${slug}": () => import("${modulePath}")`), slug);
    }
    assert.deepEqual(Object.values(paths).sort(), pages.filter(page => !["design/index", "design/save-profile"].includes(page)).map(page => "/" + page).sort());
    for (const page of [...pages, "guides/design-styles", "guides/component-sizing", "guides/design-coverage"]) {
        assert.equal(navigation.split(JSON.stringify(page)).length - 1, 1, page);
        await access(new URL(`../../docs/${page}.mdx`, import.meta.url));
    }
    const referenced = [...navigation.matchAll(/"components\/(rc-[^"]+)"/g)].map(match => match[1]);
    assert.deepEqual([...referenced].sort(), manifest.packages.map(item => item.slug).sort());
    assert.equal(new Set(referenced).size, referenced.length);
    for (const family of manifest.families) assert.ok(navigation.includes(`id = ${JSON.stringify(family.id)}`));
    assert.ok(navigation.includes('id = "design"'));
    const coverage = createDesignCoverage(manifest);
    assert.ok(coverage.includes(`${manifest.packages.length} 个包`));
    for (const product of manifest.packages) {
        assert.ok(coverage.includes(`[${product.title}](/components/${product.slug})`));
        assert.ok(coverage.includes(manifest.categories.find(item => item.id === product.category).title));
    }
    assert.ok(coverage.includes("历史截图不能自动提升当前覆盖状态"));
});

test("覆盖矩阵为已验收体系列出证据，缺少记录时拒绝生成", () => {
    const product = {
        name: "@crab-dev/rc-sample",
        path: "components/rc-sample",
        slug: "rc-sample",
        title: "Sample 示例",
        family: "base",
        category: "general",
        status: "experimental",
        designCoverage: { md3: "verified", macos: "partial", shadcn: "not-applicable" },
        verification: {
            md3: {
                source: { kind: "commit", ref: "a".repeat(40) },
                artifactFingerprint: `sha256:${"b".repeat(64)}`,
                matrixScope: { states: ["default"] },
                evidencePaths: ["review/sample/md3.md"],
            },
        },
    };
    const manifest = {
        packages: [product],
        designSystems: Object.keys(product.designCoverage).map(id => ({ id, title: id })),
        families: [{ id: "base", title: "基础组件" }],
        categories: [{ id: "general", title: "通用" }],
    };
    const coverage = createDesignCoverage(manifest);
    assert.match(coverage, /验收证据/);
    assert.match(coverage, /commit `a{12}…`/);
    assert.match(coverage, /`review\/sample\/md3\.md`/);
    assert.doesNotMatch(coverage, /undefined/);
    const missing = { ...manifest, packages: [{ ...product, verification: undefined }] };
    assert.throws(() => createDesignCoverage(missing), /缺少验收记录/);
});

test("静态 Demo 元数据支持 TSX、satisfies 和常量断言，拒绝动态值", () => {
    const source = 'export const meta = ({ title: "标题", description: `说明` } as const) satisfies Meta; export default () => <div />;';
    assert.deepEqual(extractDemoMeta(source, "example.tsx"), { title: "标题", description: "说明" });
    assert.throws(() => extractDemoMeta('export const meta = { title: getTitle(), description: "说明" };', "dynamic.tsx"), /必须是静态字符串/);
});

test("真实 Demo 与教学文案拒绝机械迁移产生的错误主题 data 属性", async () => {
    const invalidAttribute = /\bdata-(?:crab-designSystem|colorMode)\b/i;
    for (const attribute of ["data-crab-designSystem", "data-colorMode", "data-colormode"]) {
        assert.match(`<section ${attribute}="dark" />`, invalidAttribute);
    }
    assert.doesNotMatch('<ConfigProvider designSystem="md3" colorMode="dark"><section data-crab-design="macos" data-theme="light" data-request-id="example" /></ConfigProvider>', invalidAttribute);

    const manifest = await loadLibraryManifest();
    const scopes = [
        { kind: "teaching", directory: fileURLToPath(new URL("../../content/", import.meta.url)), accepts: file => file.endsWith(".json") },
        { kind: "example", directory: fileURLToPath(new URL("../../docs/examples/", import.meta.url)), accepts: file => file.endsWith(".tsx") },
        ...manifest.packages.map(product => ({ kind: "demo", directory: path.join(product.directory, "docs/demos"), accepts: file => file.endsWith(".demo.tsx") })),
    ];
    const inspected = { teaching: 0, example: 0, demo: 0 };
    for (const scope of scopes) {
        let files;
        try { files = await readdir(scope.directory, { recursive: true }); }
        catch (error) { if (error.code === "ENOENT") continue; throw error; }
        for (const file of files.filter(scope.accepts)) {
            const sourcePath = path.join(scope.directory, file);
            assert.doesNotMatch(await readFile(sourcePath, "utf8"), invalidAttribute, sourcePath);
            inspected[scope.kind]++;
        }
    }
    for (const [kind, count] of Object.entries(inspected)) assert.ok(count > 0, `Expected actual ${kind} sources`);
});

test("API 提取保留工具类型、方法泛型、说明和弃用标记", async () => {
    const sourcePath = path.join(temporaryDirectory, "utility-types.ts");
    await writeFile(sourcePath, `
interface Base {
    /** 数据说明 {@link Value} */
    value: string;
    /** 旧字段\n     * @deprecated 使用 value */
    legacy?: number;
    hidden: boolean;
}
export type Props = Partial<Pick<Base, "value">> & Required<Omit<Base, "value" | "hidden">> & {
    /** 提交数据 */
    submit<T extends string>(value: T): Promise<T>;
};
`);
    const props = parseSourceApiProps(sourcePath, "Props");
    assert.deepEqual(props.map(({ name, required }) => [name, required]), [["value", false], ["legacy", true], ["submit", true]]);
    assert.equal(props[0].description, "数据说明 Value");
    assert.equal(props[1].description, "旧字段");
    assert.equal(props[1].deprecated, true);
    assert.equal(props[2].typeText, "<T extends string>(value: T) => Promise<T>");
    const searchable = createSearchableApiSource({ component: "Example", symbol: "Props", props });
    assert.doesNotMatch(searchable, /type T =/);
    assert.match(searchable, /type Promise<T0 = unknown>/);
});

test("来源提取递归 re-export 和泛型参数，并保留受控互斥约束", async () => {
    const directory = path.join(temporaryDirectory, "generic-controlled");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, "state.ts"), `export type State<T, D> =
        | { value?: T; defaultValue?: never; onValueChange?: (next: T, details: D) => void }
        | { value?: never; defaultValue?: T; onValueChange?: (next: T, details: D) => void };`);
    await writeFile(path.join(directory, "barrel.ts"), 'export type { State as ControlledState } from "./state.js";');
    const sourcePath = path.join(directory, "props.ts");
    await writeFile(sourcePath, `import type { ControlledState } from './barrel.js';
        interface Base { size?: 'small' | 'medium' | 'large'; }
        interface Details { reason: 'input'; }
        export type Props = Base & ControlledState<Array<string | number>, Details>;`);
    const props = parseSourceApiProps(sourcePath, "Props");
    const byName = Object.fromEntries(props.map(prop => [prop.name, prop]));
    assert.equal(byName.value.typeText, "Array<string | number>");
    assert.equal(byName.defaultValue.typeText, "Array<string | number>");
    assert.ok(byName.onValueChange.typeText.includes("details: Details"));
    assert.deepEqual(byName.value.exclusiveWith, ["defaultValue"]);
    const normalized = normalizeApiProps([], props, "generic fixture");
    assert.ok(normalized.find(prop => prop.name === "value").description.includes("defaultValue 互斥"));
    const synthesized = createSearchableApiSource({ component: "Example", symbol: "Props", props: normalized });
    parse(synthesized, { sourceType: "module", plugins: ["typescript"] });
});

test("真实 Button 与 workspace Controlled 状态的 value/checked/open/size 可自动聚合", async () => {
    const required = {
        "rc-button": ["size", "appearance", "href", "onClick"],
        "rc-checkbox": ["size", "checked", "defaultChecked", "onCheckedChange"],
        "rc-line-edit": ["size", "value", "defaultValue", "onValueChange"],
        "rc-dialog": ["open", "defaultOpen", "onOpenChange"],
    };
    for (const [slug, fields] of Object.entries(required)) {
        const componentDirectory = fileURLToPath(new URL(`../../../components/${slug}/`, import.meta.url));
        const mdxPath = path.join(componentDirectory, "docs/index.mdx");
        const api = await extractApiRecord(componentDirectory, await readFile(mdxPath, "utf8"), mdxPath);
        for (const name of fields) assert.ok(api.props.some(prop => prop.name === name), `${slug}: 缺少 ${name}`);
        if (slug === "rc-checkbox") assert.ok(api.props.find(prop => prop.name === "checked").description.includes("defaultChecked"));
        if (slug === "rc-button") assert.ok(api.props.find(prop => prop.name === "size").typeText.includes("xl"));
        if (slug === "rc-line-edit") assert.ok(api.props.find(prop => prop.name === "onValueChange").typeText.includes("string"));
        if (slug === "rc-button") {
            assert.equal(api.props.find(prop => prop.name === "appearance").defaultValue, "outlined");
            assert.match(api.props.find(prop => prop.name === "href").description, /链接/);
        }
        if (slug === "rc-line-edit") {
            assert.match(api.props.find(prop => prop.name === "value").description, /受控/);
            assert.match(api.props.find(prop => prop.name === "onValueChange").description, /新值/);
        }
    }
});

test("独立受控协议不展开组合积，交叉字段保持交叉约束且导入变更使缓存失效", async () => {
    const directory = path.join(temporaryDirectory, "independent-state");
    await mkdir(directory, { recursive: true });
    const dependency = path.join(directory, "state.ts");
    const sourcePath = path.join(directory, "props.ts");
    const states = Array.from({ length: 10 }, (_, i) => `type State${i} = { value${i}?: string; default${i}?: never } | { value${i}?: ${i === 9 ? "undefined" : "never"}; default${i}?: string };`);
    await writeFile(dependency, 'export interface Base { imported?: string; }');
    await writeFile(sourcePath, `import type { Base } from "./state.js";\n${states.join("\n")}\nexport type Props = Base & ${states.map((_, i) => `State${i}`).join(" & ")} & { overlap: string | number } & { overlap: number | boolean };`);
    const props = parseSourceApiProps(sourcePath, "Props");
    assert.equal(props.length, 22);
    assert.equal(props.find(prop => prop.name === "overlap").typeText, "(string | number) & (number | boolean)");
    assert.deepEqual(props.find(prop => prop.name === "value9").exclusiveWith, ["default9"]);
    assert.equal(props.find(prop => prop.name === "value9").typeText, "string");
    assert.deepEqual(props.find(prop => prop.name === "default9").exclusiveWith, ["value9"]);
    await writeFile(dependency, 'export interface Base { imported?: number; }');
    assert.equal(parseSourceApiProps(sourcePath, "Props").find(prop => prop.name === "imported").typeText, "number");
});

test("API 类型校验接受复杂类型并拒绝不完整语法或额外声明", () => {
    assert.equal(isValidTypeText('((value: string) => void) | { readonly [key: string]: number }'), true);
    assert.equal(isValidTypeText('Array<'), false);
    assert.equal(isValidTypeText('string; const injected = 1'), false);
});

test("API 保留源码显式 unknown，但拒绝 docgen 或解析失败的 unknown", async () => {
    const sourcePath = path.join(temporaryDirectory, "explicit-unknown.ts");
    await writeFile(sourcePath, "export interface Props { error: unknown; reset: () => void; }");
    const sourceProps = parseSourceApiProps(sourcePath, "Props");
    const props = normalizeApiProps([], sourceProps, "explicit unknown");
    assert.equal(props.find(prop => prop.name === "error").typeText, "unknown");
    assert.ok(createSearchableApiSource({ component: "Boundary", symbol: "Props", props }).includes('"error": unknown'));
    assert.equal(isValidTypeText("unknown"), false);
    assert.throws(() => normalizeApiProps([{ name: "error", typeText: "unknown" }], [], "missing docgen type"), /无法可靠解析/);
    assert.throws(() => normalizeApiProps([], [{ name: "error", typeText: "unknown" }], "unresolved source type"), /无法可靠解析/);
});

test("映射类型的键保留为局部参数，不生成同名占位声明", () => {
    const content = createSearchableApiSource({
        component: "Example",
        symbol: "Props",
        props: [{
            name: "values",
            required: true,
            description: "字段映射",
            typeText: "{ [K in keyof Value]: Value[K] }",
            defaultValue: null,
            deprecated: false,
        }],
    });
    assert.doesNotMatch(content, /type K =/);
    assert.match(content, /type Value = DocsTypePlaceholder/);
});

test("所有组件的独立文档都按一列展示示例", async () => {
    const { packages } = await loadLibraryManifest();
    for (const { slug } of packages) {
        const source = await readFile(new URL(`../../../components/${slug}/docs/index.mdx`, import.meta.url), "utf8");
        const demos = source.match(/<Demos\b[^>]*\/>/g) ?? [];
        assert.ok(demos.length, slug);
        for (const tag of demos) assert.match(tag, /\bcolumns=\{1\}/, slug);
    }
});

test("Select 文档使用紧凑预览", () => {
    assert.equal(densityFor("rc-select"), "compact");
});

function readComponentPreviewRecords(source) {
    parse(source, { sourceType: "module", plugins: ["typescript"] });
    const contents = source.match(/export const componentPreviews = ([\s\S]+) as const satisfies /)?.[1];
    assert.ok(contents, "Missing component preview registry");
    return JSON.parse(contents);
}

test("顶部真实预览索引只保留首个演示的轻量描述，TextEdit 选择有标签的基础示例", () => {
    const demo = {
        id: "docs/demos/basic.demo.tsx",
        title: "基础用法",
        previewPath: "/components/rc-button/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        workbenchPath: "/components/rc-button/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        density: "compact",
        sourceCode: "SOURCE_CODE_MUST_NOT_ENTER_THE_REGISTRY".repeat(100),
        learning: { components: ["Button"] },
        description: "下面的完整演示才需要这段说明。",
    };
    const textEditDemo = {
        ...demo,
        id: "docs/demos/simple.demo.tsx",
        title: "基础用法",
        previewPath: "/components/rc-text-edit/workbench/?__wake_demo=docs%2Fdemos%2Fsimple.demo.tsx",
        workbenchPath: "/components/rc-text-edit/workbench/#/components/docs%2Fdemos%2Fsimple.demo.tsx",
        density: "regular",
    };
    const source = createComponentPreviews([
        { slug: "rc-button", presentation: {}, demos: [demo, { ...demo, id: "docs/demos/size.demo.tsx" }] },
        { slug: "rc-text-edit", demos: [{ ...textEditDemo, id: "docs/demos/allow-clear.demo.tsx" }, textEditDemo] },
    ]);
    const previews = readComponentPreviewRecords(source);
    assert.deepEqual(Object.keys(previews), ["rc-button", "rc-text-edit"]);
    assert.deepEqual(previews["rc-button"], {
        id: demo.id,
        title: demo.title,
        previewPath: demo.previewPath,
        workbenchPath: demo.workbenchPath,
        density: demo.density,
    });
    assert.equal(previews["rc-text-edit"].id, "docs/demos/simple.demo.tsx");
    assert.equal(previews["rc-text-edit"].previewPath, textEditDemo.previewPath);
    assert.doesNotMatch(source, /"(?:sourceCode|learning|description|layout)"\s*:|SOURCE_CODE_MUST_NOT_ENTER_THE_REGISTRY/);
    assert.match(source, /import type \{ ComponentPreviewRecord \}/);
    assert.doesNotMatch(source, /import(?! type)/);
});

test("顶部真实预览索引拒绝空演示、失效例外和重复组件", () => {
    assert.throws(() => createComponentPreviews([{ slug: "rc-button", presentation: {}, demos: [] }]), /rc-button: 顶部预览缺少可用 Demo/);
    assert.throws(() => createComponentPreviews([{ slug: "rc-text-edit", demos: [{ id: "docs/demos/allow-clear.demo.tsx" }] }]), /指定 Demo docs\/demos\/simple.demo.tsx/);
    assert.throws(() => createComponentPreviews([{ slug: "rc-fixture", presentation: { heroByDesign: { md3: "desktop.demo.tsx" } },
        demos: [{ id: "docs/demos/basic.demo.tsx" }, { id: "docs/demos/desktop.demo.tsx", designs: ["macos"] }] }]), /指定 Demo/);
    const record = { slug: "rc-button", presentation: {}, demos: [{ id: "docs/demos/basic.demo.tsx" }] };
    assert.throws(() => createComponentPreviews([record, record]), /顶部预览组件重复：rc-button/);
});

test("生成的顶部真实预览索引覆盖完整产品清单，并使用对应工作台演示地址", async () => {
    const manifest = await loadLibraryManifest();
    const navigation = await readFile(new URL("../../docs/navigation.toml", import.meta.url), "utf8");
    const slugs = [...navigation.matchAll(/"components\/(rc-[^"]+)"/g)].map(match => match[1]).sort();
    const source = await readFile(new URL("../../docs/_generated/component-previews.ts", import.meta.url), "utf8");
    const previews = readComponentPreviewRecords(source);
    assert.equal(slugs.length, manifest.packages.length);
    assert.deepEqual(slugs, manifest.packages.map(item => item.slug).sort());
    assert.deepEqual(Object.keys(previews).sort(), slugs);
    for (const slug of slugs) {
        const preview = previews[slug];
        const presentation = readPresentation(slug);
        for (const design of manifest.designSystems) {
            const selected = preview.designs?.[design.id] ?? preview;
            const name = path.posix.basename(selected.id);
            assert.doesNotMatch(name, /^visual-(matrix|states)\./);
            const allowed = presentation.demoDesigns?.[name];
            assert.ok(!allowed || allowed.includes(design.id));
            if (presentation.heroByDesign?.[design.id]) assert.equal(name, presentation.heroByDesign[design.id]);
        }
        assert.ok(preview.title.length > 0, `${slug}: 缺少预览标题`);
        assert.ok(["compact", "regular", "spacious"].includes(preview.density), `${slug}: 无效预览密度`);
        assert.equal(preview.previewPath, `/components/${slug}/workbench/?__wake_demo=${encodeURIComponent(preview.id)}`);
        assert.equal(preview.workbenchPath, `/components/${slug}/workbench/#/components/${encodeURIComponent(preview.id)}`);
        await access(new URL(`../../../components/${slug}/${preview.id}`, import.meta.url));
    }
    assert.equal(previews["rc-text-edit"].id, "docs/demos/simple.demo.tsx");
    assert.doesNotMatch(source, /"(?:sourceCode|learning|description|layout)"\s*:|import(?! type)/);
    assert.equal(previews["rc-hooks"].designs, undefined);
    assert.equal(previews["rc-virtual"].designs, undefined);
    assert.equal(previews["rc-button"].designs, undefined);
    assert.ok(source.length < manifest.packages.length * 650, "顶部预览索引仅包含轻量描述");
});

test("从联合 Props 合并公共字段、变体类型和源码说明", async () => {
    const sourcePath = path.join(temporaryDirectory, "types.ts");
    await writeFile(sourcePath, `
interface BaseProps {
    // 数据源
    options: string[];
    /** 是否禁用 */
    disabled?: boolean;
}
interface SingleProps extends BaseProps {
    mode?: "single";
    value?: string;
}
interface MultipleProps extends BaseProps {
    mode: "multiple";
    value?: string[];
}
export type SelectProps = SingleProps | MultipleProps;
`, "utf8");

    const props = parseSourceApiProps(sourcePath, "SelectProps");
    assert.deepEqual(props.map((prop) => prop.name), ["options", "disabled", "mode", "value"]);
    assert.equal(props.find((prop) => prop.name === "options")?.description, "数据源");
    assert.equal(props.find((prop) => prop.name === "mode")?.required, false);
    assert.equal(props.find((prop) => prop.name === "mode")?.typeText, '"single" | "multiple"');
    assert.equal(props.find((prop) => prop.name === "value")?.typeText, "string | string[]");
});

test("docgen 为空或类型串列时使用源码 API，并为缺失说明提供明确占位", () => {
    const sourceProps = [
        {
            name: "disabled",
            required: false,
            description: "是否禁用",
            typeText: "boolean",
            defaultValue: null,
            deprecated: false,
        },
        {
            name: "value",
            required: true,
            description: "",
            typeText: "string",
            defaultValue: null,
            deprecated: false,
        },
    ];
    const props = normalizeApiProps([{
        ...sourceProps[0],
        description: "",
        typeText: "boolean /** value */ value?: string",
    }], sourceProps, "fixture/docgen.json");

    assert.equal(props.length, 2);
    assert.equal(props[0].typeText, "boolean");
    assert.equal(props[0].description, "是否禁用");
    assert.equal(props[1].description, "暂无说明。");
});

test("逐属性合并源码与 docgen，并保留跨文件继承的合法属性", async () => {
    const sourcePath = path.join(temporaryDirectory, "mixed-types.ts");
    await writeFile(path.join(temporaryDirectory, "imported.ts"), `export interface ImportedProps {
        instance?: RefObject<DatePanelInstance | null>;
        onSelect?: (values: Temporal.ZonedDateTime[]) => void;
    }`, "utf8");
    await writeFile(sourcePath, `
import type { ImportedProps } from "./imported.js";
export interface DateProps extends ImportedProps {
    /** 本地属性 */
    local?: boolean;
    /** 范围 */
    range?: { start?: string; end?: string };
}
`, "utf8");
    const sourceProps = parseSourceApiProps(sourcePath, "DateProps");
    const docgenProps = [
        {
            name: "local",
            required: false,
            description: "docgen 本地属性",
            typeText: "boolean",
            defaultValue: null,
            deprecated: false,
        },
        {
            name: "range",
            required: false,
            description: "docgen 范围",
            typeText: "{ start?: string } /** next */ timeZone?: string",
            defaultValue: null,
            deprecated: false,
        },
        {
            name: "instance",
            required: false,
            description: "跨文件继承的实例",
            typeText: "RefObject<DatePanelInstance | null>",
            defaultValue: null,
            deprecated: false,
        },
        {
            name: "onSelect",
            required: false,
            description: "跨文件继承的选择回调",
            typeText: "(values: Temporal.ZonedDateTime[]) => void",
            defaultValue: null,
            deprecated: false,
        },
    ];

    const props = normalizeApiProps(docgenProps, sourceProps, "fixture/docgen.json");
    assert.deepEqual(props.map((prop) => prop.name), ["instance", "onSelect", "local", "range"]);
    assert.equal(props.find((prop) => prop.name === "range")?.typeText, "{ start?: string; end?: string; }");
    assert.equal(props.find((prop) => prop.name === "instance")?.typeText, "RefObject<DatePanelInstance | null>");
    assert.equal(props.find((prop) => prop.name === "onSelect")?.typeText, "(values: Temporal.ZonedDateTime[]) => void");
});

test("旧 docgen 不得把已移除业务属性重新带回公开 API", () => {
    const props = normalizeApiProps([
        { name: "current", required: false, typeText: "number", description: "旧页码" },
        { name: "value", required: false, typeText: "number", defaultValue: "1", description: "当前页码" },
    ], [{ name: "value", required: false, typeText: "number", description: "当前值" }], "stale fixture");
    assert.deepEqual(props.map(prop => prop.name), ["value"]);
    assert.equal(props[0].defaultValue, "1");
    assert.equal(props[0].description, "当前值");
});

test("接口自身覆盖继承字段时保留收窄类型，不误并为更宽的联合", async () => {
    const sourcePath = path.join(temporaryDirectory, "override.ts");
    await writeFile(sourcePath, "interface Base { value?: string; size?: number; } export interface Props extends Base { value?: 'a' | 'b'; }");
    const props = parseSourceApiProps(sourcePath, "Props");
    assert.equal(props.find(prop => prop.name === "value").typeText, "'a' | 'b'");
    assert.equal(props.find(prop => prop.name === "size").typeText, "number");
});

test("开发增量生成按内容失效类型缓存，不保留旧源码", async () => {
    const sourcePath = path.join(temporaryDirectory, "incremental.ts");
    await writeFile(sourcePath, "export interface Props { value?: string; }");
    assert.equal(parseSourceApiProps(sourcePath, "Props")[0].typeText, "string");
    await writeFile(sourcePath, "export interface Props { value?: number; }");
    assert.equal(parseSourceApiProps(sourcePath, "Props")[0].typeText, "number");
});

test("Cron 原生 Pick 字段从真实 AOT DOM 类型导出，onChange 保留 DOM 事件", async () => {
    const directory = fileURLToPath(new URL("../../../components/rc-cron-picker/", import.meta.url));
    const mdxPath = path.join(directory, "docs/index.mdx");
    const api = await extractApiRecord(directory, await readFile(mdxPath, "utf8"), mdxPath);
    for (const name of ["id", "name", "required", "readOnly", "aria-labelledby", "aria-describedby", "aria-invalid", "onChange", "onInput", "onFocus", "onBlur"]) {
        assert.ok(api.props.some(prop => prop.name === name), `缺少 ${name}`);
    }
    assert.match(api.props.find(prop => prop.name === "onChange").typeText, /DOMEventHandler<HTMLInputElement(?:, Event)?>/);
    assert.doesNotMatch(api.props.find(prop => prop.name === "onChange").typeText, /value: string/);
});

test("继承原生属性按真实声明来源折叠，组件语义及覆盖属性常显且完整保留", async () => {
    const directory = fileURLToPath(new URL("../../../components/rc-card/", import.meta.url));
    const mdxPath = path.join(directory, "docs/index.mdx");
    const source = await readFile(mdxPath, "utf8");
    const api = await extractApiRecord(directory, source, mdxPath);
    const { primary, native } = splitApiRecord(api, "rc-card");
    for (const name of ["variant", "size", "compound", "title", "onClick", "children", "ref"]) {
        assert.ok(primary.props.some(prop => prop.name === name), `${name} 必须常显`);
        assert.ok(!native.props.some(prop => prop.name === name), `${name} 不应重复折叠`);
    }
    for (const name of ["aria-label", "id", "className", "onKeyDown"]) {
        assert.equal(native.props.filter(prop => prop.name === name).length, 1, `${name} 完整保留且不重复`);
    }
    assert.deepEqual([...primary.props, ...native.props].map(prop => prop.name).sort(), api.props.map(prop => prop.name).sort());
    assert.equal(primary.props.length + native.props.length, api.props.length);
    const page = createPage(source, "rc-card", [], api);
    assert.ok(page.includes("<ApiPanel>\n\n## API"));
    assert.ok(page.indexOf("</ApiPanel>") > page.indexOf("</details>"));
    const beforeDisclosure = page.slice(page.indexOf("## API"), page.indexOf("<details data-docs-native-props>"));
    assert.match(beforeDisclosure, /symbol="CardProps"/);
    assert.match(page, /<details data-docs-native-props>\n<summary>Card 继承的原生属性（\d+ 项）<\/summary>/);
    assert.match(page, /symbol="CardPropsNativeAttributes"/);
    assert.doesNotMatch(page, /<details[^>]*\sopen(?:[\s=>])/);
});

test("生成器维护注释不会成为公开 API 的文档说明", () => {
    const source = createSearchableApiSource({
        component: "Slider", symbol: "SliderProps", props: [{
            name: "value", required: false, description: "当前值", typeText: "number",
            defaultValue: null, deprecated: false,
        }],
    });
    const ast = parse(source, { sourceType: "module", plugins: ["typescript"] });
    const documentation = ast.comments.filter(comment => comment.type === "CommentBlock" && comment.value.startsWith("*"));
    assert.ok(documentation.some(comment => comment.value.includes("当前值")));
    assert.ok(documentation.every(comment => !/AUTO-GENERATED|扁平接口/.test(comment.value)));
});

test("生成的 API 适配接口可解析，并由 Wake 原生 API 建立属性索引", () => {
    const api = {
        component: "Select",
        symbol: "SelectProps",
        props: [
            {
                name: "onChange",
                required: false,
                description: "值变化回调",
                typeText: "((value: string) => void) | ((value: string[]) => void)",
                defaultValue: null,
                deprecated: false,
            },
            {
                name: "value",
                required: true,
                description: "日期值",
                typeText: "Temporal.ZonedDateTime | null",
                defaultValue: null,
                deprecated: false,
            },
            {
                name: "nested",
                required: false,
                description: "递归配置",
                typeText: "SelectProps[]",
                defaultValue: null,
                deprecated: false,
            },
        ],
    };
    const source = createSearchableApiSource(api);
    assert.match(source, /interface SelectProps/);
    assert.doesNotMatch(source, /SelectPropsSearchIndex/);
    assert.doesNotMatch(source, /type SelectProps/);
    assert.match(source, /"onChange"\?: \(\(value: string\) => void\)/);
    assert.match(source, /declare namespace Temporal/);
    assert.match(source, /"value": Temporal\.ZonedDateTime \| null/);
    assert.doesNotMatch(source, /Temporal_ZonedDateTime/);
    assert.match(source, /Generated type-only namespace preserves the public qualified API name/);

    const demos = [{
        id: "docs/demos/search.demo.tsx",
        title: "可搜索",
        description: "按 disabled 状态过滤",
        sourceCode: "export default () => null;",
        previewPath: "/preview",
        workbenchPath: "/workbench",
        density: "compact",
        group: "数据与搜索",
    }];
    const page = createPage(`+++
title = "Select"
description = "选择器"
kind = "component"
status = "experimental"
+++

# Select

## 何时使用

先确认场景，再查看示例。

[打开 Select 工作台](/components/rc-select/workbench/)

## 代码演示

<Demos glob="./demos/*.demo.tsx" />

## API

<API source="../src/types.ts" symbol="SelectProps" component="Select" />
`, "rc-select", demos, api);

    assert.match(page, /可搜索 — 按 disabled 状态过滤/);
    assert.ok(page.indexOf("## 示例") < page.indexOf("### 何时使用"));
    assert.ok(page.indexOf("### 何时使用") < page.indexOf("## API"));
    assert.match(page, /<API source="\.\.\/_generated_api\/rc-select\.ts" symbol="SelectProps"/);
    assert.doesNotMatch(page, /ComponentApi/);
});

test("真实 AOT DOM 原生说明中的撇号可通过 Wake Docs API 构建", async () => {
    const componentDirectory = fileURLToPath(new URL("../../../components/rc-alert/", import.meta.url));
    const mdxPath = path.join(componentDirectory, "docs/index.mdx");
    const api = await extractApiRecord(componentDirectory, await readFile(mdxPath, "utf8"), mdxPath);
    const inherited = api.props.find(prop => prop.name === "id");
    assert.equal(inherited?.native, true);
    inherited.description = "The element\'s unique id.";
    const source = createSearchableApiSource(api);
    assert.ok(source.includes("element’s"));
    const temporaryRoot = fileURLToPath(new URL("../../.tmp/", import.meta.url));
    await mkdir(temporaryRoot, { recursive: true });
    const fixture = await mkdtemp(path.join(temporaryRoot, "api-contract-"));
    try {
        await mkdir(path.join(fixture, "docs"));
        const host = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
        await writeFile(path.join(fixture, "package.json"), JSON.stringify({ name: "crab-docs-api-contract", private: true, type: "module", devDependencies: { "@crab-dev/aot-dom": host.devDependencies["@crab-dev/aot-dom"] } }));
        await writeFile(path.join(fixture, "wake.config.toml"), '[docs]\nsource_dir = "docs"\ntitle = "API contract"\n');
        await writeFile(path.join(fixture, "docs/navigation.toml"), '[[group]]\nid = "project"\ntitle = "API"\npages = ["index"]\n');
        const { primary, native } = splitApiRecord(api, "rc-alert");
        await writeFile(path.join(fixture, "docs/index.mdx"), '+++\ntitle = "API contract"\n+++\n\n# API contract\n\n<API source="../api.ts" symbol="AlertProps" component="Alert" />\n\n<details data-docs-native-props>\n<summary>继承的原生属性</summary>\n\n<API source="../native.ts" symbol="AlertPropsNativeAttributes" component="Alert 原生属性" />\n\n</details>\n');
        await writeFile(path.join(fixture, "api.ts"), createSearchableApiSource(primary));
        await writeFile(path.join(fixture, "native.ts"), createSearchableApiSource(native));
        const require = createRequire(import.meta.url);
        const wakeBin = path.resolve(path.dirname(require.resolve("@crab-dev/wake/package.json")), require("@crab-dev/wake/package.json").bin);
        execFileSync(process.execPath, [wakeBin, "docs", "build", fixture, "--outdir", "dist"], { cwd: fileURLToPath(new URL("../../", import.meta.url)), stdio: "pipe" });
        await access(path.join(fixture, "dist/index.html"));
    } finally {
        assert.ok(path.resolve(fixture).startsWith(path.resolve(temporaryRoot) + path.sep));
        await rm(fixture, { recursive: true, force: true });
    }
});

test("Demo 标题、描述和分组写入 Wake 可提取的静态标题", () => {
    const metadata = createDemoSearchMetadata([{
        title: "基础用法",
        description: "支持键盘操作与 { label, value } 数据",
        group: "基础能力",
    }]);
    assert.match(metadata, /#### 基础能力/);
    assert.match(metadata, /##### 基础用法 — 支持键盘操作与 （ label, value ） 数据/);
    assert.doesNotMatch(metadata, /[{}]/);
    assert.doesNotMatch(metadata, /Demo 搜索索引/);
    assert.match(metadata, /hidden aria-hidden="true"/);
});

test("真实 Demo 完整进入教学分组，未登记或缺失的分组文件仍报错", async () => {
    const manifest = await loadLibraryManifest();
    let groupedDemos;
    for (const product of manifest.packages) {
        let files;
        try { files = await readdir(path.join(product.directory, "docs/demos")); }
        catch (error) { if (error.code === "ENOENT") continue; throw error; }
        const demos = files.filter(file => file.endsWith(".demo.tsx")).map(file => ({ id: `docs/demos/${file}` }));
        const organized = organizeDemos(product.slug, demos);
        assert.equal(organized.length, demos.length, product.slug);
        assert.equal(new Set(organized.map(demo => demo.id)).size, demos.length, product.slug);
        if (product.slug === "rc-canvas") groupedDemos = demos;
    }
    assert.ok(groupedDemos?.length, "Canvas supplies an actual grouped fixture");
    assert.throws(() => organizeDemos("rc-canvas", [...groupedDemos, { id: "docs/demos/unregistered-contract.demo.tsx" }]), /Demo 未分组/);
    assert.throws(() => organizeDemos("rc-canvas", groupedDemos.filter(demo => demo.id !== "docs/demos/visual-states.demo.tsx")), /Demo 分组引用不存在的文件/);
    const ungrouped = [{ id: "docs/demos/visual-states.demo.tsx" }];
    // The default branch uses an isolated fixture: real products may add groups.
    assert.deepEqual(organizeDemos("rc-fixture", ungrouped, { root: temporaryDirectory }), [{ ...ungrouped[0], group: null }]);
});

test("API source 必须存在且位于组件 src 目录", async () => {
    const componentDirectory = path.join(temporaryDirectory, "rc-fixture");
    const docsDirectory = path.join(componentDirectory, "docs");
    const sourceDirectory = path.join(componentDirectory, "src");
    const canonicalMdxPath = path.join(docsDirectory, "index.mdx");
    const sourcePath = path.join(sourceDirectory, "types.ts");
    await mkdir(docsDirectory, { recursive: true });
    await mkdir(sourceDirectory, { recursive: true });
    await writeFile(sourcePath, "export interface Props {}\n", "utf8");

    assert.equal(
        await resolveApiSourcePath(componentDirectory, canonicalMdxPath, "../src/types.ts"),
        sourcePath,
    );
    await assert.rejects(
        resolveApiSourcePath(componentDirectory, canonicalMdxPath, "../outside.ts"),
        /必须位于组件 src 目录内/,
    );
    await assert.rejects(
        resolveApiSourcePath(componentDirectory, canonicalMdxPath, "../src/missing.ts"),
        /不存在或无法读取/,
    );
});

test("检查模式报告孤儿 API，生成模式删除孤儿 API", async () => {
    const directory = path.join(temporaryDirectory, "orphan-api");
    const orphan = path.join(directory, "removed-component.ts");
    await mkdir(directory, { recursive: true });
    await writeFile(orphan, "export interface RemovedProps {}\n", "utf8");

    const drift = [];
    await removeOrphanGeneratedFiles(directory, new Set(), drift, true);
    assert.ok(drift.some((file) => file.endsWith("removed-component.ts")));
    await access(orphan);

    await removeOrphanGeneratedFiles(directory, new Set(), [], false);
    await assert.rejects(access(orphan), { code: "ENOENT" });
});

const lesson = {
    id: "rc-example", title: "组件教程", summary: "学习受控状态", prerequisite: "了解 useState",
    steps: [1, 2].map(number => ({ id: `step-${number}`, title: `第 ${number} 步`, goal: "读取状态", why: "单一数据来源", instruction: "点击按钮", expected: "结果增加", changes: ["连接 onClick"], source: `rc-example/step-${number}.tsx` })),
    faq: [{ question: "如何重置？", answer: "点击重置当前示例。" }],
};

const guide = {
    definition: "示例组件帮助初学者理解一项完整能力，并通过运行结果、源码和接口说明建立从概念到实现的联系。",
    useWhen: ["需要完成一项明确的界面任务并复用组件行为。", "需要通过受控状态把组件与业务数据连接起来。"],
    avoidWhen: ["已有更符合任务语义的组件时，不要只因为外观相似而替换。"],
    essentials: ["先理解组件负责什么，再选择属性。", "受控状态与变更事件保持单一数据来源。", "默认、错误、禁用和窄屏状态都要检查。"],
    accessibility: ["组件必须有可访问名称和清楚的键盘路径。", "状态不能只靠颜色表达，焦点必须始终可见。"],
};

test("一份用法涵盖场景、概念与无障碍，正文安全处理 MDX 特殊字符", () => {
    validateComponentGuide(guide, "rc-example");
    assert.throws(() => validateComponentGuide({ ...guide, useWhen: ["太短"] }, "rc-example"), /useWhen/);
    const markup = componentGuideMarkup({ ...guide, definition: "使用 <Button> 并传入 {value}" });
    assert.match(markup, /### 适用场景/);
    assert.match(markup, /### 使用要点/);
    assert.match(markup, /&lt;Button&gt;.*&#123;value&#125;/);
    assert.doesNotMatch(markup, /设计依据|覆盖矩阵/);
});

test("教程要求完整步骤、唯一 ID 与互斥示例来源", () => {
    validateTutorial(lesson, "fixture");
    assert.throws(() => validateTutorial({ ...lesson, steps: [lesson.steps[0]] }, "fixture"), /2–6/);
    assert.throws(() => validateTutorial({ ...lesson, steps: [lesson.steps[0], lesson.steps[0]] }, "fixture"), /ID/);
    assert.throws(() => validateTutorial({ ...lesson, steps: [{ ...lesson.steps[0], expected: "" }, lesson.steps[1]] }, "fixture"), /expected/);
    assert.throws(() => validateTutorial({ ...lesson, steps: [{ ...lesson.steps[0], workbench: "basic.demo.tsx" }, lesson.steps[1]] }, "fixture"), /只能选择/);
});

test("源码必须独立并默认导出，拒绝隐藏辅助文件与无效语法", () => {
    const valid = 'import Button from "@crab-dev/rc-button"; export default function Example() { return <Button>保存</Button>; }';
    assertExampleImports(valid, "valid.tsx");
    for (const specifier of ["@crab-dev/rc-button/css/index.css", "@crab-dev/rc-theme/css/index.css", "./theme.css?inline"]) {
        assert.throws(() => assertExampleImports(`import "${specifier}"; ${valid}`, "styles.tsx"), /Wake 自动加载/);
    }
    for (const specifier of ["./helper.js", "@/helpers", "@@/helpers", "@crab-dev/rc-button/src/button.js", "@crab-dev/rc-button/esm/index.mjs"]) {
        assert.throws(() => assertExampleImports(`import X from "${specifier}"; export default X;`, "invalid.tsx"), /公开包入口/);
    }
    assert.throws(() => assertExampleImports("export const value = 1;", "missing.tsx"), /默认导出/);
    assert.throws(() => assertExampleImports("export default <", "broken.tsx"), /broken.tsx.*语法/);
});

test("生成数据保留实际源码，使用动态导入并防止路径越界", async () => {
    const root = path.join(temporaryDirectory, "tutorial-fixture");
    const content = path.join(root, ".website/content");
    const examples = path.join(root, ".website/docs/examples/rc-example");
    await mkdir(content, { recursive: true }); await mkdir(examples, { recursive: true });
    const source = 'import Button from "@crab-dev/rc-button";\r\nexport default function Example() { return <Button>保存</Button>; }\r\n';
    for (const step of lesson.steps) await writeFile(path.join(root, ".website/docs/examples", step.source), source);
    const recordPath = path.join(content, "rc-example.json");
    await writeFile(recordPath, JSON.stringify(lesson));
    const loaded = await loadTutorial(root, lesson.id);
    const page = createPage('+++\ntitle = "组件"\n+++\n# 组件\n[打开工作台](/components/rc-example/workbench/)\n<Demos />',
        lesson.id, [{ title: "保存", description: "保存示例", group: null }], null, loaded.record, [], guide, "", { quickStart: loaded.quickStart });
    assert.match(page, /## 快速开始\n\n读取状态\n\n```tsx\nimport Button/);
    assert.ok(page.includes(source.trim().replaceAll("\r\n", "\n")));
    assert.ok(page.indexOf("## 快速开始") < page.indexOf("## 示例"));
    assert.doesNotMatch(page, /step-2|<Tutorial /);
    assert.ok(loaded.output.content.includes(JSON.stringify(source.replaceAll("\r\n", "\n"))));
    assert.match(loaded.output.content, /load: \(\) => import\("\.\.\/examples\/rc-example\/step-1\.js"\)/);
    assert.deepEqual(await validateTeachingInventory(root, [lesson]), { tutorials: 1, examples: 2 });
    await writeFile(path.join(examples, "unused.tsx"), source);
    await assert.rejects(validateTeachingInventory(root, [lesson]), /未关联步骤/);
    const short = { source: "rc-example/unused.tsx", goal: "显示保存按钮" };
    const customized = { ...lesson, quickStart: short };
    await writeFile(recordPath, JSON.stringify(customized));
    assert.deepEqual((await loadTutorial(root, lesson.id)).quickStart, { goal: short.goal, sourceCode: source.replaceAll("\r\n", "\n") });
    assert.deepEqual(await validateTeachingInventory(root, [customized]), { tutorials: 1, examples: 3 });
    await writeFile(recordPath, JSON.stringify({ ...lesson, quickStart: { ...short, source: "../outside.tsx" } }));
    await assert.rejects(loadTutorial(root, lesson.id), /越界/);
    await writeFile(recordPath, JSON.stringify({ ...lesson, steps: [{ ...lesson.steps[0], source: "../outside.tsx" }, lesson.steps[1]] }));
    await assert.rejects(loadTutorial(root, lesson.id), /越界/);
});

test("学习地图包含组件用途和页面链接", () => {
    const navigation = '[[group.section]]\ntitle = "基础"\npages = ["components/rc-example"]';
    const map = createLearningMap(navigation, [lesson], { "rc-example": "用于展示示例内容。" });
    assert.match(map, /用于展示示例内容/);
    assert.match(map, /\/components\/rc-example/);
});

test("组件正文只带入包内的使用注意事项，忽略维护记录且不重复 API", () => {
    const source = [
        "+++", 'title = "示例"', "+++", "", "# 示例", "[打开工作台](/components/rc-example/workbench/)",
        "## 使用注意事项", "按 Escape 后焦点回到触发器。", "## 维护记录", "仅用于内部验证。", "<Demos />",
    ].join("\n");
    const page = createPage(source, "rc-example", [], null, lesson, [], guide);
    assert.equal(page.split("按 Escape 后焦点回到触发器。").length, 2);
    assert.doesNotMatch(page, /仅用于内部验证/);
});

test("没有工作台演示时只展示一次教程并保留原有说明", () => {
    const source = '+++\ntitle = "组件"\n+++\n\n# 组件\n\n[打开工作台](/components/rc-example/workbench/)\n\n## 何时使用\n\n原有说明。\n\n<Demos />\n';
    const page = createPage(source, "rc-example", [], null, lesson);
    assert.match(page, /<Tutorial tutorial=\{tutorial\} \/>/);
    assert.doesNotMatch(page, /\/components\/rc-example\/workbench\//);
    assert.match(page, /原有说明/);
    assert.equal((page.match(/<Tutorial /g) ?? []).length, 1);
    assert.doesNotMatch(page, /<FirstExample |<ComponentDemos |## 基础示例|## 全部示例/);
    assert.ok(page.indexOf("## 示例") < page.indexOf("## 使用指南"));
});

test("组件页连续展示唯一示例集，随后提供说明和 API，保留旧示例锚点", () => {
    const source = '+++\ntitle = "组件"\n+++\n\n# 组件\n\n[打开工作台](/components/rc-example/workbench/)\n\n## 何时使用\n\n原有说明。\n\n<Demos />\n';
    const demos = [{
        id: "docs/demos/basic.demo.tsx",
        title: "基础",
        description: "展示基础能力",
        learning: { components: ["Example"], props: [], events: [], hasState: false },
        sourceCode: "export default () => null;",
        previewPath: "/preview",
        workbenchPath: "/workbench",
        density: "regular",
        group: null,
    }];
    const page = createPage(source, "rc-example", demos, { symbol: "ExampleProps", component: "Example" }, lesson, [],
        { ...guide, related: ["rc-choice"] }, "", {
            quickStart: { goal: "演示基础配置", sourceCode: "export default () => null;" },
            titles: new Map([["rc-choice", "Choice 选择"]]),
        });
    const chapters = [...page.matchAll(/^## (.+)$/gm)].map(match => match[1]);
    assert.deepEqual(chapters, ["快速开始", "示例", "使用指南", "API", "常见问题", "相关组件"]);
    assert.ok(page.indexOf("### 适用场景") < page.indexOf("## 示例"));
    assert.equal(page.split(guide.useWhen[0]).length, 2);
    assert.match(page, /\[Choice 选择\]\(\/components\/rc-choice\)/);
    assert.match(page, /id="使用说明"/);
    assert.equal((page.match(/<ComponentDemos /g) ?? []).length, 1);
    assert.doesNotMatch(page, /<FirstExample |<Tutorial |## 基础示例|## 全部示例|## 组件入门|<details>/);
    assert.match(page, /id="基础示例"/);
    assert.match(page, /id="全部示例"/);
    assert.match(page, /基础 — 展示基础能力/);
    assert.doesNotMatch(page, /原有说明/);
    assert.ok(page.includes(guide.definition));
    assert.match(page, /### 无障碍/);
    assert.ok(page.indexOf("## 示例") < page.indexOf("## 使用指南"));
    assert.ok(page.indexOf("## 使用指南") < page.indexOf("## API"));
});

test("孤儿教学页面只清理生成文件，保留手写入口", async () => {
    const directory = path.join(temporaryDirectory, "orphan-lessons");
    await mkdir(directory, { recursive: true });
    const manual = path.join(directory, "index.mdx");
    const orphan = path.join(directory, "old.mdx");
    await writeFile(manual, "# 手写入口\n");
    await writeFile(orphan, "{/* THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY. */}\n");
    await removeOrphanGeneratedFiles(directory, new Set(), [], false);
    assert.equal(await readFile(manual, "utf8"), "# 手写入口\n");
    await assert.rejects(access(orphan), { code: "ENOENT" });
});

test("首页关键代码与完整源码来自同一运行文件，缺少标记时拒绝生成", async () => {
    const root = path.join(temporaryDirectory, "home-fixture");
    const directory = path.join(root, ".website/docs/examples/home");
    await mkdir(directory, { recursive: true });
    const source = 'export default function Example() { return <>\n{/* home-source:start */}\n    <span>实际运行内容</span>\n{/* home-source:end */}\n</>; }\n';
    await writeFile(path.join(directory, "profile.tsx"), source);
    const output = await createHomeExample(root);
    assert.ok(output.content.includes(JSON.stringify(source)));
    assert.ok(output.content.includes(JSON.stringify("<span>实际运行内容</span>")));
    await writeFile(path.join(directory, "profile.tsx"), "export default function Example() { return null; }");
    await assert.rejects(createHomeExample(root), /缺少源码展示标记/);
});

test("站点、教学示例和预览组件不得另写库中已有的基础交互控件", async () => {
    for (const root of [
        new URL("../../docs/site/", import.meta.url),
        new URL("../../docs/examples/", import.meta.url),
        new URL("../../../components/rc-component-preview/src/", import.meta.url),
    ]) {
        const files = (await readdir(root, { recursive: true })).filter(file => file.endsWith(".tsx") && !file.includes("__tests__"));
        for (const file of files) {
            const source = await readFile(new URL(file.replaceAll("\\", "/"), root), "utf8");
            const ast = parse(source, { sourceType: "module", plugins: ["typescript", "jsx"] });
            const styles = new Set(ast.program.body.flatMap(statement => {
                if (statement.type === "VariableDeclaration") return statement.declarations.map(item => item.id.name);
                if (statement.type === "ImportDeclaration") return statement.specifiers.map(item => item.local.name);
                return [];
            }));
            function visit(node) {
                if (!node || typeof node !== "object") return;
                if (node.type === "JSXAttribute" && node.name.name === "className" && node.value?.type === "JSXExpressionContainer") {
                    const value = node.value.expression;
                    if (value.type === "Identifier" && value.name.endsWith("Style")) {
                        assert.ok(styles.has(value.name), `${file}: 样式引用 ${value.name} 没有定义`);
                    }
                }
                if (node.type === "JSXOpeningElement" && node.name.type === "JSXIdentifier") {
                    assert.ok(!["button", "input", "select", "textarea", "dialog"].includes(node.name.name), `${file}: 使用 Crab UI 组件替代 <${node.name.name}>`);
                    assert.ok(!node.attributes.some(attribute => attribute.name?.name === "data-mini"), `${file}: 不得手画组件缩略图`);
                }
                for (const value of Object.values(node)) {
                    if (Array.isArray(value)) value.forEach(visit);
                    else if (value && typeof value === "object") visit(value);
                }
            }
            visit(ast);
        }
    }
});

test("Demo 学习说明从实际组件、属性、事件和状态中提取", () => {
    const source = `
import Button from "../../src/index.js";
import { useState } from "@crab-dev/aot-dom";
export default function Demo() {
    const [selected, setSelected] = useState(false);
    return <Button appearance="primary" isSelected={selected} onClick={() => setSelected(true)}>保存</Button>;
}`;
    const explicit = source.replaceAll("useState", "useCell").replace("{selected}", "{selected()}");
    assert.equal(extractDemoLearning(explicit, "button.demo.tsx").hasState, true);
    assert.deepEqual(extractDemoLearning(source, "button.demo.tsx"), {
        components: ["Button"],
        props: ["appearance", "isSelected", "onClick"],
        events: ["onClick"],
        hasState: true,
    });
});

test("Radio 页面保留 Radio 和 RadioGroup 两个 API", () => {
    const source = '+++\ntitle = "Radio 单选框"\n+++\n\n# Radio 单选框\n\n[打开工作台](/components/rc-radio/workbench/)\n\n<Demos />\n';
    const page = createPage(source, "rc-radio", [], [
        { symbol: "RadioProps", component: "Radio", generatedFileName: "rc-radio.ts" },
        { symbol: "RadioGroupProps", component: "RadioGroup", generatedFileName: "rc-radio-RadioGroupProps.ts" },
    ], lesson);
    assert.doesNotMatch(page, /<FirstExample /);
    assert.match(page, /symbol="RadioProps"/);
    assert.match(page, /symbol="RadioGroupProps"/);
    assert.ok(page.includes("[RadioProps](#api-RadioProps)"));
    assert.ok(page.includes("[RadioGroupProps](#api-RadioGroupProps)"));
    assert.ok(page.includes('../_generated_api/rc-radio-RadioGroupProps.ts'));
    assert.doesNotMatch(page, /\/components\/rc-radio\/workbench\//);
});

test("组件目录按清单中的能力族优先展示界面组件，标题变化不影响目录与正文顺序", () => {
    const navigation = '[[group.section]]\ntitle = "工具组"\npages = ["components/rc-tools"]\n[[group.section]]\ntitle = "控件组"\npages = ["components/rc-example"]';
    const map = createLearningMap(navigation, [{ id: "rc-tools", title: "Tools 工具" }, lesson],
        { "rc-tools": "工具。", "rc-example": "示例。" }, [
            { slug: "rc-tools", family: "foundation" }, { slug: "rc-example", family: "base" },
        ]);
    assert.deepEqual([...map.matchAll(/^## (.+)$/gm)].map(match => match[1]), ["控件组", "工具组"]);
    assert.ok(map.indexOf('"title":"控件组"') < map.indexOf('"title":"工具组"'));
});

test("组件概览保留分类锚点与入口，为每张卡片提供用途介绍与对应示意图", () => {
    const navigation = '[[group.section]]\ntitle = "基础能力"\npages = ["components/rc-tools"]\n[[group.section]]\ntitle = "输入与操作"\npages = ["components/rc-example"]';
    const records = [{ ...lesson, id: "rc-tools", title: "Global Tokens 设计基元" }, { ...lesson, title: "Example 示例" }];
    const descriptions = { "rc-example": "示例组件的用途。", "rc-tools": "设计基础值。" };
    const products = [
        { slug: "rc-tools", family: "foundation" }, { slug: "rc-example", family: "base" },
    ];
    const map = createLearningMap(navigation, records, descriptions, products);
    assert.match(map, /description = "2 个组件与工具包/);
    assert.ok(map.indexOf("## 输入与操作") < map.indexOf("## 基础能力"));
    assert.equal((map.match(/^## /gm) ?? []).length, 2);
    assert.doesNotMatch(map, /<CatalogItem \{\.\.\./);
    const entries = [...map.matchAll(/^<CatalogItem item=\{(.+)\} \/>$/gm)].map(match => JSON.parse(match[1]));
    assert.deepEqual(entries.map(item => item.href), ["/components/rc-example", "/components/rc-tools"]);
    assert.deepEqual(entries[1], { href: "/components/rc-tools", name: "Global Tokens", label: "设计基元", description: descriptions["rc-tools"], preview: "rc-tools" });
    assert.ok(entries.every(item => !Object.hasOwn(item, "steps")));
    assert.throws(() => createLearningMap(navigation, records, {}, products), /组件概览缺少 rc-example 的用途介绍/);
    assert.throws(() => createLearningMap(navigation, [lesson]), /学习地图缺少 rc-tools/);
});

test("全部组件概览都有用途介绍和唯一的静态示意图，示意图不产生交互或额外焦点", async () => {
    const navigation = await readFile(new URL("../../docs/navigation.toml", import.meta.url), "utf8");
    const ids = [...navigation.matchAll(/"components\/(rc-[^"]+)"/g)].map(match => match[1]).sort();
    const descriptions = JSON.parse(await readFile(new URL("../../content/catalog/overview.json", import.meta.url), "utf8"));
    assert.deepEqual(Object.keys(descriptions).sort(), ids);
    assert.ok(Object.values(descriptions).every(value => typeof value === "string" && value.length >= 16 && !value.includes(" → ")));
    const artworkRoot = new URL("../../docs/site/catalog/", import.meta.url);
    const artworkIds = [];
    for (const file of (await readdir(artworkRoot)).filter(name => name.endsWith(".tsx"))) {
        const source = await readFile(new URL(file, artworkRoot), "utf8");
        const ast = parse(source, { sourceType: "module", plugins: ["typescript", "jsx"] });
        function visit(node) {
            if (!node || typeof node !== "object") return;
            if (node.type === "ObjectProperty" && node.key.type === "StringLiteral" && node.key.value.startsWith("rc-")) artworkIds.push(node.key.value);
            if (node.type === "JSXOpeningElement" && node.name.type === "JSXIdentifier") {
                const tag = node.name.name;
                if (/^[a-z]/.test(tag)) assert.ok(["svg", "g", "rect", "circle", "path", "text"].includes(tag), `${file}: 概览插图只允许静态 SVG`);
                assert.ok(!node.attributes.some(attribute => /^on[A-Z]|^tabIndex$/.test(attribute.name?.name)), `${file}: 概览插图不能产生交互或焦点`);
            }
            for (const value of Object.values(node)) {
                if (Array.isArray(value)) value.forEach(visit);
                else if (value && typeof value === "object") visit(value);
            }
        }
        visit(ast);
    }
    assert.deepEqual(artworkIds.sort(), ids);
    const preview = await readFile(new URL("preview.tsx", artworkRoot), "utf8");
    assert.match(preview, /aria-hidden="true"/);
    assert.match(preview, /focusable="false"/);
});

test("站点样式模板的 CSS 规则保持完整，不让无效闭括号吞掉后续选择器", async () => {
    const visited = new Set();
    async function check(file) {
        if (visited.has(file.href)) return;
        visited.add(file.href);
        const ast = parse(await readFile(file, "utf8"), { sourceType: "module", plugins: ["typescript"] });
        const stylesheets = ast.program.body.flatMap(statement => {
            const node = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
            if (node?.type === "VariableDeclaration") return node.declarations.map(declaration => declaration.init);
            return node?.type === "ExpressionStatement" ? [node.expression] : [];
        }).filter(node => node?.type === "TaggedTemplateExpression"
            && ["css", "keyframes", "globalStyle"].includes(node.tag.name));
        const imports = ast.program.body.filter(node => node.type === "ImportDeclaration" && !node.specifiers.length && node.source.value.startsWith("."));
        assert.ok(stylesheets.length || imports.length, `Missing stylesheet or registration imports: ${file.pathname}`);
        for (const stylesheet of stylesheets) {
            const css = stylesheet.quasi.quasis.map(part => part.value.cooked).join("0");
            let depth = 0;
            for (const character of css) {
                if (character === "{") depth += 1;
                if (character === "}") depth -= 1;
                assert.ok(depth >= 0, `Unexpected closing CSS brace: ${file.pathname}`);
            }
            assert.equal(depth, 0, `Unclosed CSS rule: ${file.pathname}`);
        }
        for (const node of imports) await check(new URL(node.source.value.replace(/\.js$/, ".ts"), file));
    }
    const site = new URL("../../docs/site/", import.meta.url);
    for (const entry of await readdir(site, { recursive: true })) {
        const relative = entry.split(path.sep).join("/");
        if (/(?:[Ss]tyles|[.]styles)[.]ts$/.test(relative) || /^styles\/(?!metrics[.])[^/]+[.]ts$/.test(relative)) {
            await check(new URL(relative, site));
        }
    }
});

test("全局令牌目录将编辑器参考色列入色板", () => {
    const [entry] = readGlobalTokens('[token]\nvscode.teal = "oklch(0.55 0.09 221)"');
    assert.equal(entry.group, "colors");
    assert.equal(entry.expression, "globalToken.vscode.teal");
});

test("全局令牌目录完整覆盖原始定义并保留非标准键和零值", async () => {
    const source = await readFile(new URL("../../../components/rc-token-global/token.toml", import.meta.url), "utf8");
    const entries = readGlobalTokens(source);
    for (const key of ["tide.40", "ink.10"]) assert.equal(entries.find(item => item.key === key)?.group, "colors");
    const declared = [...source.slice(source.indexOf("[token]")).matchAll(/^([\w.-]+)\s*=/gm)].map(match => match[1]);
    assert.deepEqual(entries.map(entry => entry.key), declared);
    assert.deepEqual(entries.filter(entry => entry.group === "colors").map(entry => entry.key),
        entries.filter(entry => entry.value.startsWith("oklch(")).map(entry => entry.key));
    const neutral = entries.filter(entry => entry.key.startsWith("neutral."));
    assert.equal(neutral.length, 11);
    assert.ok(neutral.every(entry => entry.group === "colors" && / 0 0\)$/.test(entry.value)));
    assert.ok(entries.filter(entry => entry.key.startsWith("material.")).every(entry => entry.group === "colors"));
    const purple = entries.filter(entry => entry.key.startsWith("purple."));
    assert.deepEqual(purple.map(entry => entry.key), ["10", "20", "30", "40", "80", "90", "100"].map(tone => `purple.${tone}`));
    assert.ok(purple.every(entry => entry.group === "colors" && entry.expression === `globalToken.purple["${entry.key.split(".")[1]}"]`));
    assert.equal(entries.find(entry => entry.key === "z-index.10").value, "1000");
    assert.equal(entries.find(entry => entry.key === "space.0-5").expression, 'globalToken.space["0-5"]');
    assert.equal(entries.find(entry => entry.key === "opacity.0").value, "0");
    const generated = createTokenReferenceData(source);
    parse(generated, { sourceType: "module", plugins: ["typescript"] });
    assert.match(generated, /--token-global-font-family-sans: initial;/);
    assert.notEqual(generated, createTokenReferenceData(source.replace('space.0   = "0px"', 'space.0   = "1px"')));
    assert.throws(() => readGlobalTokens('[token]\nspace.0 = "0px"\nspace.0 = "1px"'), /Duplicate/);
    assert.throws(() => readGlobalTokens('[token]\nspace.0 = 0'), /unsupported syntax/);
    assert.throws(() => readGlobalTokens('[token]\nunknown.0 = "0"'), /Unmapped/);
    assert.equal(readGlobalTokens('[build]\nprefix = "custom"\n[token]\nspace.0 = "0px"')[0].variable, "--custom-space-0");
});

test("全局令牌参考页保留章节层级与原有示例锚点且不重复包装", async () => {
    const source = await readFile(new URL("../../../components/rc-token-global/docs/index.mdx", import.meta.url), "utf8");
    const page = createPage(source, "rc-token-global", [], null, {});
    assert.equal((page.match(/^## 基础示例$/gm) ?? []).length, 1);
    assert.equal((page.match(/<TokenReference group=/g) ?? []).length, 8);
    assert.match(page, /^## 三层令牌与主题$/m);
    assert.doesNotMatch(page, /## 使用说明|FirstExample|token-reference:/);
    assert.match(page, /<Tutorial tutorial=\{tutorial\} \/>/);
    assert.match(page, /<ComponentDemos demos=\{demos\} \/>/);
});

let passed = 0;
try {
    for (const testCase of tests) {
        await testCase.run();
        passed += 1;
        console.log(`✓ ${testCase.name}`);
    }
    console.log(`生成器测试完成：${passed} 项通过。`);
} finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
}
