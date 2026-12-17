import { cx } from "@crab-dev/css";
import * as assemblyStyles from "./assembly.styles.js";
import * as heroStyles from "./hero.styles.js";
import { advance, choose, duration, initialStep } from "./assemblyTimeline.js";
import Assembly, { Piece, scenes } from "./assembly.js";
import { useEffect, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";

const waves = Array.from({ length: 25 }, (_, i) =>
    `M-40 ${80 + i * 14} C110 ${-60 + i * 21} 128 ${500 - i * 10} 320 ${350 - i * 9} S520 ${120 + i * 18} 660 ${i * 15 - 35}`
).join(" ");
const initialName = "设计协作空间";

export default function HeroPreview() {
    const [step, setStep] = useState(initialStep);
    const index = step.index;
    const phase = step.phase;
    const [playing, setPlaying] = useState(false);
    const [paused, setPaused] = useState(false);
    const [suspended, setSuspended] = useState(false);
    const [reduced, setReduced] = useState(false);
    const controls = useRef<HTMLDivElement>(null);
    const form = index === 3;
    const [ready, setReady] = useState(false);
    const [fields, setFields] = useState<typeof import("./formControls.js")>();
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    // Paint the introduction and playback controls before constructing the pool.
    useEffect(() => {
        if (typeof requestAnimationFrame === "undefined") {
            setReady(true);
            return;
        }
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => setReady(true));
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    // Load during selection. Once mounted the controls retain their draft.
    useLayoutEffect(() => {
        if (!form || fields) return;
        let active = true;
        setFailed(false);
        void import("./formControls.js").then(module => {
            if (active) setFields(module);
        }, () => {
            if (active) setFailed(true);
        });
        return () => { active = false; };
    }, () => [form, attempt]);

    useLayoutEffect(() => {
        const group = controls.current;
        const selected = group?.querySelectorAll<HTMLButtonElement>("button")[index];
        if (!group || !selected) return;
        const align = () => {
            const left = selected.offsetLeft;
            const width = selected.offsetWidth;
            group.style.setProperty("--tab-left", left + "px");
            group.style.setProperty("--tab-width", width + "px");
        };
        // The first resize notification runs after layout and before paint.
        if (typeof ResizeObserver === "undefined") return align();
        const observer = new ResizeObserver(align);
        observer.observe(group);
        observer.observe(selected);
        return () => observer.disconnect();
    }, () => [index]);

    useEffect(() => {
        const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        const sync = () => {
            const reduce = motion?.matches ?? true;
            setReduced(reduce);
            if (reduce) {
                setPaused(false);
                setPlaying(false);
                setStep(current => ({ ...current, phase: "page", target: current.index } as const));
            }
        };
        sync();
        setPlaying(!!motion && !motion.matches);
        motion?.addEventListener?.("change", sync);
        return () => motion?.removeEventListener?.("change", sync);
    }, []);

    // Visibility is independent of the user's play/pause preference.
    useEffect(() => {
        const stage = controls.current?.parentElement;
        if (!stage || typeof IntersectionObserver === "undefined") return;
        let visible = true;
        const update = () => setSuspended(!visible || document.hidden);
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
        });
        observer.observe(stage);
        document.addEventListener("visibilitychange", update);
        update();
        return () => {
            observer.disconnect();
            document.removeEventListener("visibilitychange", update);
        };
    }, []);

    // Hold CSS transitions as well as keyframes, including in-flight transforms.
    const frozen = paused || suspended;
    useLayoutEffect(() => {
        const root = controls.current?.parentElement;
        if (!frozen || !root?.getAnimations) return;
        const running = root.getAnimations({ subtree: true }).filter(animation => animation.playState === "running");
        for (const animation of running) animation.pause();
        return () => {
            for (const animation of running) {
                if (animation.playState === "paused") animation.play();
            }
        };
    });

    const clock = useRef({ step: initialStep, remaining: duration.pool });
    useEffect(() => {
        const current = step;
        const time = clock.current;
        if (time.step !== current) {
            time.step = current;
            time.remaining = duration[current.phase];
        }
        if (!ready || frozen || (current.phase === "page" && !playing)) return;
        const start = performance.now();
        const timer = window.setTimeout(() => {
            setStep(latest => latest === current ? advance(current, scenes.length, reduced) : latest);
        }, time.remaining);
        return () => {
            window.clearTimeout(timer);
            time.remaining = Math.max(0, time.remaining - (performance.now() - start));
        };
    });
    const [name, setName] = useState(initialName);
    const [collaboration, setCollaboration] = useState(true);
    const [demoSwitch, setDemoSwitch] = useState(false);
    const switchTime = useRef(1150);
    useEffect(() => {
        if (!form || phase !== "page" || (!playing && !paused) || reduced || !collaboration) {
            switchTime.current = 1150;
            setDemoSwitch(false);
            return;
        }
        if (frozen || switchTime.current <= 0) return;
        setDemoSwitch(true);
        const start = performance.now();
        const timer = window.setTimeout(() => setDemoSwitch(false), switchTime.current);
        return () => {
            window.clearTimeout(timer);
            switchTime.current = Math.max(0, switchTime.current - (performance.now() - start));
        };
    });
    const [view, setView] = useState<string | number>("概览");
    const [created, setCreated] = useState<{ name: string; collaboration: boolean } | undefined>(undefined);
    function interact() {
        setPaused(false);
        setPlaying(false);
    }
    function reset() {
        setName(initialName);
        setCollaboration(true);
        setView("概览");
        setCreated(undefined);
    }
    return (
        <div className={cx(heroStyles.heroPreview, assemblyStyles.heroPreview, "crab-home-hero-preview")} data-suspended={suspended ? "yes" : "no"} data-cycle={step.cycle} data-phase={phase} style={{ "--scene-duration": duration.page + "ms" }} role="region" aria-label="交互组件预览">
            <svg className={cx(heroStyles.ornaments, assemblyStyles.ornaments, "crab-home-ornaments")} viewBox="0 0 600 480" aria-hidden="true" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
                <path opacity=".105" d={waves} />
                <path opacity=".6" d="M33 38h10m-5-5v10m519-5h10m-5-5v10M33 442h10m-5-5v10m519-5h10m-5-5v10" />
            </svg>
            <div ref={controls} data-phase={phase} data-playing={playing ? "yes" : "no"} className={cx(assemblyStyles.buildControls, "crab-build-controls")} role="group" aria-label="组件组合演示">
                {scenes.map(scene => scene.name).map((label, i) =>
                    <Button key={label} size="xs" appearance="text" aria-pressed={index === i} onClick={() => { interact(); setStep(current => choose(current, i, reduced)); }}>{label}</Button>)}
                <Button size="xs" appearance="text" aria-label={playing ? "暂停动画" : "播放动画"} onClick={() => {
                    setPaused(playing);
                    setPlaying(!playing);
                }}>
                    <svg className={cx(assemblyStyles.clock, "crab-clock")} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d={playing ? "M3 2H6V14H3ZM10 2H13V14H10Z" : "M4 1L15 8L4 15Z"} />
                    </svg>
                </Button>
            </div>
            {ready ? <Assembly index={index} previous={step.previous} animate={!reduced} frozen={frozen} phase={phase}>
                <div inert={!form || phase !== "page"} onFocusIn={interact} onPointerDown={interact}>
                    <Piece pool={[88,29,.54,-6]} dock={[73,60]} width={40} selected={form} order={1}>
                        <Button appearance="text" size="xs" onClick={reset}>重置示例</Button>
                    </Piece>
                    <Piece pool={[50,82,.4,4]} dock={[50,117]} width={85} selected={form} order={2}>
                        {fields ? <fields.LineEdit label="项目名称" aria-label="示例项目名称" value={name} maxLength={40} onValueChange={setName} /> : failed && form ? (
                            <Button onClick={() => setAttempt(value => value + 1)}>重新加载表单</Button>
                        ) : (
                            <div className={assemblyStyles.buildInput} aria-hidden="true"><span>项目名称</span>{name}</div>
                        )}
                    </Piece>
                    <Piece pool={[24,329,.53,4]} dock={[50,180]} width={85} selected={form} order={3}>
                        {fields ? <fields.Switch className={cx(heroStyles.previewOption, assemblyStyles.previewOption, "crab-home-preview-option")} aria-label="允许团队协作" checked={collaboration && !demoSwitch}
                            onCheckedChange={setCollaboration}>
                            <strong>团队协作</strong><span>允许成员一起编辑项目</span>
                        </fields.Switch> : (
                            <div className={cx(heroStyles.previewOption, assemblyStyles.previewOption, assemblyStyles.buildSwitch, "crab-home-preview-option")} aria-hidden="true">
                                <span><strong>团队协作</strong><span>允许成员一起编辑项目</span></span>
                            </div>
                        )}
                    </Piece>
                    <Piece pool={[84,199,.68,-6]} dock={[50,230]} width={42} selected={form} order={4}>
                        <Button appearance="primary" disabled={(form && !fields) || !name.trim()} onClick={() => setCreated({ name: name.trim(), collaboration })}>
                            创建项目
                        </Button>
                    </Piece>
                    <Piece pool={[50,288,.56,-3]} dock={[50,255]} width={85} selected={form} order={5}>
                        <p hidden={!form || phase !== "page"} className={cx(heroStyles.previewStatus, "crab-home-preview-status")} role="status">{created && (created.name !== name.trim() || created.collaboration !== collaboration)
                        ? "当前内容尚未创建，上次结果可在活动中查看。"
                        : created ? `已创建「${created.name}」，${created.collaboration ? "团队协作已开启" : "仅自己可见"}。`
                        : "仅在本页演示，不会保存到服务器。"}</p>
                        <div className={cx(heroStyles.previewNote, "crab-home-preview-note")}>
                            {fields ? <fields.Segmented size="small" aria-label="示例视图" options={["概览", "活动"]} value={view} onValueChange={setView} /> : (
                                <span className={assemblyStyles.buildTabs} aria-hidden="true"><b>概览</b>活动</span>
                            )}
                            <span>{view === "概览" ? name.trim() || "未命名项目" : created ? `已创建 · ${created.name}` : "还没有创建项目"}</span>
                        </div>
                    </Piece>

                </div>
            </Assembly> : <div className={assemblyStyles.buildPlaceholder} aria-hidden="true" />}
        </div>
    );
}
