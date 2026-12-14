import { Box, Check, Label, Line } from "./shapes.js";

// Noninteractive catalog illustrations, not component implementations. These
// silhouettes explain the active design; live behavior is shown on the page.
export default function DesignPreview({ name }: { readonly name: string }) {
    if (name === "rc-slider") return <>
        <Box x={32} y={71} w={98} h={16} r={3} tone="brand" />
        <Box x={146} y={71} w={62} h={16} r={3} tone="soft" />
        {<Box x={136} y={57} w={4} h={44} r={2} tone="brand" />}
        <Label x={138} y={48} tone="brand">60%</Label><Label x={32} y={112}>0</Label><Label x={204} y={112}>100</Label>
    </>;
    if (name === "rc-switch") return <>{[true, false].map((checked, index) => {
        const y = 33 + index * 55;
        const height = 32;
        const width = 52;
        const radius = checked ? 12 : 8;
        return <g key={index}>
            <Box x={54} y={y} w={width} h={height} r={height / 2} tone={checked ? "brand" : "soft"} />
            <circle cx={54 + (checked ? width - height / 2 : height / 2)} cy={y + height / 2} r={radius} className={checked ? "cc-on-brand" : "cc-muted"} />
            {checked && <Check x={84} y={y + height / 2} tone="brand" />}
            <Label x={121} y={y + height / 2 + 5} anchor="start">{checked ? "已开启" : "已关闭"}</Label>
        </g>;
    })}</>;
    if (name === "rc-segmented") return <>
        <Box x={24} y={57} w={192} h={40} r={20} tone={"surface"} />
        <Box x={25} y={58} w={62} h={38} r={19} tone={"soft"} />
        {<Check x={34} y={77} tone="text" />}
        {["列表", "看板", "日历"].map((label, i) => <Label key={label} x={62 + i * 61} y={82}>{label}</Label>)}
    </>;
    if (name === "rc-tabs") return <>
        <Box x={29} y={32} w={182} h={97} />
        {false}
        <Label x={64} y={56} tone={"brand"}>概览</Label><Label x={120} y={56}>成员</Label><Label x={176} y={56}>设置</Label>
        {<><path d="M29 66h182" className="cc-stroke cc-border" /><path d="M45 66h38" className="cc-stroke cc-brand cc-thick" /></>}
        <Line x={48} y={87} w={136} /><Line x={48} y={104} w={98} />
    </>;
    return null;
}
