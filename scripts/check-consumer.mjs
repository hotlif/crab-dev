import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadLibraryManifest, repositoryRoot } from "./library-manifest.mjs";
import { resolveYarnEntry } from "./package-manager.mjs";
import { AOT_DOM } from "./aot-dom-peer-contract.mjs";
import { exportTargets, publishedRuntimeProblems } from "./check-exports.mjs";

function run(command, args, options) {
    return new Promise((resolveRun, reject) => {
        let output = "";
        const child = spawn(command, args, { windowsHide: true, ...options, stdio: ["ignore", "pipe", "pipe"] });
        child.stdout.on("data", (chunk) => { output += chunk; });
        child.stderr.on("data", (chunk) => { output += chunk; });
        child.once("error", reject);
        child.once("exit", (code) => code === 0 ? resolveRun(output) : reject(new Error(`${args.join(" ")} failed (${code}):\n${output}`)));
    });
}

/** Environment for the generated offline fixture, never the repository install. */
export function offlineConsumerEnvironment(parent) {
    // The root install already validates the lockfile/cache. Hardened mode needs
    // registry metadata and cannot run with this fixture's network prohibition.
    // Keep root PR hardening enabled; remove this scoped override when Yarn can
    // perform hardened installs offline. Checksums and immutable reinstall remain.
    const env = { ...parent, YARN_ENABLE_NETWORK: "false", YARN_ENABLE_HARDENED_MODE: "false" };
    delete env.NODE_OPTIONS;
    delete env.NODE_PATH;
    delete env.WAKE_NATIVE_PATH;
    delete env.WAKE_TEST_HOST_PATH;
    return env;
}

async function packLocalRuntime(source, archive) {
    const yarn = await resolveYarnEntry(process.env.npm_execpath);
    const env = offlineConsumerEnvironment(process.env);
    await run(process.execPath, [yarn, "pack", "--out", archive], { cwd: source, env });
}

/** Keep local release trials relocatable without carrying Wake or the host workspace into the consumer. */
export async function consumerManifest(rootPackage, components, root, directory, pack = packLocalRuntime) {
    const resolutions = { ...components };
    for (const name of [AOT_DOM, "@crab-dev/css"]) {
        const resolution = rootPackage.resolutions?.[name];
        if (resolution?.startsWith("portal:")) {
            const source = resolve(root, resolution.slice("portal:".length));
            const file = basename(name) + ".tgz";
            await pack(source, join(directory, "packages", file));
            resolutions[name] = "file:./packages/" + file;
            continue;
        }
        if (!resolution?.startsWith("file:") || !resolution.endsWith(".tgz")) continue;
        const archive = resolve(root, resolution.slice(5));
        const file = basename(archive);
        await copyFile(archive, join(directory, "packages", file));
        resolutions[name] = `file:./packages/${file}`;
    }
    return {
        name: "crab-library-consumer-check", private: true, type: "module", packageManager: rootPackage.packageManager,
        dependencies: { ...components, typescript: rootPackage.devDependencies.typescript, [AOT_DOM]: rootPackage.devDependencies[AOT_DOM] },
        resolutions,
    };
}

/** Pack real publish artifacts, then install them outside the repository without network access. */
export async function checkConsumer() {
    const { packages } = await loadLibraryManifest();
    const yarn = await resolveYarnEntry(process.env.npm_execpath);
    const rootPackage = JSON.parse(await readFile(join(repositoryRoot, "package.json"), "utf8"));
    const directory = await mkdtemp(join(tmpdir(), "crab-library-consumer-"));
    const archives = join(directory, "packages");
    await mkdir(archives);
    // Parent Yarn's injected PnP loaders would make a consumer accidentally resolve workspace source.
    const env = { ...process.env, YARN_ENABLE_IMMUTABLE_INSTALLS: "false", YARN_ENABLE_NETWORK: "false" };
    delete env.NODE_OPTIONS;
    delete env.NODE_PATH;
    const dependencies = {};
    for (let offset = 0; offset < packages.length; offset += 4) {
        const batch = packages.slice(offset, offset + 4);
        const results = await Promise.allSettled(batch.map(async (entry) => {
            const problems = await publishedRuntimeProblems(entry.directory);
            if (problems.length) throw new Error(`${entry.name}: ${problems.join("\n")}`);
            const archive = join(archives, `${entry.slug}.tgz`);
            await run(process.execPath, [yarn, "pack", "--out", archive], { cwd: entry.directory, env });
            dependencies[entry.name] = `file:./packages/${entry.slug}.tgz`;
        }));
        const failures = results.filter((result) => result.status === "rejected");
        if (failures.length) throw new Error(failures.map(({ reason }) => reason.message).join("\n"));
    }
    await copyFile(join(repositoryRoot, "yarn.lock"), join(directory, "yarn.lock"));
    const manifest = await consumerManifest(rootPackage, dependencies, repositoryRoot, directory);
    await writeFile(join(directory, "package.json"), JSON.stringify(manifest, null, 4));
    await writeFile(join(directory, ".yarnrc.yml"), JSON.stringify({
        nodeLinker: "pnp", pnpMode: "strict", pnpFallbackMode: "none", enableScripts: false, enableNetwork: false, enableGlobalCache: false,
        cacheFolder: join(repositoryRoot, ".yarn", "cache"),
        // Third-party package metadata fixes; no library package receives injected dependencies.
        packageExtensions: {
            "elkjs@0.12.1": { dependencies: { "web-worker": "1.4.1" } },
        },
    }, null, 4));
    console.log(`Packed ${packages.length} libraries; installing independent PnP consumer without network (${directory}).`);
    const installEnv = offlineConsumerEnvironment(env);
    await run(process.execPath, [yarn, "install", "--mode=skip-build"], { cwd: directory, env: installEnv });
    await run(process.execPath, [yarn, "install", "--immutable", "--mode=skip-build"], { cwd: directory, env: installEnv });
    const targets = packages.flatMap((entry) => exportTargets(entry.packageJson.exports).map((target) => ({ ...target, name: entry.name })));
    const javascript = packages.filter((entry) => exportTargets(entry.packageJson.exports).some((target) => target.subpath === "." && target.condition === "import"));
    await writeFile(join(directory, "consume.mjs"), `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pnp = require('pnpapi');
const keys = module => Object.keys(module).filter(key => key !== '__esModule').sort();
const runtime = ${JSON.stringify(AOT_DOM)};
const provider = require.resolve(runtime);
const peers = new Set(${JSON.stringify(javascript.filter(({ packageJson }) => packageJson.peerDependencies?.[AOT_DOM]).map(({ name }) => name))});
const errors = [];
for (const name of ${JSON.stringify(javascript.map(({ name }) => name))}) {
    try {
        const location = pnp.getPackageInformation(pnp.findPackageLocator(require.resolve(name))).packageLocation;
        assert.ok(!location.includes('/components/') && !location.includes('\\\\components\\\\'), name + ' resolved workspace source');
        if (peers.has(name)) assert.equal(createRequire(require.resolve(name)).resolve(runtime), provider, name + ' resolved a different AOT DOM provider');
        assert.deepEqual(keys(await import(name)), keys(require(name)), name + ' ESM/CJS exports differ');
    } catch (error) { errors.push(name + ': ' + error.message); }
}
for (const {name, subpath, target} of ${JSON.stringify(targets)}) {
    if (target.includes('*')) continue;
    try { require.resolve(name + (subpath === '.' ? '' : subpath.slice(1))); }
    catch (error) { errors.push(name + subpath + ': ' + error.message); }
}
for (const {name, subpath, target, condition} of ${JSON.stringify(targets)}) {
    if (subpath === '.' || condition !== 'import' || !/\\.[cm]?js$/.test(target) || target.includes('*')) continue;
    const specifier = name + subpath.slice(1);
    try { assert.deepEqual(keys(await import(specifier)), keys(require(specifier)), specifier + ' ESM/CJS exports differ'); }
    catch (error) { errors.push(specifier + ': ' + error.message); }
}
try {
    const hooks = await import('@crab-dev/rc-hooks');
    const internal = await import('@crab-dev/rc-hooks/internal');
    assert.equal(typeof internal.registerOverlayLayer, 'function');
    assert.ok(!('registerOverlayLayer' in hooks));
    assert.equal(typeof hooks.uniqueId(), 'string');
    const config = await import('@crab-dev/rc-config-provider');
    const configInternal = await import('@crab-dev/rc-config-provider/internal');
    assert.equal(typeof configInternal.useConfigStyleBoundary, 'function');
    assert.ok(!('useConfigStyleBoundary' in config));
    assert.ok(!('createScopedBrandCss' in config));
    assert.ok(!('createScopedBrandCss' in configInternal));
    const cron = await import('@crab-dev/rc-cron-picker');
    const value = cron.parseCron('* * * * *');
    assert.ok(value);
    assert.equal(typeof cron.describeCron(value), 'string');
    const card = (await import('@crab-dev/rc-card')).default;
    const commonCard = require('@crab-dev/rc-card').default;
    for (const part of ['Cover', 'Header', 'Body', 'Footer', 'Meta']) {
        assert.equal(typeof card[part], 'function', 'Card.' + part + ' missing from ESM');
        assert.equal(typeof commonCard[part], 'function', 'Card.' + part + ' missing from CommonJS');
    }
} catch (error) { errors.push('Internal entrypoint: ' + error.message); }
if (errors.length) throw new Error(errors.join('\\n\\n'));
console.log('Independent packaged ESM/CommonJS, internal and asset entrypoints verified.');
`);
    const failures = [];
    try {
        const output = await run(process.execPath, [yarn, "node", "consume.mjs"], { cwd: directory, env: installEnv });
        process.stdout.write(output);
    } catch (error) { failures.push(error.message); }
    const imports = javascript.map(({ name }, index) => `import * as Package${index} from ${JSON.stringify(name)};\nvoid Package${index};`).join("\n");
    await writeFile(join(directory, "consumer.tsx"), `${imports}
import { lazyRoute, useBeforeUnload } from '@crab-dev/rc-router';
export function useRouteDefaults() {
    useBeforeUnload();
    useBeforeUnload(undefined);
    useBeforeUnload(() => true);
    return lazyRoute(async () => ({ default: () => null }));
}
import { uniqueId } from '@crab-dev/rc-hooks';
import { useDevicePixelRatio } from '@crab-dev/rc-hooks/internal';
import type { OverlayLayer } from '@crab-dev/rc-hooks/internal';
import type { Ref } from '@crab-dev/aot-dom';
import { useConfigStyleBoundary } from '@crab-dev/rc-config-provider/internal';
import type { ConfigStyleBoundary } from '@crab-dev/rc-config-provider/internal';
import { describeCron, parseCron } from '@crab-dev/rc-cron-picker';
import { useEdgeRouting } from '@crab-dev/rc-flow-diagram';
import type { RealmProps } from '@crab-dev/rc-realm';
type DefaultRealmProps = RealmProps;
type TypedRealmProps = RealmProps<{ message: string }>;
const id: string = uniqueId();
void id;
const cron = parseCron('* * * * *');
if (cron) { const text: string = describeCron(cron); void text; }
export function useOptionalRoutingContract() { return useEdgeRouting({}, []); }
export function useInternalConfigBoundaryContract(): ConfigStyleBoundary { return useConfigStyleBoundary(); }
export function useInternalRasterContract(target: Ref<Element | null>) {
    const inherited: () => number = useDevicePixelRatio(target);
    const explicit: () => number = useDevicePixelRatio(target, false);
    const defaulted: () => number = useDevicePixelRatio(target, undefined);
    // @ts-expect-error The internal flag accepts booleans, never string values.
    useDevicePixelRatio(target, 'false');
    return { inherited, explicit, defaulted };
}
export type { OverlayLayer, DefaultRealmProps, TypedRealmProps };
`);
    await copyFile(join(repositoryRoot, "components", "rc-card", "src", "__tests__", "card-public.typecheck.tsx"), join(directory, "card-public.typecheck.tsx"));
    await writeFile(join(directory, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ESNext", module: "ESNext", moduleResolution: "Bundler", jsx: "react-jsx", jsxImportSource: AOT_DOM, strict: true, noEmit: true, skipLibCheck: false, types: [], lib: ["ESNext", "DOM", "DOM.Iterable"] }, include: ["consumer.tsx", "card-public.typecheck.tsx"] }, null, 4));
    try {
        // Resolve the compiler and PnP map exclusively from the packed consumer.
        for (const file of ["typecheck.mjs", "typescript-pnp-fs.mjs"]) {
            await copyFile(join(repositoryRoot, "scripts", file), join(directory, file));
        }
        await run(process.execPath, [yarn, "node", "typecheck.mjs"], { cwd: directory, env: installEnv });
    } catch (error) { failures.push(error.message); }
    if (failures.length) throw new Error(failures.join("\n\n"));
    assert.equal(packages.length, Object.keys(dependencies).length);
    console.log(`Independent packed consumer verified for ${packages.length} packages (${directory}).`);
    return { directory, packages: packages.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        await checkConsumer();
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
