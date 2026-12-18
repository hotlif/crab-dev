import { cx } from "@crab-dev/css";
import * as readingStyles from "../styles/reading.js";
import { useConfig } from "@crab-dev/rc-config-provider";
import { useContext, type Child } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { InlinePrototypeContext } from "../prototypeContext.js";
import { designSystemRegistry } from "@crab-dev/rc-token-semantic";
import { useSiteHref } from "../siteContext.js";
import * as prototypeStyles from "./styles.js";
import "./systemStyles.js";
import * as engineeringStyles from "./engineering.styles.js";

export function DesignHero({ section, title, description, children }: { section?: string; title: string; description: string; children?: Child }) {
    const href = useSiteHref();
    const { designSystem } = useConfig();
    const prototype = useContext(InlinePrototypeContext);
    if (prototype) return <header className={cx(readingStyles.prototypeIntro, "crab-docs-prototype-intro")} onClick={event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
        const section = link && document.getElementById(link.hash.slice(1));
        if (!section || !link) return;
        event.preventDefault();
        window.history.pushState(null, "", link.hash);
        section.scrollIntoView({ block: "start" });
    }}>
        <p>{description}</p>
        <Button appearance="text" size="s" href={href(prototype)}>独立查看原型</Button>
        {children}
    </header>;
    return <header className={cx(engineeringStyles.hero, prototypeStyles.hero, "crab-design-hero")}>
        <div>
            <div className={prototypeStyles.crumb}>{section ? <><a href={href("design")}>设计</a> ／ {section}</> : "Crab UI"} · {designSystemRegistry[designSystem].label}</div>
            <div className={prototypeStyles.title}><h1 tabIndex={-1}>{title}</h1></div>
            <p>{description}</p>
            {children}
        </div>
        
    </header>;
}
