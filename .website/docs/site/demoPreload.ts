import { createDemoIntent, createDemoLoader, demoMargin } from "./demoDelivery.mjs";

export const loadDemo = createDemoLoader(() => import("./demoRuntime.js"), (url, init) => fetch(url, init));

export function preloadDistance(fast = false) {
    const { connection } = navigator as Navigator & { connection?: Parameters<typeof demoMargin>[0] };
    return demoMargin(connection, fast);
}

// Share registration with the actual mount. Never instantiate a demo on hover.
export const menuIntent = createDemoIntent(async lockHref => {
    const { runtime, remoteName } = await loadDemo(lockHref);
    await runtime.preloadRemote(remoteName + "/demo");
});
