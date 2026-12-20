import { npmTag, releaseChannel } from "../../../scripts/component-versions.mjs";
import { readReleasePlan } from "../../../scripts/version-packages.mjs";
import { GENERATED_MARKER, normalizeNewlines, serialize } from "./format.mjs";

import { createUsageSource } from "./usage-source.mjs";
import { extractDemoMeta, extractDemoLearning } from "./demo-source.mjs";
import { isValidTypeText, normalizeApiProps, extractApiRecord, resolveApiSourcePath } from "./api-records.mjs";
import { createSearchableApiSource, splitApiRecord, validateComponentGuide, componentGuideMarkup, createDemoSearchMetadata, searchHeadingText, createPage } from "./render-component-page.mjs";
import { withGeneratedFileRetry, removeOrphanGeneratedFiles } from "./generated-files.mjs";
import { createLibraryNavigation, createLibraryData, createDependencyRecords, createDependenciesPage, updateReadmeInventory, createDesignCoverage } from "./render-library-pages.mjs";
import { emitGeneratedFile } from "./generated-files.mjs";
import { parseSourceApiProps, withApiSourceBatch } from "./api-source.mjs";
import { densityFor, organizeDemos, publicDemos, readPresentation } from "./presentation.mjs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadTutorial, validateTeachingInventory, createLearningMap, createHomeExample } from "./generate-tutorials.mjs";
import { createTokenReferenceData, readButtonStateTokens, readGlobalTokens } from "./generate-token-reference.mjs";
import { buildPerformancePages } from "./render-performance.mjs";
import { readPerformanceHistory, readLifecycleReport } from "../../../scripts/stability.mjs";
import { createStabilityReport } from "./render-stability.mjs";
import { loadLibraryManifest } from "../../../scripts/library-manifest.mjs";
import { inspectLibrary } from "../../../scripts/library-graph.mjs";
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, "../../..");
const componentsDirectory = path.join(repositoryRoot, "components");
const websiteDocsDirectory = path.join(repositoryRoot, ".website/docs");
const generatedDataDirectory = path.join(websiteDocsDirectory, "_generated");
const generatedApiDirectory = path.join(websiteDocsDirectory, "_generated_api");
const generatedPagesDirectory = path.join(websiteDocsDirectory, "components");


export function createDataModule(demos, directory, packageName) {
    const usage = createUsageSource(directory, packageName);
    const examples = demos.map(demo => ({ ...demo, sourceCode: usage(demo) }));
    return `/**\n * ${GENERATED_MARKER}\n */\n\nimport type { ComponentDemoRecord } from "../site/componentDemos.js";\n\nexport const demos = ${serialize(examples)} as const satisfies readonly ComponentDemoRecord[];\n`;
}

function createComponentPreviews(records) {
    const previews = {};
    for (const { slug, demos, presentation = readPresentation(slug) } of records) {
        if (Object.hasOwn(previews, slug)) throw new Error(`顶部预览组件重复：${slug}`);
        function preview(name, design) {
            const override = name && `docs/demos/${name}`;
            const demo = demos.find(item => (!override || item.id === override) && (!item.designs || item.designs.includes(design)));
            if (!demo) throw new Error(`${slug}: 顶部预览缺少${override ? `指定 Demo ${override}` : "可用 Demo"}`);
            const { id, title, previewPath, workbenchPath, density } = demo;
            return { id, title, previewPath, workbenchPath, density };
        }
        const record = preview(presentation.heroDemo);
        for (const [design, name] of Object.entries(presentation.heroByDesign ?? {})) {
            (record.designs ??= {})[design] = preview(name, design);
        }
        previews[slug] = record;
    }
    return `/**\n * ${GENERATED_MARKER}\n */\n\nimport type { ComponentPreviewRecord } from "../site/componentHeroPreview.js";\n\nexport const componentPreviews = ${serialize(previews)} as const satisfies Readonly<Record<string, ComponentPreviewRecord>>;\n`;
}

async function generateDocsBatch({ check: checkOnly = false } = {}) {
    const emitFile = (...args) => emitGeneratedFile(...args, { check: checkOnly });
    const manifest = await loadLibraryManifest();
    const { plan } = await readReleasePlan();
    const planned = new Map(plan.releases.filter(r => r.type !== "none").map(r => [r.name, r.newVersion]));
    const titles = new Map(manifest.packages.map(item => [item.slug, item.title]));
    // Dev regeneration reuses this module; read authored JSON again each run.
    const [componentGuides, componentDescriptions] = await Promise.all([
        readFile(path.join(repositoryRoot, ".website/content/component-guides.json"), "utf8").then(JSON.parse),
        readFile(path.join(repositoryRoot, ".website/content/catalog/overview.json"), "utf8").then(JSON.parse),
    ]);
    const directoryEntries = await readdir(componentsDirectory, { withFileTypes: true });
    const componentSlugs = directoryEntries
        .filter((entry) => entry.isDirectory() && entry.name.startsWith("rc-"))
        .map((entry) => entry.name)
        .sort();

    const registeredSlugs = manifest.packages.map(item => item.slug).sort();
    if (JSON.stringify(componentSlugs) !== JSON.stringify(registeredSlugs)) {
        throw new Error("组件目录与 library.manifest.json 产品清单不一致");
    }

    const guideSlugs = Object.keys(componentGuides).sort();
    const missingGuides = componentSlugs.filter((slug) => !guideSlugs.includes(slug));
    const orphanGuides = guideSlugs.filter((slug) => !componentSlugs.includes(slug));
    if (missingGuides.length > 0 || orphanGuides.length > 0) {
        throw new Error(
            `新手指南与组件不一致；缺少：${missingGuides.join(", ") || "无"}；多余：${orphanGuides.join(", ") || "无"}`,
        );
    }
    for (const slug of componentSlugs) validateComponentGuide(componentGuides[slug], slug);

    const navigation = createLibraryNavigation(manifest);

    const navigationSlugs = new Set(
        [...navigation.matchAll(/"components\/(rc-[^"]+)"/g)].map((match) => match[1]),
    );
    const missingNavigation = componentSlugs.filter((slug) => !navigationSlugs.has(slug));
    const orphanNavigation = [...navigationSlugs].filter((slug) => !componentSlugs.includes(slug));
    if (missingNavigation.length > 0 || orphanNavigation.length > 0) {
        throw new Error(
            `导航与组件不一致；缺少：${missingNavigation.join(", ") || "无"}；多余：${orphanNavigation.join(", ") || "无"}`,
        );
    }

    const outputs = [{ filePath: path.join(websiteDocsDirectory, "navigation.toml"), content: navigation }];
    const readmePath = path.join(repositoryRoot, "README.md");
    outputs.push({ filePath: readmePath, content: updateReadmeInventory(await readFile(readmePath, "utf8"), manifest) });
    const history = await readPerformanceHistory();
    const performance = buildPerformancePages(manifest.packages, history, await readLifecycleReport());
    outputs.push({ filePath: path.join(websiteDocsDirectory, "../public/performance/samples.json"), content: JSON.stringify(history) + "\n" });
    outputs.push({ filePath: path.join(websiteDocsDirectory, "guides/performance-report.mdx"), content: performance.overview });
    for (const [slug, content] of performance.bookmarks) {
        outputs.push({ filePath: path.join(generatedPagesDirectory, slug, "performance.mdx"), content });
    }
    outputs.push({ filePath: path.join(websiteDocsDirectory, "guides/performance-detail.mdx"), content: performance.detailPage });
    outputs.push({ filePath: path.join(generatedDataDirectory, "performance-details.ts"), content: `// ${GENERATED_MARKER}
export const environment = ${JSON.stringify(history.at(-1)?.environment ?? "")};
export const date = ${JSON.stringify(history.at(-1)?.date ?? "")};
export const reports: Partial<Record<string, {
    title: string; status: string; passed: number; total: number; base: string | null; revisions: string[]; trend: string[];
    sections: { name: string; href: string; link: string; method: string; rows: string[][] }[];
}>> = ${JSON.stringify(performance.details)};
` });
    outputs.push({ filePath: path.join(generatedDataDirectory, "performance.ts"), content: `// ${GENERATED_MARKER}
export const performanceSummary: Partial<Record<string, {
    lifecycle: string; passed: number; total: number; count: number; regressions: number; baselineCount: number; date: string;
    rows: { label: string; value: string; limit: string; result: string; change: string }[];
}>> = ${JSON.stringify(performance.summary)};
` });
    const { report, details } = await createStabilityReport(manifest);
    outputs.push({ filePath: path.join(generatedDataDirectory, "stability.ts"), content: `// ${GENERATED_MARKER}
export const stability: Record<string, {
    lines: number | null; branches: number | null; passed: number | null;
    visual: string; next: string | null; checks: [string, boolean][];
}> = ${JSON.stringify(details)};
` });
    outputs.push({ filePath: path.join(websiteDocsDirectory, "guides/stability-report.mdx"), content: report });
    outputs.push({ filePath: path.join(websiteDocsDirectory, "guides/design-coverage.mdx"), content: createDesignCoverage(manifest) });
    outputs.push({ filePath: path.join(generatedDataDirectory, "library.ts"), content: await createLibraryData(manifest, websiteDocsDirectory) });
    const dependencies = createDependencyRecords(manifest, await inspectLibrary(manifest));
    outputs.push({ filePath: path.join(generatedDataDirectory, "library-dependencies.ts"), content: `// ${GENERATED_MARKER}\nimport type { LibraryDependencyRecord } from "../site/libraryDependencies.js";\nexport const libraryDependencies = ${serialize(dependencies)} as const satisfies readonly LibraryDependencyRecord[];\n` });
    outputs.push({ filePath: path.join(websiteDocsDirectory, "guides/dependencies.mdx"), content: createDependenciesPage(dependencies) });
    const [referenceSource, semanticSource, buttonSource] = await Promise.all(
        ["rc-token-global", "rc-token-semantic", "rc-button"].map(slug => readFile(path.join(componentsDirectory, slug, "token.toml"), "utf8")),
    );
    const referenceTokens = readGlobalTokens(referenceSource);
    const stateOpacity = readButtonStateTokens(buttonSource, semanticSource, referenceTokens);
    outputs.push({
        filePath: path.join(generatedDataDirectory, "button-state.ts"),
        content: `// ${GENERATED_MARKER}\nexport const buttonStateOpacity = ${serialize(stateOpacity)} as const;\n`,
    });
    outputs.push({
        filePath: path.join(generatedDataDirectory, "globalTokenReference.ts"),
        content: createTokenReferenceData(referenceSource),
    });
    outputs.push(await createHomeExample(repositoryRoot));
    const lessons = [];
    const componentPreviewRecords = [];
    const demoDesigns = {};
    const apiOwners = [];
    const ownersByProperty = new Map();
    const exampleIds = {};
    const components = {};
    const globalDemoKeys = new Set();
    let demoCount = 0;

    for (const slug of componentSlugs) {
        const product = manifest.packages.find(item => item.slug === slug);
        components[slug] = {
            title: product.title, version: product.packageJson.version, status: product.status,
            tag: product.status === "deprecated" ? null : npmTag(releaseChannel(product.status)),
            planned: planned.get(product.name),
            category: manifest.categories.find(item => item.id === product.category).title,
            description: componentDescriptions[slug],
        };
        const componentDirectory = path.join(componentsDirectory, slug);
        const canonicalMdxPath = path.join(componentDirectory, "docs/index.mdx");
        const canonicalMdx = (await readFile(canonicalMdxPath, "utf8"))
            .replace(/^title = .*$/m, `title = ${JSON.stringify(product.title)}`)
            .replace(/^status = .*$/m, `status = ${JSON.stringify(product.status)}`);
        const demoDirectory = path.join(componentDirectory, "docs/demos");
        const demoFiles = (await readdir(demoDirectory, { withFileTypes: true }))
            .filter((entry) => entry.isFile() && entry.name.endsWith(".demo.tsx"))
            .map((entry) => entry.name)
            .sort();

        const presentation = readPresentation(slug);
        const demos = [];
        for (const demoFile of demoFiles) {
            const sourcePath = path.join(demoDirectory, demoFile);
            const sourceCode = normalizeNewlines(await readFile(sourcePath, "utf8"));
            const meta = extractDemoMeta(sourceCode, sourcePath);
            const learning = extractDemoLearning(sourceCode, sourcePath);
            const id = `docs/demos/${demoFile}`;
            const uniqueKey = `${slug}:${id}`;
            if (globalDemoKeys.has(uniqueKey)) {
                throw new Error(`${sourcePath}: Demo ID 重复：${id}`);
            }
            globalDemoKeys.add(uniqueKey);
            demos.push({
                id,
                title: meta.title,
                description: meta.description,
                learning,
                sourceCode,
                previewPath: `/components/${slug}/workbench/?__wake_demo=${encodeURIComponent(id)}`,
                workbenchPath: `/components/${slug}/workbench/#/components/${encodeURIComponent(id)}`,
                density: presentation.previewDensity,
            });
        }
        const organizedDemos = organizeDemos(slug, demos);
        const published = publicDemos(organizedDemos, presentation, slug);
        exampleIds[slug] = Object.fromEntries(published.map(demo => [
            demo.title, demo.id.replace(/^docs\/demos\//, "").replace(/\.demo\.tsx$/, ""),
        ]));
        const sharedTitles = new Set();
        for (const demo of published) {
            const title = searchHeadingText(`${demo.title} — ${demo.description}`);
            if (!demo.designs) {
                sharedTitles.add(title);
                if (demoDesigns[slug]) delete demoDesigns[slug][title];
            } else if (!sharedTitles.has(title)) {
                const restrictions = demoDesigns[slug] ??= {};
                restrictions[title] = [...new Set([...(restrictions[title] ?? []), ...demo.designs])];
            }
        }
        componentPreviewRecords.push({ slug, demos: published, presentation });
        demoCount += organizedDemos.length;

        const api = [];
        for (const [index, tag] of [...canonicalMdx.matchAll(/<API\b[^>]*\/>/g)].entries()) {
            const record = await extractApiRecord(componentDirectory, canonicalMdx, canonicalMdxPath, tag[0]);
            record.generatedFileName = index === 0 ? `${slug}.ts` : `${slug}-${record.symbol}.ts`;
            if (api.some(current => current.symbol === record.symbol)) throw new Error(`${slug}: API symbol 重复 ${record.symbol}`);
            api.push(record);
        }
        const lesson = await loadTutorial(repositoryRoot, slug, organizedDemos);
        lessons.push({ ...lesson.record, title: product.title });
        outputs.push(lesson.output);
        outputs.push({
            filePath: path.join(generatedDataDirectory, `${slug}.ts`),
            content: createDataModule(published, componentDirectory, product.name),
        });
        for (const record of api) {
            const { primary, native } = splitApiRecord(record, slug);
            for (const table of [primary, native]) {
                if (!table?.props.length) continue;
                const owner = apiOwners.push([slug, table.symbol]) - 1;
                for (const { name } of table.props) {
                    if (!ownersByProperty.has(name)) ownersByProperty.set(name, []);
                    ownersByProperty.get(name).push(owner);
                }
            }
            if (primary.props.length) outputs.push({
                filePath: path.join(generatedApiDirectory, primary.generatedFileName),
                content: createSearchableApiSource(primary),
            });
            if (native) {
                // Wake eagerly embeds every <API> tag in its entry. Keep the full
                // inherited types in the corresponding route and share name sets.
                const rows = native.props.map(prop => [
                    prop.name, prop.typeText, prop.description === "暂无说明。" ? "" : prop.description,
                    prop.required, prop.defaultValue, prop.deprecated,
                ]);
                outputs.push({
                    filePath: path.join(generatedApiDirectory, native.generatedFileName),
                    content: `// ${GENERATED_MARKER}\nimport type { NativeRow } from "../site/nativeAttributes.js";\nexport const rows: readonly NativeRow[] = ${JSON.stringify(rows)};\n`,
                });
            }
        }
        outputs.push({
            filePath: path.join(generatedPagesDirectory, `${slug}.mdx`),
            content: createPage(
                canonicalMdx,
                slug,
                published,
                api,
                lesson.record,
                slug === "rc-token-global" ? referenceTokens : [],
                componentGuides[slug],
                componentDescriptions[slug],
                { quickStart: lesson.quickStart, titles },
            ),
        });
    }

    if (demoCount !== globalDemoKeys.size) {
        throw new Error(`Demo 存在重复：${demoCount} 项中只有 ${globalDemoKeys.size} 个唯一 ID`);
    }

    outputs.push({
        filePath: path.join(generatedDataDirectory, "component-demo-designs.ts"),
        content: `// ${GENERATED_MARKER}\nimport type { DesignSystem } from "@crab-dev/rc-token-semantic";\nexport const componentDemoDesigns: Readonly<Partial<Record<string, Readonly<Partial<Record<string, readonly DesignSystem[]>>>>>> = ${serialize(demoDesigns)};\n`,
    });
    outputs.push({
        filePath: path.join(generatedDataDirectory, "component-previews.ts"),
        content: createComponentPreviews(componentPreviewRecords),
    });

    // Most DOM events share the same set of interfaces. Store each set once.
    const groups = new Map();
    for (const [name, owners] of ownersByProperty) {
        const key = owners.join(",");
        if (!groups.has(key)) groups.set(key, { owners, names: [] });
        groups.get(key).names.push(name);
    }
    outputs.push({
        filePath: path.join(generatedDataDirectory, "component-info.ts"),
        content: `// ${GENERATED_MARKER}
export const componentInfo: Record<string, { title: string; description: string; version: string; status: string; tag: string | null; planned?: string; category: string }> = ${serialize(components)};
`,
    });
    outputs.push({
        filePath: path.join(generatedDataDirectory, "component-search.ts"),
        content: `// ${GENERATED_MARKER}
export const apiOwners: [string, string][] = ${JSON.stringify(apiOwners)};
export const propertyGroups: [string[], number[]][] = ${JSON.stringify(Array.from(groups.values(), ({ names, owners }) => [names, owners]))};
export const exampleIds: Record<string, Record<string, string>> = ${JSON.stringify(exampleIds)};
`,
    });
    const teaching = await validateTeachingInventory(repositoryRoot, lessons, ["home/profile.tsx"]);
    outputs.push({ filePath: path.join(websiteDocsDirectory, "learn/components.mdx"), content: createLearningMap(navigation, lessons, componentDescriptions, manifest.packages.map(item => ({ ...item, categoryTitle: manifest.categories.find(category => category.id === item.category).title }))) });
    const drift = [];
    for (const output of outputs) {
        await emitFile(output.filePath, output.content, drift);
    }
    const expectedApiFiles = new Set(
        outputs
            .map((output) => output.filePath)
            .filter((filePath) => path.dirname(filePath) === generatedApiDirectory),
    );
    await removeOrphanGeneratedFiles(generatedApiDirectory, expectedApiFiles, drift, checkOnly);
    for (const directory of [generatedDataDirectory, path.join(websiteDocsDirectory, "_generated_tutorials"), path.join(websiteDocsDirectory, "learn")]) {
        const expectedFiles = new Set(outputs.map(output => output.filePath).filter(file => path.dirname(file) === directory));
        await removeOrphanGeneratedFiles(directory, expectedFiles, drift, checkOnly);
    }

    if (checkOnly && drift.length > 0) {
        throw new Error(`组件文档生成产物存在漂移：\n${drift.map((file) => `- ${file}`).join("\n")}`);
    }

    const action = checkOnly ? "检查" : "生成";
    console.log(`${action}完成：${componentSlugs.length} 个组件页，${teaching.tutorials} 份教程，${teaching.examples} 个教学示例，${demoCount} 个唯一 Demo，${drift.length} 个文件变化。`);
}

function generateDocs(options) {
    return withApiSourceBatch(() => generateDocsBatch(options));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) await generateDocs({ check: process.argv.includes("--check") });

export {
    extractDemoMeta,
    extractDemoLearning,
    validateComponentGuide,
    componentGuideMarkup,
    createLibraryNavigation,
    createDependencyRecords,
    createDesignCoverage,
    createComponentPreviews,
    createDemoSearchMetadata,
    createPage,
    createSearchableApiSource,
    splitApiRecord,
    densityFor,
    extractApiRecord,
    generateDocs,
    isValidTypeText,
    normalizeApiProps,
    organizeDemos,
    parseSourceApiProps,
    removeOrphanGeneratedFiles,
    resolveApiSourcePath,
    withGeneratedFileRetry,
};
