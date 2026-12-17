import { cx } from "@crab-dev/css";
import * as pageLoadingStyles from "../styles/page-loading.js";
import * as responsiveStyles from "../styles/responsive.js";
import { bind, useEffect, useId, useState } from "@crab-dev/aot-dom";
import type { PageLoadingProps } from "@crab-dev/wake/docs";
import Skeleton from "@crab-dev/rc-skeleton";

function DocumentPlaceholder({ route, site }: PageLoadingProps) {
    const [stage, setStage] = useState<"waiting" | "loading" | "slow">("waiting");
    const titleId = useId();
    const title = route.page?.title ?? site.title;
    const component = route.page?.slug.startsWith("/components/") ?? false;
    const outlined = (route.page?.headings.length ?? 0) > 0;
    const message = stage === "slow"
        ? `“${title}”仍在加载，准备好后会自动显示。你可以继续使用导航或搜索。`
        : `正在准备“${title}”的内容…`;
    useEffect(() => {
        // A new document starts at the top; Wake restores its final heading or
        // fragment focus when the real page is ready. Keep focus on navigation.
        window.scrollTo({ top: 0, behavior: "instant" });
        const reveal = window.setTimeout(() => setStage("loading"), 180);
        const slow = window.setTimeout(() => setStage("slow"), 6000);
        return () => {
            window.clearTimeout(reveal);
            window.clearTimeout(slow);
        };
    }, []);
    return <>
        <article className={cx(pageLoadingStyles.pagePlaceholder, "crab-docs-page-placeholder")} aria-labelledby={titleId} aria-busy="true"
            data-stage={stage} data-component={component}>
            <div className={cx(pageLoadingStyles.pageLoadProgress, "crab-docs-page-load-progress")} aria-hidden="true"><span /></div>
            <div className={cx(pageLoadingStyles.pageHero, "crab-docs-page-hero")}>
                <header className={cx(responsiveStyles.pageHeading, "crab-docs-page-heading")}>
                    <h1 id={titleId}>{title}</h1>
                    {route.page?.description && <p>{route.page.description}</p>}
                </header>
                {component && <div className={cx(pageLoadingStyles.pageLoadArtwork, "crab-docs-page-load-artwork")} aria-hidden="true">
                    <Skeleton variant="rect" width="100%" height="100%" active={false} role="presentation" aria-live="off" />
                </div>}
            </div>
            <div className={cx(pageLoadingStyles.pageLoadBody, "crab-docs-page-load-body")} data-outline={outlined} aria-hidden="true">
                <div className={pageLoadingStyles.pageLoadCopy}>
                    <Skeleton variant="rect" width="38%" height="1.5rem" active={false} role="presentation" aria-live="off" />
                    <Skeleton rows={3} active={false} role="presentation" aria-live="off" />
                    <div className={pageLoadingStyles.pageLoadExample}>
                        <Skeleton className="crab-docs-page-load-code-label" variant="rect" width="4rem" height=".75rem" active={false} role="presentation" aria-live="off" />
                        <Skeleton rows={4} width="88%" active={false} role="presentation" aria-live="off" />
                    </div>
                    <Skeleton variant="rect" width="28%" height="1.5rem" active={false} role="presentation" aria-live="off" />
                    <Skeleton rows={3} active={false} role="presentation" aria-live="off" />
                </div>
                {outlined && <div className={cx(pageLoadingStyles.pageLoadOutline, "crab-docs-page-load-outline")}>
                    <Skeleton variant="rect" width="45%" height=".75rem" active={false} role="presentation" aria-live="off" />
                    <Skeleton rows={4} active={false} role="presentation" aria-live="off" />
                </div>}
                <p className={pageLoadingStyles.pageLoadMessage}>{message}</p>
            </div>
        </article>
        {/* Keep the announcement outside the busy article and decorative skeletons. */}
        <p className={cx(pageLoadingStyles.pageLoadStatus, "crab-docs-page-load-status")} role="status" aria-live="polite" aria-atomic="true">
            {stage === "waiting" ? "" : message}
        </p>
    </>;
}

export default function PageLoading(props: PageLoadingProps) {
    // Changing destination must retire both timers before the next preview starts.
    return bind(() => {
        // The production homepage already has readable content until HomeHero takes over.
        if (props.route.page?.href === props.site.homeHref && document.getElementById("crab-first-view")) return null;
        return <DocumentPlaceholder {...props} />;
    }, () => [props.route.page?.slug ?? props.route.path]);
}
