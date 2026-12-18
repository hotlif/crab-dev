import { getFederationRuntime, type FederationRemoteLock } from "@crab-dev/wake/federation";
import { createFederatedIsolatedBridge } from "@crab-dev/wake/federation/dom";

type DemoLock = FederationRemoteLock & { idleAssets?: Record<string, number[]> };

export function registerDemo(lockHref: string, publication: DemoLock) {
    const { idleAssets, ...lock } = publication;
    const lockUrl = new URL(lockHref, window.location.href);
    const remoteName = "crab_docs_demos_" + lockUrl.pathname.split("/").at(-2);
    const manifestUrl = new URL(encodeURIComponent(lock.buildId) + "/wake-federation.json", lockUrl);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(manifestUrl.hostname);
    const development = local && manifestUrl.protocol === "http:";
    const runtime = getFederationRuntime();
    runtime.registerRemote({
        name: remoteName,
        manifestUrl: manifestUrl.href,
        ...(development ? { mode: "development" } : { mode: "production", assetPreflight: "verified-get" }),
        lock,
    });
    function warmExamples(slug: string, signal: AbortSignal) {
        const indices = idleAssets?.[slug];
        if (!Array.isArray(indices) || !lock.allowedAssets) return;
        const assets = Object.entries(lock.allowedAssets);
        for (const index of indices.slice(0, 24)) {
            if (!Number.isInteger(index) || !assets[index]) continue;
            const [file, integrity] = assets[index];
            if (!/^\.\/(?:[\w-]+\/)+[\w.-]+\.(?:m?js|css)$/.test(file)) continue;
            // Share verified responses with Wake even when HTTP caching is disabled.
            // Local HTTP uses development mode, where Wake skips preflight.
            if (!development && runtime.preflightFederatedAsset) {
                void runtime.preflightFederatedAsset({
                    name: remoteName, buildId: lock.buildId, expose: "./demo",
                    fileName: file.slice(2), kind: file.endsWith(".css") ? "css" : "javascript",
                }).catch(() => {});
                continue;
            }
            void fetch(new URL(file, manifestUrl), {
                integrity, signal, priority: "low", redirect: "error", mode: "same-origin",
            }).then(response => response.arrayBuffer()).catch(() => {});
        }
    }
    return { runtime, remoteName, createFederatedIsolatedBridge, warmExamples };
}
