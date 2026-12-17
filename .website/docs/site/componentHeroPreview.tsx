import { cx } from "@crab-dev/css";
import * as readingStyles from "./styles/reading.js";
import { bind, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";
import ExampleSource from "./exampleSource.js";
import SiteIcon from "./siteIcon.js";
import Button from "@crab-dev/rc-button";
import { componentPreviews } from "../_generated/component-previews.js";
import ComponentDemo from "./componentDemo.js";
import type { ComponentDemoDescriptor } from "./componentDemo.js";
import { useConfig } from "@crab-dev/rc-config-provider";
import type { DesignSystem } from "@crab-dev/rc-token-semantic";

export type ComponentPreviewRecord = ComponentDemoDescriptor & {
    readonly designs?: Readonly<Partial<Record<DesignSystem, ComponentDemoDescriptor>>>;
};
const previewIndex: Readonly<Partial<Record<string, ComponentPreviewRecord>>> = componentPreviews;

interface HeroProps {
    readonly name: string;
    readonly exampleHref?: string;
}

export default function ComponentHeroPreview({ name, exampleHref }: HeroProps) {
    const config = useConfig();
    return bind(() => {
        const record = Object.hasOwn(previewIndex, name) ? previewIndex[name] : undefined;
        const demo = record?.designs?.[config.designSystem] ?? record;
        return demo ? <Artwork key={demo.previewPath} name={name} demo={demo} exampleHref={exampleHref} /> : null;
    }, () => [name, config.designSystem, exampleHref]);
}

const appearances = [
    ["primary", "实色"], ["tonal", "浅色"], ["outlined", "描边"], ["elevated", "浮起"], ["text", "文字"],
] as const;

function ButtonExample() {
    const [appearance, setAppearance] = useState<typeof appearances[number][0]>("primary");
    const [disabled, setDisabled] = useState(false);
    const source = `import Button from "@crab-dev/rc-button";

export default function Example() {
    return <Button appearance="${appearance}"${disabled ? " disabled" : ""}>保存更改</Button>;
}`;
    return <div className={readingStyles.configurator}>
        <div role="group" aria-label="按钮外观" className={readingStyles.options}>
            {appearances.map(([key, label]) => <Button key={key} appearance={appearance === key ? "tonal" : "text"}
                aria-pressed={appearance === key} size="s" onClick={() => { setAppearance(key); }}>{label}</Button>)}
            <Button size="s" appearance="outlined" aria-pressed={disabled}
                onClick={() => { setDisabled(value => !value); }}>{disabled ? "取消禁用" : "禁用"}</Button>
        </div>
        <div className={readingStyles.optionPreview}>
            <Button appearance={appearance} disabled={disabled}>保存更改</Button>
        </div>
        <ExampleSource code={source} title="按钮用法" expanded />
    </div>;
}

function Artwork({ name, demo, exampleHref }: HeroProps & { demo: ComponentDemoDescriptor }) {
    const [configuring, setConfiguring] = useState(false);
    // DOM ownership and measurements stay outside rendering. The artwork uses
    // the actual demo's viewport width, so wrapping and responsive layouts agree.
    const container = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const root = container.current;
        const article = root?.closest("article");
        if (!root || !article) return;
        let source: HTMLElement | null = null;
        const measure = () => {
            const width = source?.getBoundingClientRect().width ?? 0;
            if (width > 0) root.style.setProperty("--crab-docs-preview-width", `${width}px`);
        };
        let pendingFrame: number | undefined;
        const scheduleMeasure = () => {
            if (pendingFrame !== undefined) return;
            // Schedule layout writes outside ResizeObserver delivery.
            pendingFrame = window.requestAnimationFrame(() => {
                pendingFrame = undefined;
                measure();
            });
        };
        const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleMeasure);
        const connect = () => {
            const card = [...article.querySelectorAll<HTMLElement>("[data-component-demo-id]")]
                .find(element => element.dataset.componentDemoId === demo.id);
            const next = card?.querySelector<HTMLElement>('[data-presentation="interactive"]') ?? null;
            if (next === source) return;
            resize?.disconnect();
            source = next;
            if (source) resize?.observe(source);
            measure();
        };
        const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver(connect);
        mutations?.observe(article, { childList: true, subtree: true });
        connect();
        window.addEventListener("resize", measure);
        return () => {
            mutations?.disconnect();
            resize?.disconnect();
            if (pendingFrame !== undefined) window.cancelAnimationFrame(pendingFrame);
            window.removeEventListener("resize", measure);
            root.style.removeProperty("--crab-docs-preview-width");
        };
    }, () => [demo]);

    return <section ref={container} role="region" aria-label={demo.title + "预览"}
        className={cx(readingStyles.componentArtwork, "crab-docs-component-artwork")} data-live="true" data-component-hero={name}>
        <div className={readingStyles.liveArtworkStage} hidden={configuring}>
            <ComponentDemo key={demo.previewPath} demo={demo} presentation="artwork" />
        </div>
        {configuring && <ButtonExample />}
        {exampleHref && <div className={readingStyles.previewToolbar}>
            {name === "rc-button" && <Button size="s" appearance="text" aria-expanded={configuring}
                icon={<SiteIcon name="tools" />} onClick={() => setConfiguring(value => !value)}>
                {configuring ? "返回示例" : "调整参数"}
            </Button>}
            <Button size="s" appearance="text" href={exampleHref} aria-label="全部示例"
                iconAfter={<span aria-hidden="true">↓</span>}>全部示例</Button>
        </div>}
    </section>;
}
