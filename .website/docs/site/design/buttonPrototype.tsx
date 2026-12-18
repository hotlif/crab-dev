import { cx } from "@crab-dev/css";
import * as buttonMotionStyles from "./buttonMotion.styles.js";
import * as buttonSpecimenStyles from "./buttonSpecimen.styles.js";
import * as buttonStateMatrixStyles from "./buttonStateMatrix.styles.js";
import * as engineeringStyles from "./engineering.styles.js";
import * as prototypeStyles from "./styles.js";
import * as systemStyles from "./systemStyles.js";
import { useEffect, useRef, useState, type DOMEvent } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";
import LineEdit from "@crab-dev/rc-line-edit";
import Segmented from "@crab-dev/rc-segmented";
import Select from "@crab-dev/rc-select";
import Switch from "@crab-dev/rc-switch";
import SiteIcon from "../siteIcon.js";
import { useSiteHref } from "../siteContext.js";
import { DesignHero } from "./hero.js";
import { buttonDesigns } from "./buttonDesigns.js";
import { MotionButton, MotionFeedback, type SavePhase } from "./buttonMotion.js";
import ButtonStateMatrix from "./buttonStateMatrix.js";
import ButtonComposition from "./buttonComposition.js";
import MotionPreview from "./motionPreview.js";

const speeds = [{ value: "360", label: "快速 · 0.36 秒" }, { value: "3000", label: "慢速 · 3 秒" }];
const initialDraft = "林悦";
const initialSaved = "林月";
const views = [{ value: "项目总览", label: "项目总览" }, { value: "最近工程", label: "最近工程" }];

export default function ButtonPrototype({ scenario = false }: { scenario?: boolean }) {
    const href = useSiteHref();
    const { designSystem } = useConfig();
    const design = buttonDesigns[designSystem];
    const [draft, setDraft] = useState(initialDraft);
    const [saved, setSaved] = useState(initialSaved);
    const [startView, setStartView] = useState("项目总览");
    const [savedView, setSavedView] = useState("项目总览");
    const [phase, setPhase] = useState<SavePhase>("idle");
    const [delay, setDelay] = useState(3000);
    const [failNext, setFailNext] = useState(false);
    const nameInput = useRef<HTMLInputElement>(null);
    const request = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(request.current), []);
    const busy = phase === "busy";
    const mac = false;
    const engineering = true;
    const changed = draft !== saved || (engineering && startView !== savedView);
    const canSave = Boolean(draft.trim()) && changed;
    const messages = { idle: !draft.trim() ? "请填写显示名称" : changed ? "有未保存的修改" : "没有待保存的修改",
        busy: "正在保存…", failed: "保存失败，修改已保留。", success: engineering ? "工作区配置已生效。" : "资料已保存。" };

    function reset() {
        window.clearTimeout(request.current);
        request.current = undefined;
        setDraft(initialDraft);
        setSaved(initialSaved);
        setStartView("项目总览");
        setSavedView("项目总览");
        setPhase("idle");
        setFailNext(false);
        setDelay(3000);
    }

    function submit(event: DOMEvent<HTMLFormElement>) {
        event.preventDefault();
        if (request.current !== undefined || !canSave) return;
        const form = event.currentTarget;
        const focused = form.ownerDocument.activeElement;
        const focusedSave = focused?.matches('button[type="submit"]:focus-visible') && form.contains(focused) ? focused : null;
        const submitted = { fail: failNext, name: draft, view: startView, engineering };
        setPhase("busy");
        setFailNext(false);
        request.current = window.setTimeout(() => {
            request.current = undefined;
            if (submitted.fail) setPhase("failed");
            else {
                if (focusedSave && form.ownerDocument.activeElement === focusedSave) nameInput.current?.focus();
                setSaved(submitted.name);
                if (submitted.engineering) setSavedView(submitted.view);
                setPhase("success");
            }
        }, delay);
    }

    const cancel = <Button key="cancel" type="button" appearance={"outlined"} disabled={busy || (engineering && !changed)}
        onClick={() => { setDraft(saved); if (engineering) setStartView(savedView); setPhase("idle"); }}>{engineering ? "还原修改" : "取消"}</Button>;
    const save = <MotionButton key="save" type="submit" busy={busy} disabled={!canSave}>
        {busy ? design.busy : phase === "failed" ? design.retry : design.save}
    </MotionButton>;

    const sceneTitle = engineering ? "工作区配置" : "保存个人资料";
    const scene = <section key="scenario" id="button-scenario" aria-label="异步保存体验">
        <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}>
            <div>{!engineering && <small>{scenario ? "应用场景" : "Button 应用场景"}</small>}<h2>{scenario && !engineering ? "资料编辑表单" : sceneTitle}</h2></div>
        </div>
        <div className={cx(engineeringStyles.experiment, prototypeStyles.experiment)}>
            <div className={cx(engineeringStyles.stage, prototypeStyles.stage)}>
                <form onSubmit={submit} aria-label={engineering ? "编辑工作区配置" : "编辑个人资料"} data-phase={phase} onKeyDown={event => {
                    if (mac && event.metaKey && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "s") {
                        event.preventDefault();
                        if (!event.repeat) event.currentTarget.requestSubmit();
                    }
                }}>
                    <h3>{engineering && <SiteIcon name="tools" />}{design.formTitle}</h3>
                    <div className={cx(engineeringStyles.formField, systemStyles.formField)}>
                        <LineEdit ref={nameInput} label="显示名称" value={draft} readOnly={busy} onValueChange={value => { setDraft(value); setPhase("idle"); }} />
                        {engineering && <div className={engineeringStyles.startView}><span>启动视图</span>
                            <Segmented aria-label="启动视图" disabled={busy} value={startView} options={views}
                                onValueChange={value => { setStartView(String(value)); setPhase("idle"); }} /></div>}
                    </div>
                    {engineering && <dl className={engineeringStyles.applied}><dt>已生效配置</dt><dd>{saved} · {savedView}</dd></dl>}
                    <div className={cx(engineeringStyles.formFooter, systemStyles.formFooter)}>
                        <div className={cx(buttonMotionStyles.actions, prototypeStyles.actions, "crab-design-actions")}>{mac || engineering ? [cancel, save] : [save, cancel]}</div>
                        <MotionFeedback phase={phase}>{messages[phase]}</MotionFeedback>
                    </div>
                </form>
            </div>
            <div className={cx(engineeringStyles.settings, prototypeStyles.settings)}>
                <h3>{!engineering && <SiteIcon name="tools" />}{engineering ? "模拟请求" : "场景设置"}</h3>
                <Select label="响应速度" value={String(delay)} options={speeds} allowClear={false} onValueChange={(value: string | null) => { if (value) setDelay(Number(value)); }} />
                <div className={prototypeStyles.failure}><span>下次保存失败</span><Switch aria-label="下次保存失败" checked={failNext} onCheckedChange={setFailNext} /></div>
                <Button appearance="text" onClick={reset}>重置场景</Button>
                {!engineering && <div className={prototypeStyles.notes}><strong>观察重点</strong>
                    <p>{design.observation}</p>
                </div>}
            </div>
        </div>
    </section>;
    return <div className={cx(buttonMotionStyles.workspace, buttonSpecimenStyles.workspace, buttonStateMatrixStyles.workspace, engineeringStyles.workspace, prototypeStyles.workspace, systemStyles.workspace, "crab-design-workspace")} data-button-prototype data-prototype-design={designSystem}>
        <DesignHero section={scenario ? "应用场景" : "组件原型"} title={scenario ? (engineering ? "保存工作区配置" : sceneTitle) : "Button 按钮"}
            description={scenario ? design.scenario : design.prototype}>
            {!scenario && <nav aria-label="原型章节" className={cx(buttonMotionStyles.jumpLinks, engineeringStyles.jumpLinks, "crab-design-jump-links")}>
                <a href="#button-scenario">{engineering ? "工作区配置" : "体验保存场景"}</a>
                <a href="#button-motion">按钮动效</a><a href="#button-states">按钮类型与状态</a>
                <a href="#button-composition">按钮组合与布局</a>
            </nav>}
        </DesignHero>
        <div className={cx(engineeringStyles.body, prototypeStyles.body, "crab-design-body")}>
            {scene}
            {!scenario && [<MotionPreview key="motion" />, <ButtonStateMatrix key="states" />, <ButtonComposition key="composition" />]}
            <div>{scenario ? <Button appearance="text" href={href("design/button#button-motion")}>查看 Button 动效与状态 →</Button>
                : <Button appearance="text" href={href("components/rc-button")}>查看 Button 组件文档 →</Button>}</div>
        </div>
    </div>;
}
