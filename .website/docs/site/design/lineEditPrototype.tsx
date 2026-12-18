import { cx } from "@crab-dev/css";
import * as engineeringStyles from "./engineering.styles.js";
import * as prototypeStyles from "./styles.js";
import * as systemStyles from "./systemStyles.js";
import { useId, useRef, useState, type DOMEvent } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { useConfig } from "@crab-dev/rc-config-provider";
import LineEdit, { type LineEditProps } from "@crab-dev/rc-line-edit";
import { useSiteHref } from "../siteContext.js";
import SiteIcon from "../siteIcon.js";
import { DesignHero } from "./hero.js";
import * as lineEditPrototypeStyles from "./lineEditPrototype.styles.js";

const initial = "北区巡检工作区";
const reserved = "系统默认";
const limit = 32;
const characterSegmenter = new Intl.Segmenter("zh", { granularity: "grapheme" });
const examples = [
    { label: "空值", value: "" },
    { label: "默认名称", value: initial },
    { label: "已占用名称", value: reserved },
    { label: "长名称", value: "华东区域配电巡检与远程设备运行状态联合调试工作区" },
];
const designs = {
    crab: {
        title: "工程工作区配置",
        description: "编辑工作区名称，试试清除、还原和保存时的校验反馈。",
        hint: "用于区分巡检配置，最多 32 个字符。",
        decision: "标签固定在上方。填写说明与错误共用下方一行，字数靠右。",
        save: "保存配置",
        restore: "还原修改",
        size: "medium",
    },
} as const;

function countCharacters(value: string) {
    return Array.from(characterSegmenter.segment(value)).length;
}

function lengthError(value: string) {
    if (countCharacters(value) > limit) return `名称最多可保存 ${limit} 个字符。请缩短后再保存。`;
}

function nameError(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return "请输入工作区名称。";
    if (trimmed === reserved) return "此名称已被占用。请使用能区分工作区的名称，例如北区设备巡检。";
    if (/[/\\]/.test(trimmed)) return "工作区名称不能包含斜杠或反斜杠。";
    return lengthError(value);
}

function CountedNameField({ value, label, supportingText, errorText, onValueChange, ...props }: LineEditProps & {
    value: string; label: string; supportingText: string;
}) {
    const id = useId();
    const inputId = props.id ?? `${id}-input`;
    const count = countCharacters(value);
    const clear = value && !props.disabled && !props.readOnly ? <Button type="button" appearance="text" size="xs"
        aria-label={`清除${label}`} aria-controls={inputId} icon={<SiteIcon name="close" />}
        className="crab-line-edit-clear" onClick={event => {
            event.currentTarget.ownerDocument.getElementById(inputId)?.focus();
            onValueChange?.("", { reason: "clear", event });
        }} /> : undefined;
    return <div className={lineEditPrototypeStyles.lineEditCounted}>
        <LineEdit {...props} id={inputId} label={label} value={value} onValueChange={onValueChange}
            suffix={clear} errorText={errorText} supportingText={supportingText}
            aria-describedby={`${id}-count`} />
        <div className={cx(lineEditPrototypeStyles.lineEditFieldSupport, "crab-line-edit-field-support")}>
            <span id={`${id}-count`} className={cx(lineEditPrototypeStyles.lineEditCount, "crab-line-edit-count")} aria-label={`已输入 ${count} 个字符，最多 ${limit} 个字符`}>{count}/{limit}</span>
        </div>
    </div>;
}

export default function LineEditPrototype() {
    const { designSystem } = useConfig();
    const design = designs[designSystem];
    const href = useSiteHref();
    const input = useRef<HTMLInputElement>(null);
    const composing = useRef(false);
    const [draft, setDraft] = useState(initial);
    const [saved, setSaved] = useState(initial);
    const [error, setError] = useState<string>();
    const [announcement, setAnnouncement] = useState("");
    const [errorSample, setErrorSample] = useState(reserved);
    const [backupName, setBackupName] = useState("夜间巡检");
    const statesTitle = "描边字段状态";

    function edit(value: string) {
        setDraft(value);
        setAnnouncement("");
        if (!composing.current) setError(error ? nameError(value) : lengthError(value));
    }

    function loadDraft(value: string) {
        setDraft(value);
        setAnnouncement("");
        setError(undefined);
    }

    function restore() {
        loadDraft(saved);
        input.current?.focus();
    }

    function submit(event: DOMEvent<HTMLFormElement>) {
        event.preventDefault();
        if (composing.current) return;
        const invalid = nameError(draft);
        setError(invalid);
        if (invalid) {
            setAnnouncement("");
            input.current?.focus();
            return;
        }
        const name = draft.trim();
        setDraft(name);
        setSaved(name);
        setAnnouncement("工作区名称已保存。");
    }

    function handleInputKey(event: DOMEvent<HTMLInputElement, KeyboardEvent>) {
        const imeKey = event.isComposing || event.keyCode === 229;
        if (imeKey || composing.current) {
            // A non-composing Enter with key code 229 can still finalize a candidate.
            if (event.key === "Enter" && !event.isComposing && event.keyCode === 229) event.preventDefault();
            return;
        }
    }

    return <div className={cx(engineeringStyles.workspace, lineEditPrototypeStyles.workspace, prototypeStyles.workspace, systemStyles.workspace, "crab-design-workspace")} data-line-edit-prototype data-prototype-design={designSystem}>
        <DesignHero section="组件原型" title="LineEdit 单行输入框" description={design.description}>
            <nav className={cx(engineeringStyles.jumpLinks, "crab-design-jump-links")} aria-label="原型章节">
                <a href="#line-edit-scenario">编辑工作区名称</a>
                {<a href="#line-edit-placeholder">试用空值提示</a>}
                <a href="#line-edit-states">{statesTitle}</a>
                <a href="#line-edit-rules">交互规则</a>
            </nav>
        </DesignHero>
        <div className={cx(engineeringStyles.body, prototypeStyles.body, "crab-design-body")}>
            <section id="line-edit-scenario" aria-labelledby="line-edit-scenario-title">
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id="line-edit-scenario-title">编辑工作区名称</h2></div>
                <div className={lineEditPrototypeStyles.lineEditBoard}>
                    <form className={lineEditPrototypeStyles.lineEditForm} aria-label="编辑工作区名称" onSubmit={submit} noValidate>
                        <h3>{design.title}</h3>
                        <div className={lineEditPrototypeStyles.lineEditFields}>
                            <CountedNameField ref={input} name="workspaceName" label="工作区名称" required
                                autoComplete="off" appearance="outlined" size={design.size} placeholder="例如北区设备巡检"
                                value={draft} supportingText={design.hint} errorText={error} onValueChange={edit}
                                onCompositionStart={() => { composing.current = true; }}
                                onCompositionEnd={event => { composing.current = false; edit(event.currentTarget.value); }}
                                onKeyDown={handleInputKey} />
                        </div>
                        <div className={lineEditPrototypeStyles.lineEditFooter}>
                            <p role="status">{announcement}</p>
                            <div className={cx(prototypeStyles.actions, "crab-design-actions")}>
                                <Button type="button" appearance="text" onClick={restore}>{design.restore}</Button>
                                <Button type="submit" appearance="primary">{design.save}</Button>
                            </div>
                        </div>
                    </form>
                    <aside className={lineEditPrototypeStyles.lineEditControls} aria-label="试用设置">
                        <h3>载入试用值</h3>
                        <div className={cx(prototypeStyles.actions, "crab-design-actions")}>
                            {examples.map(example => <Button key={example.label} appearance="outlined"
                                onClick={() => { loadDraft(example.value); input.current?.focus(); }}>{example.label}</Button>)}
                        </div>
                        <dl className={cx(lineEditPrototypeStyles.lineEditReadout, "crab-line-edit-readout")}><dt>已保存名称</dt><dd>{saved}</dd></dl>
                    </aside>
                </div>
            </section>
            <section id="line-edit-states" aria-labelledby="line-edit-states-title">
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id="line-edit-states-title">{statesTitle}</h2></div>
                <div className={cx(lineEditPrototypeStyles.lineEditSamples, "crab-line-edit-samples")}>
                    <div id="line-edit-placeholder">
                        <h3>空值与占位提示</h3>
                        <LineEdit label="待编辑名称" size={design.size} placeholder="例如北区巡检"
                            supportingText={"输入后再清空，观察占位示例和标签。"} />
                    </div>
                    <div>
                        <h3>已填写与清除</h3>
                        <CountedNameField label="备用名称" size={design.size} value={backupName} onValueChange={setBackupName}
                            supportingText="清除后焦点回到输入框。" errorText={lengthError(backupName)} />
                    </div>
                    {<div>
                        <h3>鼠标悬停</h3>
                        <LineEdit label="巡检区域" size={design.size} readOnly defaultValue="北区配电"
                            supportingText="移入时描边对比度提高，保持 1px。点击或按 Tab 聚焦时加重为 2px。" />
                    </div>}
                    <div>
                        <h3>校验失败</h3>
                        <LineEdit label="重复名称" value={errorSample} required size={design.size} onValueChange={setErrorSample}
                            supportingText="使用未被占用的名称。" errorText={nameError(errorSample)} />
                    </div>
                    <div>
                        <h3>只读</h3>
                        <LineEdit label="已分配名称" defaultValue={initial} readOnly size={design.size}
                            supportingText="可聚焦、选中文字和复制。" />
                    </div>
                    <div>
                        <h3>禁用</h3>
                        <LineEdit label="归档名称" defaultValue="旧站点巡检" disabled size={design.size}
                            supportingText="归档期间跳过键盘焦点。" />
                    </div>
                    <div>
                        <h3>长路径与后缀</h3>
                        <LineEdit label="工作区路径" defaultValue="/workspaces/north-inspection-and-equipment-monitoring"
                            suffix={<span className={lineEditPrototypeStyles.lineEditAffix}>内部</span>}
                            size={"large"} supportingText="可全选复制完整路径。窄屏可用方向键查看后面的文字。" />
                    </div>
                </div>
            </section>
            <section id="line-edit-rules" aria-labelledby="line-edit-rules-title">
                <div className={cx(engineeringStyles.sectionHead, prototypeStyles.sectionHead)}><h2 id="line-edit-rules-title">交互规则</h2></div>
                <div className={lineEditPrototypeStyles.lineEditRules}>
                    <p>{design.decision}</p>
                    <dl>
                        <dt>标签与说明</dt><dd>上方标签标明用途。下方先显示错误，再显示建议，恢复后重新显示填写说明。</dd>
                        <dt>占位提示</dt><dd>空值时显示输入示例，开始输入后示例消失，标签位置保持不变。</dd>
                        <dt>提交与校验</dt><dd>保存时检查名称。失败时保留草稿并聚焦字段，修正后清除错误。输入法选词期间暂缓校验。</dd>
                        <dt>字符限制</dt><dd>按用户看到的字符计数。超过 32 个字符时保留原文，缩短后可以保存。</dd>
                        <dt>清除与焦点</dt><dd>有内容且可编辑时显示清除按钮，键盘可触发。清除只影响草稿，操作后焦点回到输入框。</dd>
                        {<><dt>鼠标悬停</dt><dd>移入可用字段时，提高四边描边的对比度。移出后恢复默认，聚焦时使用 2px 描边。</dd></>}
                        <dt>尺寸与动效</dt><dd>常规控件高 40px。聚焦加深边框，标签和输入内容保持原位。窄屏说明可换行。</dd>
                        <dt>适用范围</dt><dd>用于名称、短编号等单行文本。多行说明用 TextEdit，数值编辑用 NumberEdit。</dd>
                    </dl>
                </div>
            </section>
            <div><Button appearance="text" href={href("components/rc-line-edit")}>查看 LineEdit 组件文档 →</Button></div>
        </div>
    </div>;
}
