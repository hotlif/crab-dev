import token from "@crab-dev/rc-token-semantic";
import { canvasViewportStyle } from "../demo-layout.js";
export const meta = {
    title: "hover 回调",
    description: "通过 onMouseEnter / onMouseLeave 响应图元悬停事件，驱动颜色高亮与状态提示。三种图元均支持该回调。",
};

import { css, cx } from "@crab-dev/css";
import { useState } from "@crab-dev/aot-dom";
import { Canvas, Rect, Circle, Line, Text } from "../../src/index.js";

// Wake 0.1.38: preserve both static style bindings across the imported cx composition.
const wrapStyle = css`
    display: block;
    width: fit-content;
    margin: 0 auto;
    border: 1px solid ${token.color.border.default};
    border-radius: ${token.shape.card};
    background: ${token.color.workspace.content};
`;

export default function HoverDemo() {
    const [hovered, setHovered] = useState<string | null>(null);

    return (
        <div className={cx.call(undefined, wrapStyle, canvasViewportStyle)} role="region" aria-label={`${meta.title}画布，可横向滚动`} tabIndex={0}>
            <Canvas width={420} height={240}>
                <Text
                    x={20} y={14}
                    fontSize={12}
                    fill={hovered ? "oklch(0.4 0.15 250)" : "oklch(0.65 0 0)"}
                >
                    {hovered ? `当前悬停：${hovered}` : "将鼠标移到图形上"}
                </Text>

                <Rect
                    x={40} y={56}
                    width={120} height={72}
                    radius={8}
                    fill={hovered === 'Rect' ? "oklch(0.55 0.22 28)" : "oklch(0.72 0.15 28)"}
                    cursor="pointer"
                    onMouseEnter={() => setHovered('Rect')}
                    onMouseLeave={() => setHovered(null)}
                />

                <Circle
                    cx={280} cy={96}
                    r={54}
                    fill={hovered === 'Circle' ? "oklch(0.5 0.22 255)" : "oklch(0.66 0.18 255)"}
                    cursor="pointer"
                    onMouseEnter={() => setHovered('Circle')}
                    onMouseLeave={() => setHovered(null)}
                />

                <Line
                    x1={40} y1={190}
                    x2={220} y2={190}
                    lineWidth={hovered === 'Line' ? 8 : 4}
                    color={hovered === 'Line' ? "oklch(0.42 0.22 160)" : "oklch(0.6 0.18 160)"}
                    cursor="pointer"
                    onMouseEnter={() => setHovered('Line')}
                    onMouseLeave={() => setHovered(null)}
                />
            </Canvas>
        </div>
    );
}
