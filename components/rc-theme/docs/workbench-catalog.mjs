/** Use the same group labels and order as the component page. Keep Wake's
 * original ids, lazy loaders and source links when promoting the initial demo. */
export function workbenchCatalog(demos, { groups = [], heroDemo }, title) {
    const topics = new Map(groups.flatMap(group => group.demos.map(name => [name, group.title])));
    const entries = new Map(demos.map(demo => [demo.id.slice(demo.id.lastIndexOf('/') + 1), demo]));
    const primary = heroDemo ?? [...entries.keys()].find(name => /^(basic|base|basis|simple)\.demo\.tsx$/.test(name));
    const firstGroup = groups.find(group => group.demos.includes(primary));
    const order = new Set([primary, ...(firstGroup?.demos ?? []), ...topics.keys(), ...entries.keys()]);
    return [...order].filter(name => entries.has(name)).map(name => ({
        ...entries.get(name),
        group: '全部示例',
        component: topics.get(name) ?? title,
    }));
}
