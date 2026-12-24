import { Box, Label, Line, Window } from "./shapes.js";

export const foundationPreviews = {
    "rc-code-highlight": <Window>
        <Label x={42} y={62} anchor="start" tone="brand">const</Label>
        <Label x={82} y={62} anchor="start">[n] =</Label>
        <Label x={117} y={62} anchor="start" tone="brand">useState(0)</Label>
        <Label x={42} y={86} anchor="start" tone="brand">return (</Label>
        <Label x={56} y={110} anchor="start">{"<span>"}</Label>
        <Label x={108} y={110} anchor="start" tone="brand">{"{n}"}</Label>
        <Label x={136} y={110} anchor="start">{"</span>"}</Label>
        <Label x={42} y={129} anchor="start">)</Label>
    </Window>,
    "rc-config-provider": <><Box x={30} y={28} w={180} h={100} /><Label y={54}>全局配置</Label><Box x={44} y={68} w={68} h={43} tone="brand" /><Label x={78} y={94} tone="on-brand">Light</Label><Box x={126} y={68} w={68} h={43} tone="text" /><Label x={160} y={94} tone="on-brand">Dark</Label></>,
    "rc-token-global": <>{["text", "brand", "muted", "soft"].map((tone, i) => <Box key={tone} x={36 + i * 45} y={31} w={37} h={42} tone={tone} />)}<Label x={38} y={103} anchor="start">Aa</Label><Line x={83} y={100} w={35} tone="brand" /><Line x={136} y={100} w={70} tone="brand" /><Label y={132}>颜色 · 字体 · 间距</Label></>,
    "rc-token-semantic": <><Box x={24} y={51} w={60} h={48} tone="brand" /><Label x={54} y={80} tone="on-brand">原始值</Label><path d="M92 75h28m-5-4 5 4-5 4" className="cc-stroke cc-brand" /><Box x={131} y={28} w={85} h={26} tone="soft" /><Label x={173} y={46} tone="brand">主要操作</Label><Box x={131} y={65} w={85} h={26} /><Label x={173} y={83}>正文文本</Label><Box x={131} y={102} w={85} h={26} /><Label x={173} y={120}>控件边界</Label></>,
    "rc-theme": <><Box x={30} y={28} w={83} h={100} /><Box x={126} y={28} w={83} h={100} tone="text" /><circle cx={70} cy={57} r={11} className="cc-brand" /><path d="M173 45a13 13 0 1 0 9 20 14 14 0 0 1-9-20" className="cc-soft" /><Line x={44} y={90} w={53} /><Line x={140} y={90} w={53} tone="soft" /><Box x={44} y={105} w={53} h={12} tone="brand" r={3} /><Box x={140} y={105} w={53} h={12} tone="soft" r={3} /></>,
    "rc-data-type": <>
        <Box x={30} y={37} w={66} h={34} tone="soft" />
        <Label x={63} y={59} tone="brand">text</Label>
        <Box x={30} y={88} w={66} h={34} tone="soft" />
        <Label x={63} y={110} tone="brand">number</Label>
        <path d="M102 54h25m-5-4 5 4-5 4m-20 47h25m-5-4 5 4-5 4" className="cc-stroke cc-brand" />
        <Box x={134} y={37} w={76} h={34} />
        <Label x={172} y={59}>Abc</Label>
        <Box x={134} y={88} w={76} h={34} />
        <Label x={172} y={110}>123</Label>
    </>,
    "rc-hooks": <><path d="M72 57h87v36H72z" className="cc-stroke cc-brand" /><Box x={29} y={54} w={78} h={44} tone="soft" /><Label x={68} y={81} tone="brand">状态</Label><Box x={133} y={54} w={78} h={44} /><Label x={172} y={81}>视图</Label><path d="m121 53 5 4-5 4m-7 28-5 4 5 4" className="cc-stroke cc-brand" /><Label y={130}>状态 · 浏览器能力</Label></>,
    "rc-prose": <><Box x={55} y={16} w={130} h={123} /><text x={71} y={46} className="cc-heading cc-brand">Aa 标题</text><Line x={71} y={66} w={98} /><Line x={71} y={81} w={98} /><Line x={71} y={96} w={70} /><Box x={71} y={108} w={98} h={17} tone="soft" r={3} /></>,
    "rc-component-preview": <Window><Box x={87} y={54} w={66} h={24} tone="brand" /><Label y={71} tone="on-brand">运行示例</Label><path d="M24 91h192" className="cc-stroke cc-border" /><Label x={40} y={113} anchor="start" tone="brand">〈 / 〉</Label><Line x={91} y={104} w={96} /><Line x={91} y={117} w={66} /></Window>,
    "rc-realm": <><Box x={25} y={40} w={70} h={76} tone="soft" /><Label x={60} y={73} tone="brand">远程</Label><Label x={60} y={93} tone="brand">模块</Label><path d="M102 77h28m-5-4 5 4-5 4" className="cc-stroke cc-brand" /><Box x={140} y={40} w={75} h={76} /><Box x={151} y={52} w={53} h={25} tone="brand" /><Label x={177} y={98}>页面</Label></>,
};
