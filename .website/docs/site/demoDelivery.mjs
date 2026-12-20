/**
 * These demos exercise their own navigation, page reload or workbench-relative
 * runtime resources, so the link opens the workbench as a separate page.
 * @param {string} id
 */
export function isStandaloneDemo(id) {
    return id.startsWith("rc-pdf-editor/")
        || id === "rc-realm/docs/demos/network-web-component.demo.tsx"
        || id === "rc-realm/docs/demos/script-entry.demo.tsx"
        || id === "rc-router/docs/demos/basic.demo.tsx"
        || id === "rc-table-pro/docs/demos/state-persistence.demo.tsx";
}

/** Keep a component's examples together, independent of registry order. */
export function demoGroup(id) {
    const initial = id.replace(/^rc-/, "")[0];
    if (initial <= "c") return "ac";
    if (initial <= "i") return "di";
    if (initial <= "r") return "jr";
    return "sz";
}

export function createDemoLoader(importRuntime, request) {
    const pending = new Map();
    async function readLock(url) {
        const response = await request(url, { cache: "no-cache", signal: AbortSignal.timeout(12_000) });
        if (!response.ok) throw new Error("无法读取演示发布信息");
        return response.json();
    }
    return (url) => {
        if (!pending.has(url)) {
            const result = Promise.all([importRuntime(), readLock(url)])
                .then(([module, lock]) => module.registerDemo(url, lock))
                .catch(error => {
                    pending.delete(url);
                    throw error;
                });
            pending.set(url, result);
        }
        return pending.get(url);
    };
}

export function demoMargin(connection, fast) {
    if (connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType)) return 0;
    if (connection?.effectiveType === "3g") return fast ? 450 : 200;
    return fast ? 800 : 300;
}

export function createDemoIntent(warm) {
    const warmed = new Set();
    let timer;
    const cancel = () => clearTimeout(timer);
    return {
        cancel,
        schedule(key) {
            cancel();
            if (warmed.has(key)) return;
            timer = setTimeout(() => {
                warmed.add(key);
                void warm(key).catch(() => warmed.delete(key));
            }, 160);
        },
    };
}

// Scheduling is best effort. A visible card still uses the normal verified loader.
export function scheduleDemoAssets(env, warm) {
    const allowed = () => !env.document.hidden && demoMargin(env.navigator.connection, false) >= 300;
    if (!allowed()) return () => {};
    const run = () => { if (allowed()) warm(); };
    if (env.requestIdleCallback) {
        const handle = env.requestIdleCallback(run, { timeout: 500 });
        return () => env.cancelIdleCallback(handle);
    }
    const handle = env.setTimeout(run, 50);
    return () => env.clearTimeout(handle);
}
