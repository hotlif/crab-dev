/**
 * These demos exercise their own navigation, page reload or workbench-relative
 * runtime resources, so the link opens the workbench as a separate page.
 * @param {string} id
 */
export function isStandaloneDemo(id) {
    return id.startsWith("rc-pdf-editor/")
        || id === "rc-realm/docs/demos/network-web-component.demo.tsx"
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
