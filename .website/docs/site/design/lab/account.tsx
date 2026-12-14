import { useState } from "@crab-dev/aot-dom";
import LineEdit from "@crab-dev/rc-line-edit";
import Select from "@crab-dev/rc-select";
import Button from "@crab-dev/rc-button";
import Radio from "@crab-dev/rc-radio";
import Switch from "@crab-dev/rc-switch";
import Checkbox from "@crab-dev/rc-checkbox";
import Icon from "./icons.js";
import { profileErrors } from "./model.js";
import { ExperimentTools, options, type Notice } from "./common.js";
import { scenes } from "./scenery.js";

const details = [
    { title: "团队与协作", fields: ["所属部门", "团队名称", "职位名称", "项目代号", "协作时段", "工作语言", "办公区域", "会议室"] },
    { title: "创作偏好", fields: ["个人签名", "作品集名称", "默认署名", "文件命名规则", "工作目录", "归档目录", "常用标签", "分享说明"] },
];
const defaults = {
    fields: {} as Record<string, string>,
    name: "林夕", email: "lin@example.com", city: "杭州", role: "视觉设计师", avatar: 0,
    visibility: "团队成员", updates: true, mentions: true, summary: false,
};

export default function Account({ notify, savedName }: { notify: Notice; savedName: (name: string) => void }) {
    const [saved, setSaved] = useState(defaults);
    const [draft, setDraft] = useState(defaults);
    const [check, setCheck] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [failNext, setFailNext] = useState(false);
    const [failed, setFailed] = useState(false);
    const [busy, setBusy] = useState(false);
    const isCurrent = (snapshot: typeof saved) => JSON.stringify(draft) === JSON.stringify(snapshot);
    const dirty = !isCurrent(saved);
    const errors = profileErrors(draft.name, draft.email);
    function change(update: Partial<typeof defaults>) {
        setDraft(before => ({ ...before, ...update }));
    }
    function save() {
        if (busy || !dirty) return;
        setCheck(true);
        if (errors.email || errors.name) {
            document.getElementById(errors.name ? "profile-name" : "profile-email")?.focus();
            return;
        }
        const next = { ...draft, name: draft.name.trim(), email: draft.email.trim() };
        const simulateFailure = failNext;
        setFailNext(false);
        setFailed(false);
        setDraft(next);
        setBusy(true);
        window.setTimeout(() => {
            if (simulateFailure) {
                setBusy(false);
                setFailed(true);
                notify("保存失败，草稿已保留", undefined, true);
                return;
            }
            setSaved(next);
            savedName(next.name);
            setBusy(false);
            setCheck(false);
            if (isCurrent(next)) notify("账户设置已保存");
        }, simulateFailure ? 1200 : 650);
    }
    return <form className="account-grid" noValidate onSubmit={event => { event.preventDefault(); save(); }}>
        <aside className="lab-box id-card">
            <img className="profile-cover" src={scenes[draft.avatar]} alt="" />
            <div className="account-bio">
                <div className="monogram">{draft.name.trim().slice(0, 1) || "?"}</div>
                <h2>{draft.name || "未命名"}</h2>
                <p>{draft.role} · {draft.city}</p>
                <div className="cover-picker" role="group" aria-label="个人封面">{scenes.map((src, i) =>
                    <Button data-lab-tool="true" appearance="text" type="button" key={src} aria-label={"个人封面 " + (i + 1)} aria-pressed={draft.avatar === i}
                        onClick={() => change({ avatar: i })}><img src={src} alt="" /></Button>)}</div>
                <span className="micro">选择一张个人封面</span>
            </div>
        </aside>
        <section className="lab-box settings">
            <div className="lab-between settings-title"><h2>个人资料</h2>
                <ExperimentTools active={expanded || failNext}>
                    <Switch className="stress-switch" checked={expanded} aria-label="展开 20 个字段"
                        onCheckedChange={setExpanded}>展开 20 个字段</Switch>
                    <Switch className="stress-switch" aria-label="模拟下次保存失败" checked={failNext}
                        disabled={busy} onCheckedChange={setFailNext}>模拟下次保存失败</Switch>
                </ExperimentTools>
            </div>
            <div className="form-fields">
                <div className="lab-form"><label htmlFor="profile-name">显示名称</label>
                    <LineEdit id="profile-name" value={draft.name} onValueChange={name => change({ name })}
                        maxLength={24} errorText={check ? errors.name : undefined} /></div>
                <div className="lab-form"><label htmlFor="profile-email">邮箱地址</label>
                    <LineEdit type="email" id="profile-email" prefix={<Icon name="mail" />} value={draft.email}
                        onValueChange={email => change({ email })} errorText={check ? errors.email : undefined} /></div>
                <div className="lab-form"><span>工作地点</span>
                    <Select aria-label="工作地点" options={options(["杭州", "上海", "北京", "新加坡", "远程"])} value={draft.city}
                        onValueChange={city => { if (city) change({ city }); }} /></div>
                <div className="lab-form"><span>团队角色</span>
                    <Select aria-label="团队角色" options={options(["视觉设计师", "摄影师", "编辑", "项目经理"])} value={draft.role}
                        onValueChange={role => { if (role) change({ role }); }} /></div>
            </div>
            {expanded && details.map(section => <section key={section.title} className="form-group">
                <h2>{section.title}</h2>
                <div className="form-fields">
                    {section.fields.map(label => <div key={label} className="lab-form">
                        <label htmlFor={"field-" + label}>{label}</label>
                        <LineEdit id={"field-" + label} placeholder={"填写" + label} value={draft.fields[label] ?? ""}
                            onValueChange={text => change({ fields: { ...draft.fields, [label]: text } })} />
                    </div>)}
                </div>
            </section>)}
            <h2>隐私与通知</h2>
            <div className="setting-row"><div><strong>资料可见范围</strong><p>控制谁可以查看你的资料</p></div>
                <div className="lab-row choices">{["仅自己", "团队成员", "所有人"].map(value =>
                    <Radio key={value} name="visibility" checked={draft.visibility === value} value={value}
                        onChange={() => change({ visibility: value })}>{value}</Radio>)}</div>
            </div>
            <Switch className="setting-row mail-switch" aria-label="邮件通知" checked={draft.updates}
                onCheckedChange={updates => change({ updates })}>
                <strong>邮件通知</strong><span>发送到当前设置的邮箱地址</span>
            </Switch>
            <div className="lab-row choices">
                <Checkbox checked={draft.mentions} disabled={!draft.updates} onCheckedChange={mentions => change({ mentions })}>有人提到我</Checkbox>
                <Checkbox checked={draft.summary} disabled={!draft.updates} onCheckedChange={summary => change({ summary })}>每周工作摘要</Checkbox>
            </div>

            <div className="save-strip" data-failed={failed && dirty}><span role="status">{busy ? "正在保存…" : failed && dirty ? "保存失败，草稿已保留" : dirty ? "有未保存的修改" : "所有更改已保存"}</span>
                <Button type="button" disabled={!dirty || busy} appearance="outlined"
                    onClick={() => { setDraft(saved); setCheck(false); setFailed(false); }}>取消</Button>
                <Button appearance="primary" type="submit" disabled={!dirty} loading={busy}>{failed && dirty ? "重试保存" : "保存更改"}</Button></div>
        </section>
    </form>;
}
