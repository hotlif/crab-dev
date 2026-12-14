import { useEffect } from "@crab-dev/aot-dom";
import { useConfig } from "@crab-dev/rc-config-provider";
import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { createDemoLifecycle, type DemoProps } from "../demoLifecycle.js";

function context() {
    const host = document.createElement("div");
    const shadowRoot = host.attachShadow({ mode: "open" });
    const mountRoot = document.createElement("div");
    const portalRoot = document.createElement("div");
    shadowRoot.append(mountRoot, portalRoot);
    const props: DemoProps = {
        id: "rc-button/demo", designSystem: "crab", colorMode: "light", brandColor: null,
        locale: "zh-CN", size: "medium", density: "standard", direction: "ltr", nonce: null,
    };
    return { host, shadowRoot, mountRoot, portalRoot, props, slots: {}, emit: mock.fn(() => true) };
}

describe("组件文档的联邦演示", () => {
    it("配置更新保留示例、表单草稿和初始参数，卸载只回收一次", async () => {
        const disposed = mock.fn();
        function Example({ label }: Record<string, unknown>) {
            const config = useConfig();
            useEffect(() => disposed, []);
            return <><input aria-label={String(label)} /><output>{config.designSystem}/{config.colorMode}/{config.size}/{config.nonce}</output></>;
        }
        const load = mock.fn(async () => ({ default: Example, meta: { args: { label: "草稿" } } }));
        const lifecycle = createDemoLifecycle({ "rc-button/demo": load });
        const initial = context();
        const instance = await lifecycle.mount(initial);
        const draft = initial.mountRoot.querySelector("input")!;
        try {
            expect(draft.getAttribute("aria-label")).toBe("草稿");
            draft.value = "保留输入";
            expect(initial.mountRoot.querySelector("output")?.textContent).toBe("crab/light/medium/");
            await lifecycle.update(instance, { ...initial, props: {
                ...initial.props, designSystem: "crab", colorMode: "dark", size: "large", nonce: "local",
            } });
            expect(initial.mountRoot.querySelector("input")).toBe(draft);
            expect(draft.value).toBe("保留输入");
            expect(initial.mountRoot.querySelector("output")?.textContent).toBe("crab/dark/large/local");
            expect(load).toHaveBeenCalledTimes(1);
            expect(disposed).not.toHaveBeenCalled();
        } finally {
            await lifecycle.unmount(instance, initial);
        }
        expect(disposed).toHaveBeenCalledTimes(1);
        expect(initial.mountRoot.childElementCount).toBe(0);
    });

    it("拒绝继承来的模块名，初次渲染失败时回收根节点", async () => {
        const initial = context();
        const lifecycle = createDemoLifecycle({ "rc-button/demo": async () => ({
            default: () => { throw new Error("示例挂载失败"); },
        }) });
        await expect(lifecycle.mount({ ...initial, props: { ...initial.props, id: "constructor" } })).rejects.toThrow("找不到演示");
        await expect(lifecycle.mount(initial)).rejects.toThrow("示例挂载失败");
        expect(initial.mountRoot.childElementCount).toBe(0);
        expect(initial.emit).not.toHaveBeenCalled();
    });
});
