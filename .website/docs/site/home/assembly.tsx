import { cx } from "@crab-dev/css";
import type { AssemblyPhase } from "./assemblyTimeline.js";
import { useEffect, useRef, useState, type Child } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import * as assemblyStyles from "./assembly.styles.js";

export const scenes = [
    { name: "仪表盘", title: "数据概览", action: "导出", metrics: [["访问量", "28,640"], ["新增用户", "1,284"]] },
    { name: "工作台", title: "设计工作台", action: "新建", metrics: [["进行中", "08"], ["已完成", "24"]] },
    { name: "商店", title: "商店管理", action: "上架", metrics: [["今日销售额", "¥ 8,620"], ["订单量", "126"]] },
    { name: "试用表单", title: "项目设置", action: "", metrics: [] },
];

// Both charts share the same rounded bars. Scale each SVG as a unit so
// counting up never requires writing individual bar coordinates.
const bars = [9, 16, 12, 22, 17, 26, 30].map((height, i) =>
    `M${i * 8 + 2} 30h1a2 2 0 0 0 2-2v-${height - 4}a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v${height - 4}a2 2 0 0 0 2 2Z`
);
const mutedBars = bars.slice(0, 5).join("");
const accentBars = bars.slice(5).join("");

const numbers = new Intl.NumberFormat("en-US");

function count(value: string, progress: number) {
    const amount = Number(value.replace(/[^0-9]/g, ""));
    const prefix = value.startsWith("¥") ? "¥ " : "";
    return prefix + numbers.format(Math.round(amount * progress)).padStart(value.startsWith("0") ? 2 : 1, "0");
}

function Trend() {
    const curve = "M0 75 C22 74 28 36 51 46 S79 73 104 54 S132 12 162 33 S194 58 222 32 S256 36 280 20 L300 6";
    return <div className={cx(assemblyStyles.buildTrend, "crab-build-trend")}>
        <div><strong>访问趋势</strong><span className={assemblyStyles.buildTag}>↗ 18.6%</span></div>
        <svg viewBox="0 0 300 90" preserveAspectRatio="none" fill="none">
            <defs><linearGradient id="crab-trend" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".32" /><stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient></defs>
            <path d="M0 15H300M0 45H300M0 75H300" stroke="currentColor" opacity=".2" strokeDasharray="3 4" />
            <path d={curve + " V90 H0Z"} fill="url(#crab-trend)" />
            <path d={curve} stroke="currentColor" strokeWidth="2.5" />
        </svg>
        <div>{["周一","周二","周三","周四","周五","周六","周日"].map(day => <span key={day}>{day}</span>)}</div>
    </div>;
}

// x is a percentage of the stage, y is measured in pixels from its top.
// Each piece keeps a permanent home in the pool, even while another page is assembled.
type Position = [x: number, y: number];
type PieceProps = {
    pool: [number, number, number, number];
    dock: Position;
    width: number;
    selected?: boolean;
    shared?: boolean;
    bare?: boolean;
    order?: number;
    children?: Child;
};

export function Piece({ pool, dock, width, bare = false, shared = false, selected = true, order = 0, children }: PieceProps) {
    const [x, y, scale, angle] = pool;
    return <div className={cx(assemblyStyles.piece, "crab-piece")} data-bare={bare ? "yes" : "no"} data-shared={shared ? "yes" : "no"} data-picked={selected ? "yes" : "no"} style={{
        width: width + "%", "--x": x + "cqw", "--y": y + "px", "--size": String(scale), "--tilt": angle + "deg",
        "--dock-x": dock[0] + "cqw", "--dock-y": dock[1] + "px",
        "--entry-x": (x < 45 ? -54 : x > 55 ? 54 : 0) + "px",
        "--entry-y": (y < 120 ? -36 : 46) + "px",
        "--float-time": 1550 + y * 3 + "ms", "--lift": (3 + order % 3) + "px", "--side": x < 50 ? "-1" : "1",
        "--depth": scale < .5 ? ".86" : "1", "--delay": order * 65 + "ms", "--drift": -y * 17 + "ms",
    }}><div>{children}</div></div>;
}

const tasks = ["首页原型", "组件规范", "交互走查"];
const products = [
    ["陶瓷杯", "¥ 68", "M9 12H26V14H32V24H26Q26 30 20 30H15Q9 30 9 24ZM26 17V21H29V17Z"],
    ["帆布袋", "¥ 129", "M10 14H30L32 32H8ZM14 14V12A6 6 0 0 1 26 12V14H23V12A3 3 0 0 0 17 12V14Z"],
    ["手帐本", "¥ 39", "M10 8H30V32H10ZM14 8V32H16V8ZM19 14V16H27V14Z"],
];
const taskPool: PieceProps["pool"][] = [[15,258,.45,-6],[85,257,.44,5],[74,333,.4,-5]];
const productPool: PieceProps["pool"][] = [[14,135,.34,-7],[86,144,.34,7],[15,198,.34,5]];

export default function Assembly({ index, previous, animate, frozen, phase, children }: { index: number; previous: number; animate: boolean; frozen: boolean; phase: AssemblyPhase; children?: Child }) {
    const scene = scenes[index];
    const shared = previous >= 0 && previous !== 3 && index !== 3;
    const form = index === 3;
    // Only the active scene needs a counter. Keep the pool at its final values.
    const [reveal, setProgress] = useState(0);
    const elapsed = useRef(0);
    useEffect(() => {
        if (phase !== "page" || form || !animate || typeof requestAnimationFrame === "undefined") {
            elapsed.current = 0;
            setProgress(animate ? 0 : 1);
            return;
        }
        if (frozen || elapsed.current >= 1400) return;
        const start = performance.now() - elapsed.current;
        let frame = 0;
        function tick(now: number) {
            elapsed.current = now - start;
            const t = Math.min(1, Math.max(0, (elapsed.current - 620) / 780));
            setProgress(1 - (1 - t) ** 3);
            if (t < 1) frame = requestAnimationFrame(tick);
        }
        // During assembly the counters are masked. Preserve the remaining delay on pause.
        const delay = Math.max(0, 620 - elapsed.current);
        const timer = window.setTimeout(() => { frame = requestAnimationFrame(tick); }, delay);
        return () => {
            window.clearTimeout(timer);
            cancelAnimationFrame(frame);
            if (elapsed.current < 620) elapsed.current = Math.min(620, performance.now() - start);
        };
    });

    // Keep actual values in the pool. Mask the reset until the count-up is moving.
    const progress = !animate || phase !== "page" || form ? 1 : reveal;
    const taskProgress = index === 1 ? progress : 1;
    return <div className={cx(assemblyStyles.build, "crab-build")} data-scene={index} data-revealing={animate && phase === "page" && reveal === 0 ? "yes" : "no"} data-phase={phase} aria-label={scene.title} role="group">
        <div className={cx(assemblyStyles.buildFrame, "crab-build-frame")} aria-hidden="true"><i />{["analytics","studio","store","projects"][index]}.crab.ui</div>
        <div inert>
            <Piece bare shared={previous >= 0} pool={[22,30,.88,-5]} dock={[27,60]} width={38}>
                <div className={assemblyStyles.buildTitle}>
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 2H11V11H2ZM13 2H22V11H13ZM2 13H11V22H2Z"/><circle cx="17.5" cy="17.5" r="4.5"/></svg>
                    <strong>{scene.title}</strong>
                </div>
            </Piece>
            <Piece bare pool={[70,28,.95,8]} dock={[86,60]} width={10} shared={shared} selected={!form} order={1}>
                <span className={assemblyStyles.buildAvatar}>林</span>
            </Piece>
            <Piece bare pool={[51,29,.82,5]} dock={[66,60]} width={26} shared={shared} selected={!form} order={2}>
                <Button tabIndex={-1} size="xs" appearance="primary">{scene.action || "导出"}</Button>
            </Piece>
            {[0,1].map(i => <Piece key={i} pool={i ? [83,86,.68,6] : [16,87,.68,-6]}
                dock={[i ? 72 : 28,index === 2 ? 111 : 125]} width={41} shared={shared} selected={!form} order={i+2}>
                <div className={cx(assemblyStyles.buildStat, "crab-build-stat")}>
                    <span>{(form ? scenes[0] : scene).metrics[i][0]}</span>
                    <strong>{count((form ? scenes[0] : scene).metrics[i][1], progress)}</strong>
                    <svg viewBox="0 0 52 30" fill="currentColor">
                        <path d={mutedBars} opacity=".45" />
                        <path d={accentBars} />
                    </svg>
                </div>
            </Piece>)}
            <Piece pool={[50,160,.42,-3]} dock={[50,257]} width={85} selected={index === 0} order={4}><Trend /></Piece>
            {tasks.map((task,i) => <Piece key={task} pool={taskPool[i]} dock={[21+i*29,254]} width={27} selected={index === 1} order={i+3}>
                <div className={cx(assemblyStyles.buildRow, "crab-build-row crab-task")}>
                    <span>{["评审中","开发中","待验收"][i]}</span>
                    <span className={assemblyStyles.buildAvatar}>{["林","周","陈"][i]}</span><strong>{task}</strong>
                    <progress max={100} value={Math.round([80,55,32][i] * taskProgress)} /><span>{Math.round([80,55,32][i] * taskProgress)}%</span>
                </div>
            </Piece>)}
            <Piece pool={[50,219,.42,2]} dock={[50,162]} width={85} selected={index === 2} order={2}>
                <div className={cx(assemblyStyles.orderSearch, "crab-order-search")}>
                    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>
                    搜索订单或商品
                </div>
            </Piece>
            {products.map(([item,price,path],i) => <Piece key={item} pool={productPool[i]} dock={[50,208+i*55]} width={85} selected={index === 2} order={i+3}>
                <div className={cx(assemblyStyles.buildRow, "crab-build-row")}>
                    <svg viewBox="0 0 40 40" fill="currentColor"><rect width="40" height="40" rx="8" opacity=".13"/><path fillRule="evenodd" d={path} /></svg>
                    <strong><span>{item}</span><small> #10{38-i}</small></strong><span>{price}</span>
                    <span className={assemblyStyles.buildTag} data-tone={i === 1 ? "warning" : "success"}>{i === 1 ? "待发货" : "已发货"}</span>
                </div>
            </Piece>)}
        </div>
        {children}
    </div>;
}
