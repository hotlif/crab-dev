import LineEdit from "@crab-dev/rc-line-edit";
import { useEffect, useRef, useState } from "@crab-dev/aot-dom";
import ConfigProvider from "@crab-dev/rc-config-provider";
import Button from "@crab-dev/rc-button";
import Select from "@crab-dev/rc-select";
import Switch from "@crab-dev/rc-switch";
import Checkbox from "@crab-dev/rc-checkbox";
import SyncPreview, { projects } from "./sync-preview.js";
import { profileErrors } from "./model.js";
import Mixer from "./mixer.js";
import { initialMix, original, type Applied, type Size, type Density } from "./study.js";
import Icon from "./icons.js";
import { controls, designs, overview, statesFor, type Row, type Design, type Kind, type Sample } from "./study.js";

type Edit = (change: Partial<Sample>) => void;

function Specimen({ row, sample, edit }: { row: Row; sample: Sample; edit: Edit }) {
    const status = row.status;
    const disabled = status === "disabled";
    const long = status === "long";
    if (row.kind === "Button") {
        const action = status === "retry" ? "重新保存" : status === "latin" ? "Save changes" : status === "numeric" ? "下载 PDF · 128 MB"
            : long ? "保存全部项目并通知团队成员" : "保存更改";
        return <div className="specimen-pair">
            <Button appearance="primary" disabled={disabled} loading={status === "loading" || !!sample.loading}
                icon={<Icon name={sample.saved ? "check" : status === "retry" ? "reset" : status === "numeric" ? "download" : "save"} />}
                onClick={() => edit({ saved: false, loading: true })}>{sample.loading ? "保存中" : sample.saved ? "已保存" : action}</Button>
            {status === "live" && <Button appearance="outlined" aria-pressed={sample.star} icon={<Icon name="star" solid={sample.star} />}
                onClick={() => edit({ star: !sample.star })}>{sample.star ? "已收藏" : "收藏"}</Button>}
        </div>;
    }
    if (row.kind === "Input") return <LineEdit aria-label="接收邮箱" prefix={<Icon name="mail" />} value={sample.email}
        disabled={disabled} readOnly={status === "readonly"} allowClear={status !== "readonly"} placeholder="接收邮箱"
        errorText={status === "error" ? profileErrors("User", sample.email).email : undefined}
        onValueChange={email => edit({ email })} />;
    if (row.kind === "Select") return <Select aria-label="项目空间" options={projects} value={sample.project}
        loading={status === "loading"} disabled={disabled} placeholder="选择项目空间"
        errorText={status === "error" && !sample.project ? "请选择项目空间" : undefined}
        onValueChange={project => edit({ project })} />;
    if (row.kind === "Switch") return <Switch className="study-switch" aria-label="自动同步" disabled={disabled}
        checked={sample.sync} onCheckedChange={sync => edit({ sync })}>
        {long ? "在 Wi-Fi 网络下自动同步项目与团队文件" : "自动同步"}
    </Switch>;
    return <Checkbox disabled={disabled} indeterminate={sample.mixed} checked={sample.remind}
        onCheckedChange={remind => edit({ remind, mixed: false })}>
        {long ? "每周五发送工作摘要，并在任务完成后通知所有成员" : "完成后通知我"}</Checkbox>;
}

type Data = Record<string, Sample>;
const sizes = [
    { id: "small", label: "小" }, { id: "medium", label: "中" }, { id: "large", label: "大" },
] as const;
const densities = [
    { id: "compact", label: "紧凑" }, { id: "standard", label: "标准" }, { id: "comfortable", label: "宽松" },
] as const;
type Board = { brandColor?: string; size: Size; density: Density; dark: boolean; rows: Row[]; values: Data; change: (row: Row, patch: Partial<Sample>) => void };

function Edition({ design, brandColor, dark, rows, values, change, size, density }: Board & { design: Design }) {
    return <ConfigProvider className="lab edition" size={size} density={density} data-space={density} data-size={size} data-design={design.id} data-custom={brandColor ? "yes" : "no"}
        colorMode={dark ? "dark" : "light"} brandColor={brandColor ?? design.color} style={{ "--lab-hue": brandColor ?? design.color }}>
        <div className="edition-title">
            <div className="edition-tag"><strong>{design.id}</strong><h2>{design.name}</h2></div>
            <span className="edition-art" aria-hidden="true">{Array.from({ length: 13 }, (_, i) =>
                <i key={i} style={{ "--i": i }} />)}</span>
        </div>
        {rows.map((row, index) => <div style={{ order: index }} className="edition-row" key={row.key} data-status={row.status} data-kind={row.kind}>
            <span className="edition-letter">{design.id}</span><div className="edition-control"><Specimen row={row} sample={values[row.status === "live" ? "live" : row.key] ?? row.value}
                edit={patch => change(row, patch)} /></div>
        </div>)}
    </ConfigProvider>;
}

export default function Inspect({ dark, apply, brandColor }: { dark: boolean; brandColor?: string; apply?: (recipe: Applied) => void }) {
    const [values, setValues] = useState<Data>({});
    const [mode, setMode] = useState<"compare" | "matrix" | "mix">("compare");
    const matrix = mode === "matrix";
    const [recipe, setRecipe] = useState(initialMix);
    const [preview, setPreview] = useState<"pair" | "color" | "mono">("pair");
    const [kind, setKind] = useState<Kind>("Button");
    const [size, setSize] = useState<Size>("medium");
    const [density, setDensity] = useState<Density>("standard");
    const [mono, setMono] = useState(false);
    const [zoom, setZoom] = useState(100);
    const pending = useRef(new Map<string, number>());
    function cancelTimers() {
        for (const timer of pending.current.values()) window.clearTimeout(timer);
        pending.current.clear();
    }
    useEffect(() => cancelTimers, []);
    function reset() {
        cancelTimers();
        setValues({});
        setRecipe(initialMix);
        setSize("medium");
        setDensity("standard");
        setMono(false);
        setPreview("pair");
        setZoom(100);
    }
    const rows = matrix ? statesFor(kind) : overview;
    function change(row: Row, patch: Partial<Sample>) {
        if (row.status === "live") editSample("live", original, patch);
        else editSample(row.key, row.value, patch);
    }
    function editSample(key: string, base: Sample, patch: Partial<Sample>) {
        const edited = "email" in patch || "project" in patch || "sync" in patch || "remind" in patch;
        if (edited || patch.loading) {
            window.clearTimeout(pending.current.get(key));
            pending.current.delete(key);
        }
        if (patch.loading) {
            pending.current.set(key, window.setTimeout(() => {
                pending.current.delete(key);
                editSample(key, base, { loading: false, saved: true });
            }, 510));
        }
        setValues(prev => ({ ...prev, [key]: { ...(prev[key] ?? base), ...(edited ? { saved: false, loading: false } : {}), ...patch } }));
    }
    return <div className="study" data-zoom={zoom} data-mono={mono ? "on" : "off"} data-spacing={density} style={{ "--scale": zoom / 100 }}>
        <div className="study-top"><h1>组件精研</h1>
            <div className="study-modes" role="group" aria-label="比较方式">
                <Button data-lab-tool="true" appearance="text" icon={<Icon name="columns" />} aria-pressed={mode === "compare"} onClick={() => setMode("compare")}>并排对比</Button>
                <Button data-lab-tool="true" appearance="text" icon={<Icon name="grid" />} aria-pressed={matrix} onClick={() => setMode("matrix")}>状态矩阵</Button>
                <Button data-lab-tool="true" appearance="text" icon={<Icon name="mix" />} aria-pressed={mode === "mix"} onClick={() => setMode("mix")}>混合实验</Button>
            </div>
            <Button data-lab-tool="true" appearance="text" aria-label="复位对比" icon={<Icon name="refresh" />} onClick={reset}>复位</Button>
        </div>
        <div className="study-tools">
            <div className="adjust-set"><span>尺寸</span>
                <div className="setting-pills" role="group" aria-label="组件尺寸">{sizes.map(item =>
                    <Button key={item.id} appearance="text" data-lab-tool="true" aria-label={item.label + "号"}
                        aria-pressed={size === item.id} onClick={() => setSize(item.id)}>{item.label}</Button>)}</div>
            </div>
            <div className="adjust-set"><span>密度</span>
                <div className="setting-pills" role="group" aria-label="间距">{densities.map(item =>
                    <Button key={item.id} appearance="text" data-lab-tool="true" aria-label={item.label + "间距"}
                        aria-pressed={density === item.id} onClick={() => setDensity(item.id)}>{item.label}</Button>)}</div>
            </div>
            {mode === "mix" ? <div className="setting-pills preview-modes" role="group" aria-label="预览方式">
                <Button data-lab-tool="true" appearance="text" aria-pressed={preview === "color"} onClick={() => setPreview("color")}>原色</Button>
                <Button data-lab-tool="true" appearance="text" aria-pressed={preview === "mono"} onClick={() => setPreview("mono")}>去色</Button>
                <Button data-lab-tool="true" appearance="text" aria-pressed={preview === "pair"} onClick={() => setPreview("pair")}>双栏对照</Button>
            </div> : <Button data-lab-tool="true" className="mono-tool" appearance="text" icon={<Icon name="mono" />}
                aria-pressed={mono} onClick={() => setMono(!mono)}>去色</Button>}
            <div className="magnify">
                <Button appearance="text" data-lab-tool="true" aria-label="缩小对比" disabled={zoom === 75} onClick={() => setZoom(zoom - 25)}><Icon name="minus" /></Button>
                <Button appearance="text" data-lab-tool="true" aria-label="还原比例" onClick={() => setZoom(100)}>{zoom}%</Button>
                <Button appearance="text" data-lab-tool="true" aria-label="放大对比" disabled={zoom === 200} onClick={() => setZoom(zoom + 25)}><Icon name="plus" /></Button>
            </div>
        </div>
        {matrix && <div className="study-tabs">{controls.map(item =>
            <Button key={item.kind} appearance="text" aria-pressed={kind === item.kind} onClick={() => setKind(item.kind)}>{item.title}</Button>)}</div>}
        {mode === "mix" ? <section role="region" className="mix-board" aria-label="混合实验" data-preview={preview}>
            {preview !== "mono" && <SyncPreview mono={false} recipe={recipe} size={size} density={density} dark={dark}
                sample={values.live ?? original} edit={patch => editSample("live", original, patch)} />}
            {preview !== "color" && <SyncPreview mono recipe={recipe} size={size} density={density} dark={dark}
                sample={values.live ?? original} edit={patch => editSample("live", original, patch)} />}
            <Mixer value={recipe} onChange={setRecipe} apply={() => apply?.({ ...recipe, size, density })} />
        </section> : <section style={{ "--count": rows.length }} aria-label={matrix ? "状态矩阵" : "并排对比"}
            data-mode={mode} role="region" className="specimens">
            <div className="keys">
                <div className="edition-title">{matrix ? kind : "基础组件"}</div>
                {rows.map((row, index) => <div style={{ order: index }} key={row.key} className="edition-row"><h3>{row.title}</h3><span>{row.caption}</span></div>)}
            </div>
            {designs.map(item => <Edition key={item.id} design={item} brandColor={brandColor} size={size} density={density} dark={dark} rows={rows} values={values} change={change} />)}
        </section>}
    </div>;
}
