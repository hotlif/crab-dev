import { expect, it } from "@crab-dev/wake/test";
import { fireEvent, render, screen } from "@crab-dev/wake/test/dom";
import ProfileCard from "../profileCard.js";

it("名片只在提交后更新，拒绝空昵称，并能还原未保存的修改", async () => {
    await render(<ProfileCard />);
    const name = screen.getByRole("textbox", { name: "昵称" });
    const bio = screen.getByRole("textbox", { name: "一句话介绍" });
    const form = screen.getByRole("form", { name: "编辑名片" });
    const preview = screen.getByRole("status");
    await fireEvent.input(name, { target: { value: "   " } });
    expect(screen.getByRole("button", { name: "保存名片" }).getAttribute("aria-disabled")).toBe("true");
    await fireEvent.submit(form);
    expect(preview.textContent).toContain("小满");
    await fireEvent.input(name, { target: { value: "  林晓  " } });
    await fireEvent.input(bio, { target: { value: "喜欢摄影" } });
    expect(preview.textContent).toContain("小满");
    await fireEvent.submit(form);
    expect(preview.textContent).toContain("林晓");
    expect(preview.textContent).toContain("喜欢摄影");
    await fireEvent.input(name, { target: { value: "草稿" } });
    await fireEvent.click(screen.getByRole("button", { name: "还原" }));
    expect(screen.getByDisplayValue("林晓")).toBe(name);
});
