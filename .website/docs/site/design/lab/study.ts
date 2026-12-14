export const designs = [
    { id: "A", name: "精密极简", color: "#222733", key: "1" },
    { id: "B", name: "温润质感", color: "#9d4827", key: "2" },
    { id: "C", name: "灵动自然", color: "#006951", key: "3" },
] as const;
export type Design = typeof designs[number];

export const controls = [
    { kind: "Button", title: "按钮" }, { kind: "Input", title: "输入框" },
    { kind: "Select", title: "选择器" }, { kind: "Switch", title: "开关" },
    { kind: "Checkbox", title: "复选框" },
] as const;
export type Kind = typeof controls[number]["kind"];
export type Sample = { email: string; project: string | null; sync: boolean; remind: boolean; saved: boolean; star: boolean; mixed?: boolean; loading?: boolean; attempted?: boolean };
export const original: Sample = { email: "hello@crab.design", project: "山野影像", sync: true, remind: true, saved: false, star: false };

const labels = {
    live: "自由操作", idle: "默认", hover: "悬停", focus: "聚焦", pressed: "按下", off: "关闭", on: "开启",
    checked: "选中", mixed: "半选", loading: "加载中", disabled: "禁用", readonly: "只读", error: "错误",
    long: "长文本", empty: "空内容", latin: "英文", numeric: "中英数字", success: "完成", retry: "失败重试",
};
type Status = keyof typeof labels;
const pointer: Status[] = ["hover", "focus", "pressed"];
const matrix: Record<Kind, Status[]> = {
    Button: ["idle", ...pointer, "loading", "success", "retry", "disabled", "latin", "numeric", "long"],
    Input: ["idle", "empty", "hover", "focus", "readonly", "error", "disabled", "long"],
    Select: ["idle", "empty", "hover", "focus", "loading", "error", "disabled", "long"],
    Switch: ["off", "on", ...pointer, "disabled", "long"],
    Checkbox: ["idle", "checked", "mixed", ...pointer, "disabled", "long"],
};
export type Row = { key: string; kind: Kind; title: string; caption: string; status: Status; value: Sample };
export const longProject = "Crab UI 设计系统 · 2026 秋季发布归档";
export const overview: Row[] = controls.map(({ title, kind }) => ({
    key: kind, title, kind, caption: kind, status: "live", value: original,
}));
export function statesFor(kind: Kind): Row[] {
    return matrix[kind].map(status => ({
        key: kind + "-" + status, title: labels[status], kind, status, caption: status,
        value: {
            ...original, mixed: status === "mixed", saved: status === "success",
            email: status === "error" ? "hello@" : status === "empty" ? "" : status === "long" ? "crab-design-system-team@workspace.example.com" : original.email,
            project: status === "error" || status === "empty" ? null : status === "long" ? longProject : original.project,
            sync: status !== "off", remind: status !== "idle" && status !== "mixed",
        },
    }));
}

export type Size = "small" | "medium" | "large";
export type Density = "compact" | "standard" | "comfortable";
type Source = Design["id"];
export type Recipe = {
    shape: Source; material: Source; color: Source; motion: Source;
    radius: number; depth: number; duration: number;
};
export const initialMix: Recipe = {
    shape: "A", material: "B", color: "C", motion: "C",
    radius: 5, depth: 70, duration: 260,
};
export type Applied = Recipe & { size: Size; density: Density };
export function colorDesign(recipe: Recipe) {
    return designs.find(item => item.id === recipe.color)!;
}
export function mixStyle(recipe?: Recipe | null) {
    if (!recipe) return {};
    return {
        "--tune-radius": recipe.radius + "px",
        "--tune-depth": String(recipe.depth / 100),
        "--tune-speed": recipe.duration + "ms",
    };
}
