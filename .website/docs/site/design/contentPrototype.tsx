import { cx } from "@crab-dev/css";
import * as engineeringStyles from "./engineering.styles.js";
import * as prototypeStyles from "./styles.js";
import * as systemStyles from "./systemStyles.js";
import type { Child } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";
import { useSiteHref } from "../siteContext.js";
import { DesignHero } from "./hero.js";
import * as contentPrototypeStyles from "./contentPrototype.styles.js";

interface ContentPrototypeProps {
    route: string;
    title: string;
    description: string;
    scene: string;
    rules: ReadonlyArray<readonly [string, string]>;
    children: Child;
}

export function ContentPrototype({ route, title, description, scene, rules, children }: ContentPrototypeProps) {
    const { designSystem } = useConfig();
    const href = useSiteHref();
    return <div className={cx(engineeringStyles.workspace, prototypeStyles.workspace, systemStyles.workspace, contentPrototypeStyles.contentPrototype, "crab-design-workspace")} data-content-prototype={route} data-prototype-design={designSystem}>
        <DesignHero section="组件原型" title={title} description={description} />
        <div className={cx(engineeringStyles.body, prototypeStyles.body, "crab-design-body")}>
            <section aria-labelledby={`${route}-scene`}>
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id={`${route}-scene`}>{scene}</h2></div>
                <div className={cx(contentPrototypeStyles.contentStage, "crab-content-stage")} data-content-stage>{children}</div>
            </section>
            <section aria-labelledby={`${route}-rules`}>
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id={`${route}-rules`}>交互规则</h2></div>
                <div className={cx(contentPrototypeStyles.contentStage, "crab-content-stage")}>
                    <dl className={contentPrototypeStyles.contentRules}>
                        {rules.map(([title, rule]) => <div key={title}><dt>{title}</dt><dd>{rule}</dd></div>)}
                    </dl>
                    <Button appearance="text" href={href(`components/rc-${route}`)}>查看 {title.split(" ")[0]} 组件文档</Button>
                </div>
            </section>
        </div>
    </div>;
}
