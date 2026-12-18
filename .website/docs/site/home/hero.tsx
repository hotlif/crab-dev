import { Loading, block } from "../ui/loading.js";
import { cx } from "@crab-dev/css";
import * as introStyles from "./intro.styles.js";
import * as heroStyles from "./hero.styles.js";
import * as sectionsStyles from "./sections.styles.js";
import * as motionStyles from "../styles/motion.js";
import Button from "@crab-dev/rc-button";
import { libraryInventory } from "../../_generated/library.js";
import { bind, useLayoutEffect, useRef } from "@crab-dev/aot-dom";
import { usePreviewModule } from "./usePreviewModule.js";
import { designPresentation } from "../designPresentation.js";

export interface HomeSectionProps {
    readonly href: (slug: string) => string;
}

function AnimationStage() {
    const { placeholder, startedAt, loaded, failed, retry } = usePreviewModule(() => import("./heroPreview.js"), 120, "#hero-preview");
    return (
        <div ref={placeholder} id="hero-preview" className={cx(introStyles.stage, motionStyles.siteEnter, "crab-home-stage crab-site-enter")}>
            {bind(() => {
                const module = loaded();
                if (module) return <module.default className={heroStyles.heroPreview} />;
                return <div className={cx(heroStyles.heroPreview, introStyles.stageLoading, "crab-home-hero-preview crab-home-stage-loading")} aria-busy={!failed()}>
                    {failed() ? <Button onClick={retry}>重新加载组合演示</Button> :
                        <Loading kind="hero" startedAt={startedAt()} label="正在加载组合演示">{block("64%", "38px", "button")}{block("100%", "340px")}</Loading>}
                </div>;
            })}
        </div>
    );
}

export default function HomeHero({ href }: HomeSectionProps) {
    const intro = document.getElementById("crab-first-view");
    const title = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (!intro || !title.current) return;
        const focus = intro.querySelector<HTMLAnchorElement>("nav a:focus");
        intro.querySelector("nav")?.remove();
        intro.querySelector("[role=note]")?.remove();
        title.current.replaceChildren(...intro.childNodes);
        intro.remove();
        if (focus) {
            const links = title.current.parentElement?.querySelectorAll<HTMLAnchorElement>(".crab-home-actions a");
            links?.forEach(link => { if (link.href === focus.href) link.focus({ preventScroll: true }); });
        }
    }, []);
    const presentation = designPresentation;
    return (
        <section className={cx(introStyles.hero, "crab-home-hero")} aria-label="Crab UI 组件文档">
            <div className={introStyles.intro}>
                <div className={cx(introStyles.titleGroup, sectionsStyles.titleGroup, "crab-home-title-group")} ref={title}>
                    {!intro && <>
                        <span className="crab-home-eyebrow">{libraryInventory.count} 个组件与工具包</span>
                        <h1>Crab UI</h1>
                        <p className="crab-home-headline">{presentation.headline}</p>
                        <p className="crab-home-lead">{presentation.introduction}</p>
                    </>}
                </div>
                <div className={cx(introStyles.introActions, motionStyles.siteEnter, "crab-site-enter")}>
                    <div className={cx(introStyles.actions, sectionsStyles.actions, "crab-home-actions")}>
                        <Button size="s" appearance="primary" href={href("guides/getting-started")} iconAfter={<span aria-hidden="true">→</span>}>开始使用</Button>
                        <Button size="s" appearance="outlined" href={href("learn/components")}>组件目录</Button>
                    </div>
                    <nav className={introStyles.quickLinks} aria-label="首页快速入口">
                        <Button appearance="text" size="s" href={href("components/rc-token-semantic")}>设计令牌</Button>
                        <Button appearance="text" size="s" href={href("guides/accessibility")}>无障碍</Button>
                    </nav>
                    <nav className={introStyles.examples} aria-label="可运行示例">
                        <span>试用示例</span>
                        <a href={href("components/rc-table-pro#demo-order-operations")}>订单工作台</a>
                        <a href={href("components/rc-form#demo-validation")}>表单校验</a>
                        <a href={href("components/rc-bar-chart#demo-live-update")}>动态图表</a>
                    </nav>
                </div>
            </div>
            <AnimationStage />
        </section>
    );
}
