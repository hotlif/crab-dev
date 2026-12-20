import { execFileSync } from "node:child_process";
import { readFile, appendFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadLibraryManifest } from "./library-manifest.mjs";
import { channels, checkComponentVersions, npmTag, releaseChannel } from "./component-versions.mjs";
import { readReleasePlan } from "./version-packages.mjs";

export function releaseSummary(packages, releases, ceiling) {
    const planned = new Map(releases.filter(r => r.type !== "none").map(r => [r.name, r.newVersion]));
    const rows = [
        releases.length ? "### 组件版本计划" : "### 当前组件版本与发布渠道",
        "仅在对应分支通过验证后尝试发布。此表不代表 npm 已发布。",
        "",
        "| 组件 | 版本 | 稳定性评级 | 发布分支 | npm dist-tag |",
        "| --- | --- | --- | --- | --- |",
    ];
    for (const { name, status, packageJson } of packages) {
        if (status === "deprecated" || (releases.length && !planned.has(name))) continue;
        const version = planned.get(name) ?? packageJson.version;
        const channel = releaseChannel(status, ceiling);
        rows.push(`| \`${name}\` | \`${version}\` | \`${status}\` | \`${channel}\` | \`${npmTag(channel)}\` |`);
    }
    return rows.join("\n") + "\n";
}

export function checkPromotion(source, target, sameRepository) {
    if (source === "changeset-release/canary") throw new Error("The old fixed-version PR is obsolete.");
    const index = channels.indexOf(target);
    if (index > 0 && (!sameRepository || source !== channels[index - 1])) {
        throw new Error(target + " accepts promotion only from " + channels[index - 1] + " in this repository.");
    }
}

export function validateReleaseEvent(event, repository, head, actionSha, quality, eventName) {
    return quality === "success" && eventName === "push" && event.repository?.full_name === repository
        && channels.some(channel => event.ref === "refs/heads/" + channel)
        && !!head && head === event.after && head === actionSha && !event.deleted && !event.forced;
}

export function verifiedChannel(event, env = process.env) {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    if (env.GITHUB_ACTIONS !== "true" || env.CRAB_VERIFIED_SHA !== head ||
        !validateReleaseEvent(event, env.GITHUB_REPOSITORY, head, env.GITHUB_SHA, env.CRAB_QUALITY_RESULT, env.GITHUB_EVENT_NAME)) {
        throw new Error("Release requires the exact push commit that passed quality-gate.");
    }
    const channel = event.ref.slice("refs/heads/".length);
    const refs = execFileSync("git", ["ls-remote", "--exit-code", "origin", event.ref], { encoding: "utf8" });
    if (refs.split(/\s/)[0] !== head) throw new Error("A newer commit is awaiting verification.");
    const previous = channels[channels.indexOf(channel) - 1];
    if (previous) {
        // Promotion must retain the reviewed source commit. Squashing loses that proof.
        const [base, source, extra] = execFileSync("git", ["show", "-s", "--format=%P", head], { encoding: "utf8" }).trim().split(" ");
        if (base !== event.before || !source || extra) throw new Error("Promotion must be a single two-parent merge onto " + channel);
        execFileSync("git", ["merge-base", "--is-ancestor", source, "origin/" + previous]);
        execFileSync("git", ["diff", "--quiet", source, head, "--"]);
    }
    return channel;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, "utf8"));
    const { plan } = await readReleasePlan();
    const pending = plan.changesets.length > 0;
    if (process.argv.includes("--ci")) {
        if (process.env.GITHUB_STEP_SUMMARY) {
            const { packages } = await loadLibraryManifest();
            await appendFile(process.env.GITHUB_STEP_SUMMARY, releaseSummary(packages, plan.releases));
        }
        const pr = event.pull_request;
        if (pr) {
            checkPromotion(pr.head.ref, pr.base.ref, pr.head.repo?.full_name === pr.base.repo.full_name);
            if (channels.indexOf(pr.base.ref) > 0 || pr.head.ref.startsWith("changeset-release/")) {
                if (pending) throw new Error("Merge the current version PR before promoting this branch.");
                await checkComponentVersions({ publishing: true });
            }
        }
    } else {
        const channel = verifiedChannel(event);
        if (releaseChannel(channel) !== channel) {
            await appendFile(process.env.GITHUB_OUTPUT, "mode=paused\n");
            console.log("Publishing is paused on " + channel);
            process.exit(0);
        }
        if (pending && channel !== "experimental") throw new Error("Promotion contains unversioned changes.");
        if (!pending) await checkComponentVersions({ publishing: true });
        await appendFile(process.env.GITHUB_OUTPUT, "mode=" + (pending ? "version" : "publish") + "\n");
    }
}
