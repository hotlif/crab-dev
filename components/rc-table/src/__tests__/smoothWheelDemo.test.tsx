import { expect, it } from "@crab-dev/wake/test";
import { render, screen, userEvent } from "@crab-dev/wake/test/dom";
import BasisDemo from "../../docs/demos/basis.demo.js";

it("starts the order workbench with smooth scrolling enabled and allows a direct comparison", async () => {
    const user = userEvent.setup();
    await render(<BasisDemo />);
    const toggle = screen.getByRole("checkbox", { name: "平滑滚动" });
    expect(toggle).toBeChecked();
    await user.click(toggle);
    expect(toggle).not.toBeChecked();
});
