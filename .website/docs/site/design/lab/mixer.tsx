import Button from "@crab-dev/rc-button";
import Slider from "@crab-dev/rc-slider";
import Icon from "./icons.js";
import { designs, type Recipe } from "./study.js";

const choices = [
    { key: "shape", title: "造型", hints: ["几何", "圆润", "有机"] },
    { key: "material", title: "表面", hints: ["平面", "浮雕", "柔雾"] },
    { key: "color", title: "色彩", hints: ["石墨", "陶土", "松石"] },
    { key: "motion", title: "动效", hints: ["利落", "缓动", "回弹"] },
] as const;
const sliders = [
    { key: "radius", title: "基础圆角", max: 24, step: 1, unit: "px" },
    { key: "depth", title: "阴影强度", max: 100, step: 5, unit: "%" },
    { key: "duration", title: "过渡时长", max: 500, step: 10, unit: "ms" },
] as const;

export default function Mixer({ value, onChange, apply }: {
    value: Recipe; onChange: (next: Recipe) => void; apply: () => void;
}) {
    return <aside className="mix-form" aria-label="混合参数">
        <h2>设计来源</h2>
        {choices.map(item => <div className="adjust-set" key={item.key}>
            <span>{item.title}</span>
            <div className="setting-pills" role="group" aria-label={item.title}>{designs.map((design, i) =>
                <Button appearance="text" data-lab-tool="true" key={design.id} aria-pressed={value[item.key] === design.id}
                    aria-label={item.title + " " + design.id} onClick={() => onChange({ ...value, [item.key]: design.id })}>
                    {design.id} {item.hints[i]}
                </Button>)}</div>
        </div>)}
        <div className="mix-ranges">{sliders.map(item => <div key={item.key}>
            <div className="lab-between"><span>{item.title}</span><output>{value[item.key]} {item.unit}</output></div>
            <Slider min={0} max={item.max} step={item.step} value={value[item.key]} aria-label={item.title}
                onValueChange={next => onChange({ ...value, [item.key]: next })} />
        </div>)}</div>
        <Button className="apply-mix" appearance="primary" iconAfter={<Icon name="arrow" />} onClick={apply}>应用到实验室</Button>
    </aside>;
}
