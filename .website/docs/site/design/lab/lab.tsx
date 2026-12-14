import LineEdit from "@crab-dev/rc-line-edit";
import { useEffect, useRef, useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import ConfigProvider from "@crab-dev/rc-config-provider";
import Dialog from "@crab-dev/rc-dialog";
import Select from "@crab-dev/rc-select";
import CrabMark from "../../crabMark.js";
import Icon from "./icons.js";
import Inspect from "./inspect.js";
import { colorDesign, designs, mixStyle, type Applied, type Design } from "./study.js";
import Gallery from "./gallery.js";
import Account from "./account.js";
import Assets, { initialAssets } from "./assets.js";
import Studio from "./studio.js";
import { options, type Notice } from "./common.js";
import { locations } from "./scenery.js";

const views = [
    { id: "gallery", label: "组件总览", icon: "grid", title: "组件实验室" },
    { id: "inspect", label: "组件精研", icon: "layers", title: "组件精研" },
    { id: "account", label: "账户设置", icon: "account", title: "账户设置" },
    { id: "data", label: "数据管理", icon: "data", title: "素材管理" },
    { id: "studio", label: "专业工作台", icon: "panel", title: "影像工作台" },
] as const;
const accents = [
    { name: "松石绿", value: "#087e72" }, { name: "湖蓝", value: "#326bd7" },
    { name: "鸢尾紫", value: "#7854c7" }, { name: "柿橙", value: "#ba531e" },
];
const spacing = [
    { id: "compact", label: "紧凑", size: "small" },
    { id: "standard", label: "标准", size: "medium" },
    { id: "comfortable", label: "宽松", size: "large" },
] as const;
function currentView() {
    return views.find(view => view.id === location.hash.slice(1)) ?? views[0];
}

export default function Lab({ initialDesign, onDesignChange }: {
    initialDesign?: string | null; onDesignChange?: (design: string) => void;
}) {
    const [preference, setDesign] = useState(designs.find(item => item.id === initialDesign) ?? designs[2]);
    const [applied, setApplied] = useState<(Applied & { tone: typeof accents[number] | null }) | null>(null);
    function chooseDesign(next: Design) {
        setApplied(null);
        setDesign(next);
        onDesignChange?.(next.id);
    }
    useEffect(() => {
        const compare = (event: KeyboardEvent) => {
            if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
            const next = designs.find(item => event.code === "Digit" + item.key);
            if (next) {
                event.preventDefault();
                chooseDesign(next);
            }
        };
        window.addEventListener("keydown", compare);
        return () => window.removeEventListener("keydown", compare);
    }, []);
    const [view, setView] = useState(currentView());
    const [visited, setVisited] = useState(currentView().id === "inspect");
    const [dark, setDark] = useState(window.matchMedia("(prefers-color-scheme: dark)").matches);
    const [customTone, setCustomTone] = useState<typeof accents[number] | null>(null);
    const [spacingPreference, setSpacing] = useState<typeof spacing[number]>(spacing[1]);
    const activeMix = view.id === "inspect" ? null : applied;
    const design = activeMix ? colorDesign(activeMix) : preference;
    const tone = activeMix ? activeMix.tone : customTone;
    const density = activeMix ? spacing.find(item => item.id === activeMix.density)! : spacingPreference;
    const brand = tone?.value ?? design.color;
    function setTone(next: typeof accents[number] | null) {
        if (activeMix) setApplied({ ...activeMix, tone: next });
        else setCustomTone(next);
    }
    function setDensity(next: typeof spacing[number]) {
        if (activeMix) setApplied({ ...activeMix, density: next.id });
        else setSpacing(next);
    }
    function applyMix(value: Applied) {
        setApplied({ ...value, tone: null });
        location.hash = "gallery";
    }
    const [notice, setNotice] = useState<{ text: string; undo?: () => void; failure?: boolean } | null>(null);
    const timeout = useRef<number | undefined>(undefined);
    const notify: Notice = (text, undo, failure) => {
        window.clearTimeout(timeout.current);
        setNotice({ text, undo, failure });
        timeout.current = window.setTimeout(() => setNotice(null), undo ? 7000 : 2600);
    };
    const [work, setWork] = useState(initialAssets[0]!);
    const [assets, setAssets] = useState(initialAssets);
    const [create, setCreate] = useState(false);
    const [reset, setReset] = useState(false);
    const [name, setName] = useState("");
    const [owner, setOwner] = useState("林夕");
    const [cover, setCover] = useState(locations[0]!);
    const [invalid, setInvalid] = useState("");
    const [revision, setRevision] = useState(0);
    function start(index = 0) {
        setName("");
        setInvalid("");
        setCover(locations[index]!);
        setCreate(true);
    }
    function addAsset() {
        const clean = name.trim();
        if (!clean || assets.some(asset => asset.name === clean)) {
            setInvalid(clean ? "已有同名素材，请换一个名称" : "请填写素材名称");
            return false;
        }
        const item = { id: Date.now(), name: clean, owner, scene: locations.indexOf(cover), state: "草稿", date: "刚刚" };
        setAssets(prev => [item, ...prev]);
        setRevision(prev => prev + 1);
        notify("已新建「" + clean + "」");
        location.hash = "data";
        return true;
    }
    function edit(item: typeof work) {
        setWork(item);
        location.hash = "studio";
    }
    useEffect(() => {
        const change = () => {
            const page = currentView();
            setView(page);
            if (page.id === "inspect") setVisited(true);
            window.scrollTo({ top: 0 });
            document.querySelector<HTMLElement>('nav [aria-current="page"]')?.scrollIntoView({ inline: "nearest", block: "nearest" });
        };
        window.addEventListener("hashchange", change);
        return () => { window.removeEventListener("hashchange", change); window.clearTimeout(timeout.current); };
    }, []);
    return <ConfigProvider className="lab" data-view={view.id} data-design={design.id} data-custom={tone ? "yes" : "no"} data-space={density.id}
        data-form={activeMix?.shape} data-easing={activeMix?.motion} data-surface={activeMix?.material}
        colorMode={dark ? "dark" : "light"} size={activeMix?.size ?? density.size} density={density.id}
        brandColor={brand} style={{ "--lab-hue": brand, ...mixStyle(activeMix) }}>
        <header className="mast">
            <div className="lab-wrap mast-inner">
                <a className="signature" href="#gallery"><CrabMark /><strong>Crab UI</strong><i />Design Lab</a>
                <nav aria-label="实验室页面">{views.map(page => <a key={page.id} href={"#" + page.id}
                    aria-current={view.id === page.id ? "page" : undefined}><Icon name={page.icon} />{page.label}</a>)}</nav>
                <div className="utilities">
                    <Button data-lab-tool="true" appearance="text" className="lab-icon" aria-label="重置实验室" title="重置实验室" onClick={() => setReset(true)}><Icon name="reset" size={18} /></Button>
                    <Button data-lab-tool="true" appearance="text" className="lab-icon" aria-label={dark ? "切换到浅色" : "切换到深色"} title={dark ? "切换到浅色" : "切换到深色"}
                        onClick={() => setDark(!dark)}><Icon name={dark ? "sun" : "moon"} size={18} /></Button>
                </div>
            </div>
        </header>
        <main className="lab-wrap">
            <div className="lab-heading" hidden={view.id === "inspect"}>
                <h1>{view.title}</h1>
                <div className="directions" role="group" aria-label="设计方向">
                    {designs.map(item => <Button data-lab-tool="true" className="direction" data-mode={item.id} appearance="text" key={item.id}
                        aria-label={item.id + " " + item.name} aria-pressed={!activeMix && item.id === design.id}
                        aria-keyshortcuts={"Alt+" + item.key} title={item.name + "  ·  Alt + " + item.key}
                        onClick={() => chooseDesign(item)}>
                        <span className="mark" aria-hidden="true"><i /><i /><i /></span><span className="letter">{item.id}</span><span className="direction-name">{item.name}</span>
                    </Button>)}
                </div>
                <div className="lab-controls">
                    <div className="colors" role="group" aria-label="品牌色">
                        <Button data-lab-tool="true" appearance="text" aria-pressed={!tone} title="跟随设计方向" aria-label="跟随设计方向"
                            className="auto-color" onClick={() => setTone(null)}><Icon name="layers" size={17} /></Button>
                        {accents.map(accent =>
                        <Button data-lab-tool="true" appearance="text" key={accent.name} aria-pressed={tone?.value === accent.value} title={accent.name} aria-label={accent.name}
                            onClick={() => setTone(accent)} style={{ "--swatch": accent.value }}><Icon name="check" size={15} /></Button>)}</div>
                    <i />
                    <div className="lab-segment" role="group" aria-label="界面密度">
                        {spacing.map(option => <Button data-lab-tool="true" appearance="text" key={option.id} aria-pressed={density.id === option.id}
                            onClick={() => setDensity(option)}>{option.label}</Button>)}
                    </div>
                </div>
            </div>
            {visited && <div hidden={view.id !== "inspect"}><Inspect dark={dark} brandColor={customTone?.value} apply={applyMix} /></div>}
            {activeMix && <div className="active-recipe">
                <span><Icon name="mix" />混合预览 · 造型 {activeMix.shape} · 表面 {activeMix.material} · 色彩 {tone?.name ?? activeMix.color} · 动效 {activeMix.motion}</span>
                <a href="#inspect">调整参数</a>
                <Button appearance="outlined" onClick={() => setApplied(null)}>退出混合预览</Button>
            </div>}
            <div hidden={view.id !== "gallery"}><Gallery create={start} edit={index => edit(initialAssets[index]!)} notify={notify} /></div>
            <div hidden={view.id !== "account"}><Account notify={(text, undo, failure) => {
                if (view.id !== "account") notify(text, undo, failure);
            }} savedName={setOwner} /></div>
            <div hidden={view.id !== "data"}><Assets revision={revision} list={assets} update={setAssets} create={() => start()} edit={edit} notify={notify} /></div>
            <div hidden={view.id !== "studio"}><Studio work={work} choose={index => setWork(initialAssets[index]!)} notify={notify} /></div>
            <footer className="lab-end"><span>Crab UI Design Lab</span><span>本地演示 · 刷新后恢复初始数据</span></footer>
        </main>
        <div role="status" aria-live="polite" className="lab-feedback">
            {notice && <div className="toast"><Icon name={notice.failure ? "close" : "check"} /><span>{notice.text}</span>
                {notice.undo && <Button data-lab-tool="true" appearance="text" onClick={() => { notice?.undo?.(); setNotice(null); }}>撤销</Button>}
                <Button data-lab-tool="true" appearance="text" className="lab-icon" aria-label="关闭消息" onClick={() => setNotice(null)}><Icon name="close" /></Button></div>}
        </div>
        <Dialog title="新建素材" open={create} onOpenChange={setCreate} onConfirm={addAsset} i18n={{ confirmText: "创建", cancelText: "取消" }}>
            <div className="lab-form">
                <label htmlFor="asset-name">素材名称</label>
                <LineEdit id="asset-name" placeholder="例如，林间晨光" autoFocus value={name}
                    onValueChange={value => { setName(value); setInvalid(""); }} errorText={invalid || undefined} maxLength={40} />
                <span>选择封面</span>
                <Select aria-label="选择封面" options={options(locations)} value={cover} onValueChange={value => { if (value) setCover(value); }} />
            </div>
        </Dialog>
        <Dialog title="重置实验室？" open={reset} onOpenChange={setReset} i18n={{ confirmText: "重置", cancelText: "取消" }}
            onConfirm={() => { location.reload(); }}>
            当前页面的偏好、素材和未保存的修改都会恢复到初始状态。
        </Dialog>
    </ConfigProvider>;
}
