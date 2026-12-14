/* global __webpack_init_sharing__, __webpack_share_scopes__ -- webpack MF 宿主注入的
   sharing 运行时自由变量, 类型声明见 types.ts 的 declare global, 运行时 typeof 守卫后访问 */
import * as HostRuntime from '@crab-dev/aot-dom';
import * as JsxRuntime from '@crab-dev/aot-dom/jsx-runtime';
import { version } from '@crab-dev/aot-dom';
import type { ShareScope, SharedConfig, SharedVersionEntry } from './types.js';

const builtinShared: ReadonlyArray<readonly [string, object]> = [
    ['@crab-dev/aot-dom', HostRuntime],
    ['@crab-dev/aot-dom/jsx-runtime', JsxRuntime],
];

const toShareModule = (ns: object): unknown => {
    if ('default' in ns && (ns as { default?: unknown }).default !== undefined) {
        return ns;
    }
    const mod: Record<string, unknown> = { ...ns, default: ns };
    Object.defineProperty(mod, '__esModule', { value: true, enumerable: false });
    return mod;
};

const makeEntry = (factory: () => unknown): SharedVersionEntry => ({
    // 统一返回 Promise：webpack consume 运行时对 get() 的返回值直接 .then
    get: () => Promise.resolve(() => factory()),
    loaded: 1,
    from: '@crab-dev/rc-realm',
});

// 自建 scope 惰性单例：MF 语义要求所有容器 init 收到同一个 scope 对象引用
let ownScope: ShareScope | undefined;

const getOwnScope = (): ShareScope => (ownScope ??= {});

/** 只补缺、不覆盖：宿主 webpack 已注册的条目一律尊重 */
const mergeMissingEntries = (scope: ShareScope, shared?: SharedConfig): void => {
    for (const [name, ns] of builtinShared) {
        const versions = (scope[name] ??= {});
        versions[version] ??= makeEntry(() => toShareModule(ns));
    }
    if (shared === undefined) {
        return;
    }
    for (const [name, config] of Object.entries(shared)) {
        const versions = (scope[name] ??= {});
        versions[config.version] ??= {
            get: async () => {
                const mod = await config.get();
                return () => toShareModule(mod as object);
            },
            loaded: 1,
            from: '@crab-dev/rc-realm',
        };
    }
};

/**
 * 解析 share scope：宿主是 webpack MF 环境（sharing 运行时可用）则复用其 default scope,
 * 否则用自建单例；两种情况都补齐 AOT DOM 和 JSX 运行包与用户扩展的共享依赖。
 */
export async function resolveShareScope(shared?: SharedConfig): Promise<ShareScope> {
    let scope: ShareScope;
    try {
        if (
            typeof __webpack_init_sharing__ === 'function' &&
            typeof __webpack_share_scopes__ === 'object'
        ) {
            await __webpack_init_sharing__('default');
            scope = (__webpack_share_scopes__['default'] ??= {});
        } else {
            scope = getOwnScope();
        }
    } catch {
        // 宿主形似 webpack 但 sharing 运行时异常 → 降级自建
        scope = getOwnScope();
    }
    mergeMissingEntries(scope, shared);
    return scope;
}
