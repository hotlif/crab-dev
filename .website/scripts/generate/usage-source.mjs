import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { normalizeNewlines } from "./format.mjs";
import { parseTypeScript, visitSyntax } from "./syntax.mjs";

function bindings(statement) {
    const declaration = statement.declaration ?? statement;
    if (declaration.type === "VariableDeclaration") return declaration.declarations.map(item => item.id.name);
    return declaration.id ? [declaration.id.name] : [];
}

// Helper files are shared by multiple examples. Only follow declarations that
// the selected example actually imports, retaining the original TSX and styles.
function helperModule(filename) {
    const code = normalizeNewlines(readFileSync(filename, "utf8"));
    const declarations = new Map();
    for (const node of parseTypeScript(code, filename).program.body) {
        if (node.type === "ImportDeclaration") {
            for (const spec of node.specifiers) declarations.set(spec.local.name, { node, spec });
        } else {
            const declaration = node.declaration ?? node;
            const text = code.slice(declaration.start, declaration.end);
            const names = new Set();
            visitSyntax(declaration, child => {
                if (child.type === "Identifier" || child.type === "JSXIdentifier") names.add(child.name);
            });
            for (const name of bindings(node)) declarations.set(name, { node, text, names });
        }
    }
    return declarations;
}

export function createUsageSource(directory, packageName) {
    const modules = new Map();
    return ({ id, sourceCode }) => {
        const file = path.join(directory, id);
        const inlinePanel = packageName === "@crab-dev/rc-date-picker"
            && /^docs\/demos\/(?:date|time|dateTime)PickerPanel\.demo\.tsx$/.test(id);
        if (inlinePanel) sourceCode = sourceCode.replace(/\b((?:Date|Time|DateTime)Picker)Panel\b/g, "$1");
        const imports = new Map();
        const helpers = [];
        const included = new Set();
        const body = [];
        const load = (filename, name) => {
            if (!modules.has(filename)) modules.set(filename, helperModule(filename));
            const module = modules.get(filename);
            const entry = module.get(name);
            if (!entry) throw new Error(filename + ": 未找到示例依赖 " + name);
            if (included.has(entry)) return;
            included.add(entry);
            if (entry.spec) {
                addImport(filename, entry.node, entry.spec);
            } else {
                for (const ref of entry.names) if (module.has(ref)) load(filename, ref);
                helpers.push(entry.text);
            }
        };
        const addImport = (filename, node, spec) => {
            let from = node.source.value;
            const local = spec.local.name;
            let imported = spec.imported?.name ?? (spec.type === "ImportNamespaceSpecifier" ? "*" : "default");
            if (from.startsWith(".")) {
                const absolute = path.resolve(path.dirname(filename), from);
                const relative = path.relative(directory, absolute).replaceAll("\\", "/");
                if (relative.startsWith("src/") && relative !== "src/columnUtils.js") {
                    from = packageName;
                    if (imported === "default" && (relative.startsWith("src/shapes/") || relative === "src/viewport.js"
                        || relative === "src/context.js" || packageName === "@crab-dev/rc-canvas"
                        || packageName === "@crab-dev/rc-date-picker" && relative !== "src/index.js")) {
                        imported = local;
                    }
                } else {
                    if (!relative.startsWith("docs/") && relative !== "src/columnUtils.js") throw new Error(filename + ": 非示例依赖 " + from);
                    const ts = absolute.replace(/\.js$/, ".ts");
                    load(existsSync(ts) ? ts : ts + "x", imported);
                    return;
                }
            }
            const typeOnly = node.importKind === "type" || spec.importKind === "type";
            if (!imports.has(from)) imports.set(from, new Map());
            const names = imports.get(from);
            if (!names.has(local) || !typeOnly) names.set(local, { imported, typeOnly });
        };
        const source = parseTypeScript(sourceCode, file);
        let meta;
        for (const node of source.program.body) {
            if (node.type === "ExportNamedDeclaration" && bindings(node).includes("meta")) {
                meta = sourceCode.slice(node.declaration.start, node.end);
                continue;
            }
            if (node.type === "ImportDeclaration" && node.specifiers.length) {
                for (const spec of node.specifiers) addImport(file, node, spec);
            } else body.push(sourceCode.slice(node.start, node.end));
        }
        const lines = inlinePanel ? ["// 演示单独展示了内部面板。项目中使用公开选择器，点击输入框打开面板。"] : [];
        for (const [from, names] of imports) {
            const named = [];
            let main;
            for (const [local, { imported, typeOnly }] of names) {
                if (imported === "default" && !main && !typeOnly) main = local;
                else if (imported === "*") lines.push('import * as ' + local + ' from "' + from + '";');
                else named.push((typeOnly ? "type " : "") + imported + (local === imported ? "" : " as " + local));
            }
            const list = [main, named.length && "{ " + named.join(", ") + " }"].filter(Boolean);
            if (list.length) lines.push('import ' + list.join(", ") + ' from "' + from + '";');
        }
        if (meta && body.some(text => /\bmeta\./.test(text))) body.unshift(meta);
        const example = [lines.join("\n"), ...helpers, ...body].join("\n\n").trim() + "\n";
        parseTypeScript(example, file);
        return example;
    };
}
