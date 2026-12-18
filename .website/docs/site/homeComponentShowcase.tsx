import { PreviewCards } from "./home/previewSkeleton.js";
import { Loading } from "./ui/loading.js";
import { cx } from "@crab-dev/css";
import * as categoriesStyles from "./home/categories.styles.js";
import * as heroStyles from "./home/hero.styles.js";
import * as sectionsStyles from "./home/sections.styles.js";
import * as showcaseStyles from "./home/showcase.styles.js";
import Button from "@crab-dev/rc-button";
import type { ConfigSize, ConfigColorMode } from "@crab-dev/rc-config-provider";
import Segmented, { type SegmentedValue } from "@crab-dev/rc-segmented";
import { usePreviewModule } from "./home/usePreviewModule.js";
import { bind, useEffect, useId, useRef, useState } from "@crab-dev/aot-dom";

import { createTour, initialPreview, type Preview, type TourMode } from "./home/showcaseTour.js";

const brandColors = {
    默认: null,
    海蓝: "#2563eb",
    葡萄紫: "#7c3aed",
    琥珀: "#c16b0c",
} as const;

type BrandName = keyof typeof brandColors;

function toBrandName(value: SegmentedValue): BrandName {
    return typeof value === "string" && value in brandColors ? value as BrandName : "默认";
}

function toTheme(value: SegmentedValue): ConfigColorMode | undefined {
    return value === "dark" || value === "light" ? value : undefined;
}

function toSize(value: SegmentedValue): ConfigSize {
    return value === "small" || value === "large" ? value : "medium";
}

export default function HomeComponentShowcase({ previewStart }: { previewStart?: number | null }) {
    const id = useId();
    const { placeholder, startedAt, loaded: fields, failed, retry } = usePreviewModule(() => import("./home/showcaseFields.js"), 16);
    const [preview, setPreview] = useState<Preview>(initialPreview());
    const patch = (change: Partial<Preview>) => setPreview(current => ({ ...current, ...change }));
    const root = useRef<HTMLElement>(null);
    const tour = useRef<ReturnType<typeof createTour> | null>(null);
    const [mode, setMode] = useState<TourMode>("paused");
    useEffect(() => {
        if (!root.current || typeof IntersectionObserver === "undefined" || !window.matchMedia) return;
        const controller = createTour(root.current, () => preview, patch, setMode);
        tour.current = controller;
        return () => controller.destroy();
    }, []);

    const resetAppearance = () => {
        patch({ theme: undefined, size: "medium", brandName: "默认" });
    };

    return (
        <section id="component-preview" ref={root} className={cx(categoriesStyles.demo, heroStyles.demo, sectionsStyles.demo, "crab-home-demo")} data-tour={mode} aria-labelledby={`${id}-title`}>
            <header className={cx(heroStyles.sectionHeading, sectionsStyles.sectionHeading, categoriesStyles.demoHeading, sectionsStyles.demoHeading, "crab-home-section-heading crab-home-demo-heading")}>
                <h2 id={`${id}-title`}>组件预览</h2>
                <Button type="button" size="s" appearance="text" onClick={resetAppearance}
                    disabled={!preview.theme && preview.size === "medium" && preview.brandName === "默认"}>
                    重置外观
                </Button>
            </header>
            <div className={cx(showcaseStyles.tourControls, "crab-tour-controls")} role="group" aria-label="演示控制">
                <span role="status">{mode === "manual" ? "你正在控制" : mode === "paused" ? "已暂停" : "自动演示中"}</span>
                <Button type="button" size="xs" appearance="primary" onClick={() => tour.current?.control()}>
                    {mode === "manual" ? "释放控制" : "获取控制"}
                </Button>
                <Button type="button" size="xs" appearance="text" disabled={mode === "manual"}
                    aria-label={mode === "playing" ? "暂停演示" : "继续演示"} onClick={() => tour.current?.toggle()}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                        <path d={mode === "playing" ? "M4 2h3v12H4zM9 2h3v12H9z" : "M4 2L14 8L4 14Z"} />
                    </svg>
                </Button>
                <Button type="button" size="xs" appearance="text" disabled={mode === "manual"}
                    aria-label="重新播放" onClick={() => tour.current?.replay()}>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 3v4h4M2.3 7a5.8 5.8 0 1 1 .9 4.4" />
                    </svg>
                </Button>
            </div>
            <div className={showcaseStyles.themeControls} role="group" aria-label="预览外观">
                <div>
                    <span id={`${id}-theme`}>主题</span>
                    <Segmented block
                        aria-labelledby={`${id}-theme`}
                        size="small"
                        options={[{ label: "跟随全站", value: "inherit" }, { label: "亮色", value: "light" }, { label: "暗色", value: "dark" }]}
                        value={preview.theme ?? "inherit"}
                        onValueChange={(value) => patch({ theme: toTheme(value) })}
                    />
                </div>
                <div>
                    <span id={`${id}-size`}>尺寸</span>
                    <Segmented block
                        aria-labelledby={`${id}-size`}
                        size="small"
                        options={[{ label: "小", value: "small" }, { label: "中", value: "medium" }, { label: "大", value: "large" }]}
                        value={preview.size}
                        onValueChange={(value) => patch({ size: toSize(value) })}
                    />
                </div>
                <div>
                    <span id={`${id}-brand`}>品牌色</span>
                    <Segmented block
                        aria-labelledby={`${id}-brand`}
                        size="small"
                        options={(Object.keys(brandColors) as BrandName[]).map(key => ({
                            label: <span className={showcaseStyles.swatchLabel}>
                                <span aria-hidden="true" className={showcaseStyles.swatch} style={{ backgroundColor: brandColors[key] ?? undefined }} />
                                {key}
                            </span>,
                            value: key,
                        }))}
                        value={preview.brandName}
                        onValueChange={(value) => patch({ brandName: toBrandName(value) })}
                    />
                </div>
            </div>
            {bind(() => {
                const module = fields();
                return module ? <module.default id={id} mode={mode} preview={preview} patch={patch} brandColor={brandColors[preview.brandName]} /> : (
                    <div ref={placeholder} className={showcaseStyles.fieldsPlaceholder} aria-busy={!failed()}>
                        {failed() ? <Button onClick={retry}>重新加载预览表单</Button> : <Loading kind="fields" startedAt={previewStart ?? startedAt()} label="正在加载预览表单"><PreviewCards /></Loading>}
                    </div>
                );
            }, () => [fields(), failed()])}
            <div className={showcaseStyles.tourOverlay} aria-hidden="true">
                <div className={cx(showcaseStyles.tourPointer, "crab-tour-pointer")}>
                    <svg viewBox="0 0 28 32" width="28" height="32">
                        <path d="M3 4Q2.6 1.5 5 3L24 16Q26 17.6 23 18.2L15.6 19.7Q14.4 20 13.8 21L10 28Q8.6 30.5 8 27.8Z" fill="currentColor" stroke="white" strokeWidth="1.9" strokeLinejoin="round" />
                    </svg>
                </div>
            </div>
        </section>
    );
}
