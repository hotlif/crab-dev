import { expect, it } from "@crab-dev/wake/test";
import { render, screen, userEvent } from "@crab-dev/wake/test/dom";
import SortDemo from "../../docs/demos/sort.demo.js";

it("opens the sort demo with motion enabled and lets users compare the same ten people", async () => {
    const user = userEvent.setup();
    await render(<SortDemo />);
    const motion = screen.getByRole("checkbox", { name: "排序动效" });
    expect(motion).toBeChecked();
    await user.click(motion);
    expect(motion).not.toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: "仅看 10 人" }));
    expect(screen.getByText(/^10 行 · /)).toBeTruthy();
    expect(motion).not.toBeChecked();
});
