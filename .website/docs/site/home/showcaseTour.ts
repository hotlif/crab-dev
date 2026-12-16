export const accent = { name: "鸢尾紫", lightness: .58, chroma: .19, hue: 286, alpha: 1 };
export type Panel = "projects" | "date" | "color" | null;
export type Preview = {
    theme: import("@crab-dev/rc-config-provider").ConfigColorMode | undefined;
    size: import("@crab-dev/rc-config-provider").ConfigSize;
    brandName: "默认" | "海蓝" | "葡萄紫" | "琥珀";
    name: string;
    projects: string[];
    date: Temporal.ZonedDateTime | null;
    color: import("@crab-dev/rc-color-picker").OKLCHValue;
    channels: Array<string | number>;
    frequency: string | number;
    notifications: boolean;
    view: import("@crab-dev/rc-segmented").SegmentedValue;
    progress: number;
    message: string;
    panel: Panel;
};

export function initialPreview(): Preview {
    return {
        theme: undefined, brandName: "默认",
        size: "medium", name: "Crab Design", projects: ["design", "data"],
        date: null,
        color: { lightness: .205, chroma: 0, hue: 0, alpha: 1 },
        channels: ["product", "design"], frequency: "weekly", notifications: true,
        view: "概览", progress: 68, message: "外观设置只影响此处的预览。", panel: null,
    };
}

type Step = {
    target: string;
    text?: string;
    change?: Partial<Preview>;
    action?: "create" | "type" | "drag" | "date" | "swatch";
};
const tourSteps: Step[] = [
    { target: "label", text: "暗色", change: { theme: "dark" } },
    { target: "label", text: "海蓝", change: { brandName: "海蓝" } },
    { target: "label", text: "大", change: { size: "large" } },
    { target: ".crab-home-field input", action: "type" },
    { target: "[role=combobox]", change: { panel: "projects" } },
    { target: "[role=option]", text: "业务后台", change: { projects: ["design", "data", "admin"], panel: null } },
    { target: ".crab-home-inline-fields input", change: { panel: "date" } },
    { target: "[aria-current=date]", action: "date" },
    { target: ".crab-home-color-field [role=button]", change: { panel: "color" } },
    { target: '[role=dialog] button[aria-label^="鸢尾紫"]', action: "swatch" },
    { target: "[role=dialog] button", text: "确定", change: { color: accent, panel: null } },
    { target: "button", text: "创建工作区", action: "create" },
    { target: "label", text: "研发", change: { channels: ["product", "design", "engineering"] } },
    { target: "label", text: "每天", change: { frequency: "daily" } },
    { target: "[role=switch]", change: { notifications: false } },
    { target: "[role=slider]", action: "drag" },
    { target: "label", text: "任务", change: { view: "任务" } },
    { target: "label", text: "成员", change: { view: "成员" } },
    { target: "button", text: "保存", change: { message: "修改已保存到本地示例。" } },
];

export type TourMode = "playing" | "paused" | "manual";
export function createTour(root: HTMLElement, read: () => Preview, patch: (value: Partial<Preview>) => void, mode: (value: TourMode) => void) {
    const steps = typeof globalThis.Temporal === "undefined"
        ? tourSteps.filter(step => step.change?.panel !== "date" && step.action !== "date")
        : tourSteps;
    const cursor = root.querySelector<HTMLElement>(".crab-tour-pointer")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false, manual = false, paused = motion.matches;
    let frame = 0, last = 0, elapsed = 0, index = 0;
    let x = 0, y = 0, fromX = 0, fromY = 0;
    let target: HTMLElement | undefined;
    let dragStart = 0;
    let started = false, clicked = false;


    function clearTarget() {
        target = undefined;
        cursor.removeAttribute("data-pressed");
        cursor.removeAttribute("data-action");
        clicked = false;
    }
    function reset() {
        clearTarget();
        index = elapsed = last = 0;
        started = false;
        patch(initialPreview());
        cursor.removeAttribute("data-visible");

    }
    function tick(now: number) {
        frame = requestAnimationFrame(tick);
        elapsed += last ? Math.min(now - last, 80) : 0;
        last = now;
        if (!started) {
            if (elapsed < 650) return;
            started = true;
            elapsed = 0;

            x = root.clientWidth * .5;
            y = 75;
            return;
        }
        const step = steps[index];
        if (!step) {
            if (elapsed > 1900) reset();
            return;
        }
        if (!target) {
            target = Array.from(root.querySelectorAll<HTMLElement>(step.target)).find(node =>
                (!step.text || node.textContent?.trim() === step.text) && node.getClientRects().length);
            if (!target) {
                // Never leave a popup open if a target disappears during a layout change.
                if (elapsed > 1000) {
                    patch({ panel: null });
                    do { index++; } while (steps[index]?.target.startsWith("[role=dialog]"));
                    elapsed = 0;
                }
                return;
            }
            dragStart = read().progress;
            fromX = x;
            fromY = y;
            elapsed = 0;
        }
        const box = target.getBoundingClientRect();
        const bounds = root.getBoundingClientRect();
        const drag = step.action === "drag";
        const fraction = Math.min(1, Math.max(0, (elapsed - 800) / 1150));
        const value = Math.round(dragStart + (100 - dragStart) * fraction * (2 - fraction));
        const position = getComputedStyle(target).direction === "rtl" ? 1 - value / 100 : value / 100;
        const tx = box.left - bounds.left + box.width * (drag ? position : .52);
        const ty = box.top - bounds.top + box.height * .54;
        const t = Math.min(elapsed / 620, 1);
        const ease = t * t * t * (t * (6 * t - 15) + 10);
        const dx = tx - fromX, dy = ty - fromY;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const arc = Math.sin(ease * Math.PI) * Math.min(40, distance * .13);
        const settle = Math.sin(t * 2 * Math.PI) * Math.min(4, distance * .025);
        if (!clicked || drag) {
            x = fromX + dx * ease + (dy * arc - dx * settle) / distance;
            y = fromY + dy * ease - (dx * arc + dy * settle) / distance;
            if (!cursor.hasAttribute("data-visible")) cursor.dataset.visible = "";
            cursor.style.transform = `translate3d(${x}px,${y}px,0) rotate(${arc * dx / distance * .24}deg)`;
        }
        if (elapsed < 800) return;
        if (!clicked) {
            clicked = true;
            cursor.dataset.pressed = "";
            if (step.action) cursor.dataset.action = step.action;
            if (step.change) patch(step.change);
            if (step.action === "create") patch({ message: `“${read().name.trim()}”工作区已在本地示例中创建。` });
            if (step.action === "date") {
                const day = target.getAttribute("aria-label");
                patch({ panel: null, date: day ? Temporal.ZonedDateTime.from(day + "T12:00[" + Intl.DateTimeFormat().resolvedOptions().timeZone + "]") : null });
            }
            if (step.action === "swatch") target.click();
        }
        if (drag && read().progress !== value) patch({ progress: value });
        if (step.action === "type") {
            const name = "Crab Studio".slice(0, Math.floor((elapsed - 800) / 100));
            if (read().name !== name) patch({ name });
        }
        if (elapsed > (drag ? 1950 : 1250)) cursor.removeAttribute("data-pressed");
        if (elapsed < (drag || step.action === "type" ? 2350 : 1290)) return;
        clearTarget();
        elapsed = 0;
        index++;
    }

    function sync() {
        cancelAnimationFrame(frame);
        last = 0;
        mode(manual ? "manual" : paused ? "paused" : "playing");
        if (visible && !manual && !paused && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function takeover() {
        if (manual) return;
        manual = true;
        cursor.removeAttribute("data-visible");
        if (clicked) index++;
        clearTarget();
        elapsed = 0;
        sync();
    }
    function interact(event: Event) {
        if (!(event.target as Element).closest(".crab-tour-controls")) takeover();
    }
    function preference() {
        if (motion.matches && !manual) { paused = true; sync(); }
    }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= .15;
        sync();
    }, { rootMargin: "-64px 0px -40px", threshold: .15 });
    observer.observe(root);
    root.addEventListener("pointerdown", interact, true);
    root.addEventListener("focusin", interact);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", preference);
    sync();
    return {
        control() {
            if (!manual) return takeover();
            // Re-enter at the next independent step if the user closed a popover.
            if (!read().panel) {
                while (steps[index]?.target.match(/^\[(role=option|aria-current|role=dialog)/)) index++;
            }
            manual = paused = false;
            sync();
        },
        toggle() {
            if (manual) return;
            paused = !paused;
            sync();
        },
        replay() {
            if (manual) return;
            reset();
            paused = false;
            sync();
        },
        destroy() {
            observer.disconnect();
            cancelAnimationFrame(frame);
            root.removeEventListener("pointerdown", interact, true);
            root.removeEventListener("focusin", interact);
            document.removeEventListener("visibilitychange", sync);
            motion.removeEventListener("change", preference);
        },
    };
}
