import { cx } from "@crab-dev/css";
import * as engineeringStyles from "./engineering.styles.js";
import * as prototypeStyles from "./styles.js";
import * as systemStyles from "./systemStyles.js";
import type { Child } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";
import { useSiteHref } from "../siteContext.js";
import { DesignHero } from "./hero.js";
import * as navigationPrototypeStyles from "./navigationPrototype.styles.js";

export function NavigationPrototype({ route, title, description, scene, note, rules, children }: {
    route: string;
    title: string;
    description: string;
    scene: string;
    note: string;
    rules: ReadonlyArray<readonly [string, string]>;
    children: Child;
}) {
    const { designSystem } = useConfig();
    const href = useSiteHref();
    return <div className={cx(engineeringStyles.workspace, prototypeStyles.workspace, systemStyles.workspace, navigationPrototypeStyles.navigationPrototype, "crab-design-workspace")} data-navigation-prototype={route} data-prototype-design={designSystem}>
        <DesignHero section="组件原型" title={title} description={description} />
        <div className={cx(engineeringStyles.body, prototypeStyles.body, "crab-design-body")}>
            <section aria-labelledby={`${route}-scene`}>
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id={`${route}-scene`}>{scene}</h2></div>
                <div className={cx(navigationPrototypeStyles.navigationStage, "crab-navigation-stage")}>{children}</div>
            </section>
            <section aria-labelledby={`${route}-rules`}>
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id={`${route}-rules`}>交互规则</h2></div>
                <div className={cx(navigationPrototypeStyles.navigationStage, "crab-navigation-stage")}>
                    <p>{note}</p>
                    <dl className={navigationPrototypeStyles.navigationRules}>{rules.map(([term, detail]) =>
                        <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl>
                    <Button appearance="text" href={href(`components/rc-${route}`)}>查看 {title.split(" ")[0]} 组件文档</Button>
                </div>
            </section>
        </div>
    </div>;
}
