import { PreviewCards } from "./home/previewSkeleton.js";
import { Loading, block } from "./ui/loading.js";
import "./homeStyles.js";
import { cx } from "@crab-dev/css";
import * as categoriesStyles from "./home/categories.styles.js";
import * as heroStyles from "./home/hero.styles.js";
import * as sectionsStyles from "./home/sections.styles.js";
import { bind, useEffect, useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { usePreviewModule } from "./home/usePreviewModule.js";
import HomeHero from "./home/hero.js";
import HomeCategories from "./home/categories.js";
import { useSiteHref } from "./siteContext.js";
import { SiteReveal } from "./siteMotion.js";

export { HomeHero, HomeCategories };

function DeferredShowcase() {
    const { placeholder, startedAt, loaded: showcase, failed, retry } = usePreviewModule(() => import("./homeComponentShowcase.js"), 64);

    // Keep the keyboard position stable if Tab reaches the section during import.
    return (
        <div ref={placeholder} tabIndex={showcase() || failed() ? -1 : 0} role="group" aria-label="组件预览区">
            {bind(() => {
                const module = showcase();
                return module ? <module.default previewStart={startedAt()} /> : (
                    <div id="component-preview" className={cx(categoriesStyles.demo, heroStyles.demo, sectionsStyles.demo, "crab-home-demo")} aria-busy={!failed()}>
                        {failed() ? (
                            <Button onClick={retry}>重新加载组件预览</Button>
                        ) : <Loading kind="showcase" startedAt={startedAt()} label="正在加载组件预览">{block("22%", "2rem")}{block("100%", "2.5rem")}<PreviewCards /></Loading>}
                    </div>
                );
            })}
        </div>
    );
}

function LowerHome() {
    const href = useSiteHref();
    return (
        <>
            <SiteReveal><DeferredShowcase /></SiteReveal>

            <footer className={sectionsStyles.footer}>
                <span><strong>Crab UI</strong> 为清晰、可靠的界面而构建。</span>
                <nav aria-label="页脚导航">
                    <Button appearance="text" href={href("guides/accessibility")}>无障碍</Button>
                    <Button appearance="text" href={href("guides/toolchain")}>开发与维护</Button>
                    <Button appearance="text" href="https://github.com/hotlif/crab-dev" target="_blank" rel="noopener noreferrer">GitHub ↗</Button>
                </nav>
            </footer>
        </>
    );
}

export default function LearningHome() {
    const href = useSiteHref();
    // Keep direct links and restored scroll positions synchronous.
    const [ready, setReady] = useState(!!window.location.hash || window.scrollY > 0);
    useEffect(() => {
        if (ready) return;
        if (typeof requestAnimationFrame === "undefined") {
            setReady(true);
            return;
        }
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => setReady(true));
        });
        return () => cancelAnimationFrame(frame);
    }, []);
    return (
        <div className={heroStyles.home} data-learning-home>
            <HomeHero href={href} />

            <SiteReveal><HomeCategories href={href} /></SiteReveal>

            {ready && <LowerHome />}
        </div>
    );
}
