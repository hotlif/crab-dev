import { useState } from "@crab-dev/aot-dom";
import Slider from "@crab-dev/rc-slider";
import Switch from "@crab-dev/rc-switch";
import Button from "@crab-dev/rc-button";
import Radio from "@crab-dev/rc-radio";
import Icon from "./icons.js";
import { locations, scenes } from "./scenery.js";
import { downloadImage, type Notice } from "./common.js";
import { adjustments, type Asset } from "./model.js";

const initial = { exposure: 0, contrast: 0, saturation: 0 };
const ranges = [
    { key: "exposure", label: "亮度" }, { key: "contrast", label: "对比度" }, { key: "saturation", label: "饱和度" },
] as const;
const presets = [
    { name: "原图", values: initial },
    { name: "鲜明", values: { exposure: 2, contrast: 12, saturation: 38 } },
    { name: "柔和", values: { exposure: 8, contrast: -12, saturation: -22 } },
    { name: "黑白", values: { exposure: 2, contrast: 16, saturation: -100 } },
];

function presetName(value: typeof initial) {
    return presets.find(item => ranges.every(({ key }) => value[key] === item.values[key]))?.name;
}

type StudioProps = {
    work: Pick<Asset, "id" | "scene" | "name">;
    choose: (scene: number) => void;
    notify: Notice;
};

export default function Studio({ work, choose, notify }: StudioProps) {
    const [settings, setSettings] = useState<Record<number, typeof initial>>({});
    const scene = work.scene;
    const [grid, setGrid] = useState(false);
    const [zoom, setZoom] = useState(100);
    const [compare, setCompare] = useState(false);
    const [exporting, setExporting] = useState(false);
    const value = settings[work.id] ?? initial;
    const selectedPreset = presetName(value);
    const filter = adjustments(value.exposure, value.contrast, value.saturation);
    function adjust(changes: Partial<typeof initial>) {
        setSettings(prev => ({ ...prev, [work.id]: { ...(prev[work.id] ?? initial), ...changes } }));
    }
    async function save() {
        setExporting(true);
        try {
            await downloadImage(scenes[scene]!, work.name, filter);
            notify("已生成 PNG 图片");
        } catch {
            notify("图片导出失败，请重试");
        } finally {
            setExporting(false);
        }
    }
    return <div className="lab-box studio">
        <div className="art-tools">
            <strong><Icon name="image" />{work.name}.svg</strong>
            <div className="zoom">
                <Button data-lab-tool="true" appearance="text" aria-label="缩小" disabled={zoom <= 50} onClick={() => setZoom(zoom - 25)}><Icon name="minus" /></Button>
                <Button data-lab-tool="true" appearance="text" aria-label="适应画布" onClick={() => setZoom(100)}>{zoom}%</Button>
                <Button data-lab-tool="true" appearance="text" aria-label="放大" disabled={zoom >= 200} onClick={() => setZoom(zoom + 25)}><Icon name="plus" /></Button>
            </div>
            <Button data-lab-tool="true" appearance="text" className="text-action compare" aria-pressed={compare}
                onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setCompare(true); }}
                onLostPointerCapture={() => setCompare(false)} onPointerUp={() => setCompare(false)}
                onKeyDown={event => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); setCompare(true); } }}
                onKeyUp={() => setCompare(false)} onBlur={() => setCompare(false)}><Icon name="eye" />按住对比</Button>
            <Button appearance="primary" icon={<Icon name="download" />} loading={exporting} onClick={save}>导出 PNG</Button>
        </div>
        <div className="art-canvas">
            <div className="canvas-box" style={{ width: zoom + "%" }}>
                <img alt={locations[scene]} src={scenes[scene]} style={{ filter: compare ? "none" : filter }} />
                {grid && !compare && <div className="guides" />}
            </div>
        </div>
        <aside className="sliders">
            <div className="lab-between"><h2>调整画面</h2>
                <Button data-lab-tool="true" appearance="text" className="text-action" onClick={() => { adjust(initial); setZoom(100); setGrid(false); }}>
                    <Icon name="reset" size={15} />复位</Button></div>
            <h3>风格预设</h3>
            <div className="preset-grid">{presets.map(preset => <Radio key={preset.name} name="preset"
                value={preset.name} checked={selectedPreset === preset.name}
                onChange={() => adjust(preset.values)}>{preset.name}</Radio>)}</div>
            {ranges.map(({ key, label }) => <div key={key} className="range">
                <div className="lab-between"><span>{label}</span><output>{value[key]}</output></div>
                <Slider aria-label={label} min={key === "saturation" ? -100 : -50}
                    max={key === "saturation" ? 100 : 50} value={value[key]}
                    onValueChange={next => adjust({ [key]: next })} />
            </div>)}
            <Switch className="switch-line" aria-label="参考线" checked={grid} onCheckedChange={setGrid}>
                <Icon name="grid" />参考线
            </Switch>
        </aside>
        <div className="filmstrip">{scenes.map((src, i) =>
            <Button data-lab-tool="true" appearance="text" key={i} aria-pressed={scene === i} onClick={() => { if (i !== scene) choose(i); setZoom(100); }}>
                <img src={src} alt={locations[i]} /></Button>)}
            <span>1080 × 630 px</span>
        </div>
    </div>;
}
