import { getFederationRuntime, type FederationRemoteLock } from "@crab-dev/wake/federation";
import { createFederatedIsolatedBridge } from "@crab-dev/wake/federation/dom";

export function registerDemo(lockHref: string, lock: FederationRemoteLock) {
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
    return { runtime, remoteName, createFederatedIsolatedBridge };
}
