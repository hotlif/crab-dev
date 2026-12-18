import * as readingStyles from "./styles/reading.js";
import { css } from "@crab-dev/css";
import Preview from "@crab-dev/rc-component-preview";
import token, { type DesignSystem } from "@crab-dev/rc-token-semantic";
import { bind, useContext, useLayoutEffect, useState } from "@crab-dev/aot-dom";
import { useConfig } from "@crab-dev/rc-config-provider";
import { useSiteHref } from "./siteContext.js";
import { DemoIndexContext } from "./documentNavigation.js";
import ComponentDemo, {
    EmptyComponentDemos,
    type ComponentDemoCodeTheme,
} from "./componentDemo.js";

export interface ComponentDemoRecord {
    readonly id: string;
    readonly title: string;
    readonly description: string;
    readonly learning: {
        readonly components: readonly string[];
        readonly props: readonly string[];
        readonly events: readonly string[];
        readonly hasState: boolean;
    };
    readonly sourceCode: string;
    readonly previewPath: string;
    readonly workbenchPath: string;
    readonly density: "compact" | "regular" | "spacious";
    readonly group: string | null;
    readonly designs?: readonly DesignSystem[];
}

interface ComponentDemosProps {
    readonly demos: readonly ComponentDemoRecord[];
}

const collectionStyle = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.space['section-gap']};
    margin-block: ${token.space['group-gap']};
`;

const groupStyle = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.space['group-gap']};
`;

const groupTitleStyle = css`
    margin: 0;
    padding-block-end: ${token.space['component-gap']};
    border-bottom: 1px solid ${token.color.border.subtle};
    color: ${token.color.text.primary};
    font-size: ${token.font.size.subhead};
    font-weight: ${token.font.weight.strong};
`;

function demoSlug(demo: ComponentDemoRecord) {
    return demo.id.replace(/^docs\/demos\//, "").replace(/\.demo\.tsx$/, "");
}

function DemoCard({ demo }: { readonly demo: ComponentDemoRecord }) {
    const href = useSiteHref();
    const [codeTheme, setCodeTheme] = useState<ComponentDemoCodeTheme>("light");
    return (
        <Preview
            id={"demo-" + demoSlug(demo)}
            tabIndex={-1}
            title={demo.title}
            description={demo.description}
            sourceCode={demo.sourceCode}
            path={href(demo.workbenchPath)}
            density={demo.density}
            codeTheme={codeTheme}
            data-component-demo-id={demo.id}
        >
            <ComponentDemo demo={demo} onThemeChange={setCodeTheme} />
        </Preview>
    );
}

interface DemoGroup {
    readonly title: string | null;
    readonly demos: readonly ComponentDemoRecord[];
}

function collectDemoGroups(demos: readonly ComponentDemoRecord[]): readonly DemoGroup[] {
    const groups = new Map<string | null, ComponentDemoRecord[]>();
    for (const demo of demos) {
        const current = groups.get(demo.group);
        if (current) {
            current.push(demo);
        } else {
            groups.set(demo.group, [demo]);
        }
    }
    return [...groups].map(([title, groupedDemos]) => ({ title, demos: groupedDemos }));
}

function DemoList({ demos }: ComponentDemosProps) {
    return <div className={groupStyle}>
        {() => demos.map(demo => <DemoCard key={demo.id} demo={demo} />)}
    </div>;
}

function demoTarget(demos: readonly ComponentDemoRecord[]) {
    return "examples-" + demoSlug(demos[0]);
}

function DemoSection({ title, demos }: DemoGroup) {
    return <section className={groupStyle} data-demo-group={title}>
        <h3 tabIndex={-1} id={demoTarget(demos)} className={groupTitleStyle}>{title}</h3>
        <DemoList demos={demos} />
    </section>;
}

export default function ComponentDemos({ demos }: ComponentDemosProps) {
    const config = useConfig();
    const groups = bind(() => collectDemoGroups(demos.filter(demo =>
        !demo.designs || demo.designs.includes(config.designSystem),
    )), () => [demos, config.designSystem]);

    const chapters = () => groups().filter(group => group.title !== null);
    const publish = useContext(DemoIndexContext);
    useLayoutEffect(() => {
        if (!publish) return;
        publish(groups().flatMap(group => group.demos.map((demo, index) => ({
            id: "demo-" + demoSlug(demo), title: demo.title, group: index === 0 ? group.title : null,
        }))));
        return () => publish([]);
    }, () => [groups(), publish]);
    return (
        <div className={collectionStyle} data-design-examples={config.designSystem}>
            {() => chapters().length > 1 && <nav role="navigation" className={readingStyles.exampleIndex} aria-label="示例分组">
                {chapters().map(group => <a key={group.title!} href={"#" + encodeURIComponent(demoTarget(group.demos))}>{group.title}</a>)}
            </nav>}
            {() => groups().length ? groups().map((group) => (
                group.title === null
                    ? <DemoList key="ungrouped" demos={group.demos} />
                    : <DemoSection key={group.title} title={group.title} demos={group.demos} />
            )) : <EmptyComponentDemos />}
        </div>
    );
}
