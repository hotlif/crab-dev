import { expect, it } from "@crab-dev/wake/test";
import { fireEvent, render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import ConfigProvider from "@crab-dev/rc-config-provider";
import IconPrototype from "../design/iconPrototype.js";
import ProgressPrototype from "../design/progressPrototype.js";
import UploadPrototype from "../design/uploadPrototype.js";

it("工具条只为独立状态图标命名，切换明暗保留操作结果", async () => {
    const children = <IconPrototype />;
    const view = await renderComponent(ConfigProvider, { colorMode: "light", children });
    expect(screen.queryByRole("img")).toBeNull();
    await fireEvent.click(screen.getByRole("button", { name: "下载报告" }));
    const result = screen.getByRole("img", { name: "已下载" });
    await view.updateProps({ colorMode: "dark", children });
    expect(screen.getByRole("img", { name: "已下载" })).toBe(result);
    await fireEvent.click(screen.getByRole("button", { name: "重置下载状态" }));
    expect(screen.queryByRole("img")).toBeNull();
});

it("生成报告遇错时保留已处理的份数，完成后可从零重新开始", async () => {
    await render(<ProgressPrototype />);
    const progress = screen.getByRole("progressbar", { name: "生成报告" });
    const next = screen.getByRole("button", { name: "完成一份" });
    await fireEvent.click(screen.getByRole("button", { name: "模拟失败" }));
    expect(progress.getAttribute("aria-valuenow")).toBe("2");
    expect(next.hasAttribute("disabled")).toBe(true);
    await fireEvent.click(screen.getByRole("button", { name: "重试" }));
    for (let i = 0; i < 3; i++) await fireEvent.click(next);
    expect(progress.getAttribute("aria-valuetext")).toBe("5 / 5 份");
    expect(screen.getByRole("status").textContent).toBe("全部报告已生成。");
    await fireEvent.click(screen.getByRole("button", { name: "重新开始" }));
    expect(progress.getAttribute("aria-valuenow")).toBe("0");
    expect(next.hasAttribute("disabled")).toBe(false);
});

it("巡检附件按通过校验的文件数量更新待提交清单，移除后恢复空状态", async () => {
    const { container } = await render(<UploadPrototype />);
    const input = container.querySelector('input[type="file"]')!;
    const files = [new File(["pdf"], "计划.pdf"), new File(["other"], "清单.txt")];
    Object.defineProperty(input, "files", { value: files, configurable: true });
    await fireEvent.change(input);
    expect(container.textContent).toContain("待提交 1 份报告");
    expect(screen.queryByRole("button", { name: "移除 清单.txt" })).toBeNull();
    await fireEvent.click(screen.getByRole("button", { name: "移除 计划.pdf" }));
    expect(container.textContent).toContain("尚未选择报告");
});
