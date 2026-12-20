import { channels, releaseChannel } from "./component-versions.mjs";

function markedJob(jobs, marker) {
    return jobs.find(job => job.name === "release / release" && job.conclusion === "success"
        && job.steps?.some(step => step.name === marker && step.conclusion === "success"));
}

// Retry only the existing verified job. Never dispatch a new build for an
// arbitrary ref or retry a failed release. No new npm version ends the chain.
export function retryCandidates(repository, source, completed, candidates) {
    if (!markedJob(completed, "Published new versions")) return [];
    const ids = [];
    for (const { run, head, jobs } of candidates) {
        if (!channels.includes(run.head_branch) || run.head_branch === source
            || run.event !== "push" || run.conclusion !== "success" || run.head_sha !== head
            || run.path !== ".github/workflows/verify.yml" || run.head_repository?.full_name !== repository) continue;
        const job = markedJob(jobs, "Waiting for channel dependencies");
        if (job) ids.push(job.id);
    }
    return ids;
}

export async function resumeReleases(github, context) {
    const trigger = context.payload.workflow_run;
    const repo = context.repo;
    const actions = github.rest.actions;
    const jobs = async run => (await actions.listJobsForWorkflowRun({ ...repo, run_id: run.id, filter: "latest", per_page: 100 })).data.jobs;
    const completed = await jobs(trigger);
    if (!markedJob(completed, "Published new versions")) return;
    const candidates = [];
    for (const branch of channels) {
        if (branch === trigger.head_branch || releaseChannel(branch) !== branch) continue;
        const { data } = await actions.listWorkflowRuns({ ...repo, workflow_id: trigger.workflow_id, branch, event: "push", per_page: 1 });
        const [run] = data.workflow_runs;
        if (run?.conclusion !== "success") continue;
        const head = (await github.rest.repos.getBranch({ ...repo, branch })).data.commit.sha;
        candidates.push({ run, head, jobs: await jobs(run) });
    }
    for (const jobId of retryCandidates(repo.owner + "/" + repo.repo, trigger.head_branch, completed, candidates)) {
        await github.request("POST /repos/{owner}/{repo}/actions/jobs/{job_id}/rerun", { ...repo, job_id: jobId });
    }
}
