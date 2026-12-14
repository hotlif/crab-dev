import { readFileSync } from "node:fs";
import path from "node:path";
import { readLibraryMetadata, repositoryRoot } from "../../../scripts/library-manifest.mjs";

const designIds = readLibraryMetadata().designSystems.map(item => item.id);
const retiredDesigns = /\b(?:md3|shadcn|macos|material design|tahoe)\b/i;

const densities = new Set(["compact", "regular", "spacious"]);
const demoName = /^[^/\\]+\.demo\.tsx$/;

export function validatePresentation(value, context) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${context}: 展示配置必须是对象`);
    for (const key of Object.keys(value)) if (!["previewDensity", "groups", "heroDemo", "demoDesigns", "heroByDesign"].includes(key)) throw new Error(`${context}: 未知展示配置 ${key}`);
    if (value.previewDensity !== undefined && !densities.has(value.previewDensity)) throw new Error(`${context}: 无效 previewDensity`);
    if (value.heroDemo !== undefined && !demoName.test(value.heroDemo)) throw new Error(`${context}: 无效 heroDemo`);
    for (const key of ["demoDesigns", "heroByDesign"]) {
        const map = value[key];
        if (map !== undefined && (!map || typeof map !== "object" || Array.isArray(map))) throw new Error(`${context}: ${key} 必须是对象`);
    }
    for (const [name, ids] of Object.entries(value.demoDesigns ?? {})) {
        if (!demoName.test(name) || !Array.isArray(ids) || ids.length === 0 || new Set(ids).size !== ids.length || ids.some(id => !designIds.includes(id))) {
            throw new Error(`${context}: 无效 demoDesigns 配置 ${name}`);
        }
    }
    for (const [id, name] of Object.entries(value.heroByDesign ?? {})) {
        if (!designIds.includes(id) || typeof name !== "string" || !demoName.test(name)) throw new Error(`${context}: 无效 heroByDesign 配置 ${id}`);
    }
    if (value.groups !== undefined && !Array.isArray(value.groups)) throw new Error(`${context}: groups 必须是数组`);
    const names = new Set(), titles = new Set();
    for (const group of value.groups ?? []) {
        if (!group || typeof group.title !== "string" || !group.title.trim() || titles.has(group.title)) throw new Error(`${context}: Demo 分组标题无效或重复`);
        titles.add(group.title);
        if (!Array.isArray(group.demos) || !group.demos.length) throw new Error(`${context}: Demo 分组不能为空`);
        for (const name of group.demos) {
            if (typeof name !== "string" || !demoName.test(name)) throw new Error(`${context}: Demo 分组文件名无效`);
            if (names.has(name)) throw new Error(`${context}: Demo 分组重复：${name}`);
            names.add(name);
        }
    }
    return { previewDensity: "regular", groups: [], ...value };
}

/** Read authored metadata again so long-running documentation watches stay fresh. */
export function readPresentation(slug, { root = repositoryRoot } = {}) {
    if (!/^rc-[a-z0-9-]+$/.test(slug)) throw new Error("无效组件路径");
    const file = path.join(root, "components", slug, "docs/presentation.json");
    try { return validatePresentation(JSON.parse(readFileSync(file, "utf8")), file); }
    catch (error) {
        if (error.code === "ENOENT") return validatePresentation({}, file);
        throw error;
    }
}

export const densityFor = slug => readPresentation(slug).previewDensity;

export function organizeDemos(slug, demos, options) {
    const { groups } = readPresentation(slug, options);
    if (!groups.length) return demos.map(demo => ({ ...demo, group: null }));
    const byName = new Map(demos.map(demo => [path.posix.basename(demo.id), demo]));
    const organized = [], assigned = new Set();
    for (const group of groups) for (const name of group.demos) {
        const demo = byName.get(name);
        if (!demo) throw new Error(`${slug}: Demo 分组引用不存在的文件：${name}`);
        assigned.add(name);
        organized.push({ ...demo, group: group.title });
    }
    const unassigned = [...byName.keys()].filter(name => !assigned.has(name));
    if (unassigned.length) throw new Error(`${slug}: Demo 未分组：${unassigned.join(", ")}`);
    return organized;
}

/** Workbench matrices compare designs. Public examples inherit the reader's design by default. */
export function publicDemos(demos, { demoDesigns = {} }, slug) {
    const visible = demos.filter(demo => !/^visual-(?:matrix|states)\.demo\.tsx$/.test(path.posix.basename(demo.id)));
    for (const name of Object.keys(demoDesigns)) {
        if (!visible.some(demo => path.posix.basename(demo.id) === name)) throw new Error(`${slug}: 公开 Demo 不存在 ${name}`);
    }
    return visible.map(demo => {
        const name = path.posix.basename(demo.id);
        const designs = demoDesigns[name];
        for (const design of designs ?? designIds) {
            if (retiredDesigns.test(`${demo.title} ${demo.description}`)) {
                throw new Error(`${slug}/${design}: Demo ${name} 的说明混入其他主题`);
            }
            for (const match of demo.sourceCode.matchAll(/["'](md3|macos|shadcn)["']/g)) {
                if (match[1] !== design) throw new Error(`${slug}/${design}: Demo ${name} 固定了其他主题`);
            }
        }
        return designs ? { ...demo, designs } : demo;
    });
}
