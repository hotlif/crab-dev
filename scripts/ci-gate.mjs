// Keep the contract separate from the workflow matrix so dropping a shard fails closed.
const platformJobs = [
    'Build shared packages', 'Build group-1', 'Build group-2', 'Build group-3',
    'DatePicker browser 1/3', 'DatePicker browser 2/3', 'DatePicker browser 3/3',
    'workspace-a-m-and-library', 'workspace-remaining-and-docs', 'required-1', 'required-2',
];
export const requiredJobs = [
    ...['ubuntu-latest', 'windows-latest'].flatMap(os => platformJobs.map(name => 'checks (' + os + ') / ' + name)),
    'workbench (current)', 'workbench (reference)', 'performance', 'lifecycle',
];

export function checkJobs(jobs) {
    const incomplete = requiredJobs.filter(name => {
        const matches = jobs.filter(job => job.name === name);
        return matches.length !== 1 || matches[0].conclusion !== 'success';
    });
    if (incomplete.length) throw Error('Missing, duplicate or unsuccessful checks: ' + incomplete.join(', '));
}
