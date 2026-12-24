import { Box, Check, Chevron, Label, Line } from "./shapes.js";
import FormPreview from "./form.js";

export const inputPreviews = {
    "rc-button": <g className="cc-button-shape"><Box x={60} y={14} w={120} h={40} r={20} tone="brand" /><Label y={39} tone="on-brand">主要操作</Label><Box x={60} y={64} w={120} h={40} r={20} /><Label y={89} tone="brand">次要操作</Label><Label y={134} tone="brand">文字按钮 →</Label></g>,
    "rc-checkbox": <>{[40, 76, 112].map((y, i) => <g key={y}><Box x={55} y={y - 14} w={18} h={18} tone={i === 2 ? "surface" : "brand"} r={2} />{i === 0 && <Check x={59} y={y - 4} />}{i === 1 && <Line x={60} y={y - 4} w={10} tone="on-brand" />}<Label x={88} y={y + 1} anchor="start">{["已选选项", "部分选中", "未选选项"][i]}</Label></g>)}</>,
    "rc-color-picker": <><Box x={50} y={22} w={140} h={108} /><Box x={60} y={32} w={120} h={54} tone="soft" /><path d="M60 86l120-54v54z" className="cc-brand" /><circle cx={146} cy={60} r={6} className="cc-stroke cc-on-brand" />{["brand", "soft", "muted", "border", "text"].map((tone, i) => <Box key={tone} x={60 + i * 25} y={98} w={20} h={20} tone={tone} r={10} />)}</>,
    "rc-cron-picker": <><Box x={36} y={32} w={168} h={88} /><Label x={52} y={55} anchor="start">每天</Label><Box x={50} y={64} w={140} h={30} tone="soft" /><Label y={84} tone="brand">09 : 30</Label><Label y={141}>0 30 9 * * *</Label></>,
    "rc-date-picker": <><Box x={48} y={16} w={144} h={124} /><Label y={39}>2026 年 9 月</Label><path d="M48 50h144" className="cc-stroke cc-border" />{Array.from({ length: 21 }, (_, i) => <g key={i}>{i === 13 && <Box x={66 + i % 7 * 18 - 8} y={56 + Math.floor(i / 7) * 23} w={16} h={20} tone="brand" r={3} />}<text x={66 + i % 7 * 18} y={70 + Math.floor(i / 7) * 23} textAnchor="middle" className={`cc-small cc-${i === 13 ? "on-brand" : "text"}`}>{i + 1}</text></g>)}</>,
    "rc-upload": <>
        <Box x={37} y={20} w={166} h={84} tone="soft" />
        <path d="M120 62V35m-11 11 11-11 11 11m-28 8v12h34V54" className="cc-stroke cc-brand cc-thick" />
        <Label y={90} tone="brand">选择文件</Label>
        <Label x={37} y={130} anchor="start">巡检报告.pdf</Label>
        <circle cx={192} cy={125} r={10} className="cc-brand" /><Check x={186} y={125} />
    </>,
    "rc-form-pro": <>{[0, 1, 2].map(i => <g key={i}><Line x={32} y={22 + 42 * i} w={43} /><Box x={32} y={29 + 42 * i} w={i === 0 ? 164 : 76} h={22} />{i > 0 && <Box x={120} y={29 + 42 * i} w={76} h={22} />}</g>)}<Line x={205} y={34} w={7} tone="brand" /></>,
    "rc-form": <FormPreview />,
    "rc-line-edit": <><Label x={30} y={53} anchor="start">项目名称</Label><Box x={30} y={65} w={180} h={36} /><Label x={43} y={88} anchor="start">Crab Design</Label><path d="M132 75v16" className="cc-stroke cc-brand" /></>,
    "rc-number-edit": <><Label y={47}>数量</Label><Box x={35} y={61} w={170} h={40} /><path d="M76 61v40m88-40v40" className="cc-stroke cc-border" /><Label x={55} y={87}>−</Label><Label y={87}>24</Label><Label x={184} y={87}>＋</Label></>,
    "rc-radio": <>{[48, 98].map((y, i) => <g key={y}><circle cx={65} cy={y} r={10} className={`cc-stroke cc-${i === 0 ? "brand" : "border"}`} />{i === 0 && <circle cx={65} cy={y} r={5} className="cc-brand" />}<Label x={88} y={y + 5} anchor="start">{i === 0 ? "标准模式" : "紧凑模式"}</Label></g>)}</>,
    "rc-segmented": <><Box x={24} y={57} w={192} h={40} r={20} /><path d="M88 57H44a20 20 0 0 0 0 40h44Z" className="cc-soft" /><path d="M88 57v40m64-40v40" className="cc-stroke cc-muted" /><Check x={34} y={77} tone="text" />{["列表", "看板", "日历"].map((label, i) => <Label key={label} x={62 + i * 61} y={82}>{label}</Label>)}</>,
    "rc-select": <><Box x={45} y={17} w={150} h={30} /><Label x={57} y={37} anchor="start">设计团队</Label><Chevron y={32} /><Box x={45} y={53} w={150} h={84} /><Box x={49} y={57} w={142} h={24} tone="soft" />{["设计团队", "产品团队", "研发团队"].map((label, i) => <Label key={label} x={58} y={74 + i * 26} anchor="start" tone={i === 0 ? "brand" : "text"}>{label}</Label>)}<Check x={170} y={68} tone="brand" /></>,
    "rc-slider": <><Box x={32} y={71} w={98} h={16} r={8} tone="brand" /><Box x={146} y={71} w={62} h={16} r={8} tone="soft" /><Box x={136} y={57} w={4} h={44} r={2} tone="brand" /><circle cx={200} cy={79} r={2} className="cc-brand" /><Label x={138} y={48} tone="brand">60%</Label><Label x={32} y={112}>0</Label><Label x={204} y={112}>100</Label></>,
    "rc-switch": <><Box x={54} y={33} w={52} h={32} tone="brand" r={16} /><circle cx={90} cy={49} r={12} className="cc-on-brand" /><Check x={84} y={49} tone="brand" /><Label x={121} y={54} anchor="start">已开启</Label><Box x={54} y={88} w={52} h={32} tone="soft" r={16} /><rect x={54} y={88} width={52} height={32} rx={16} className="cc-stroke cc-muted" /><circle cx={70} cy={104} r={8} className="cc-muted" /><Label x={121} y={109} anchor="start">已关闭</Label></>,
    "rc-text-edit": <><Box x={34} y={30} w={172} h={98} /><Label x={47} y={54} anchor="start">写下你的想法…</Label><Line x={48} y={75} w={138} /><Line x={48} y={93} w={89} /><path d="M190 116l7-7m-2 7 2-2" className="cc-stroke cc-border" /></>,
};
