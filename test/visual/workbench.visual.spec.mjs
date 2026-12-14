import { expect, test } from "./component-fixture.mjs";
import { readPresentation } from "../../.website/scripts/generate/presentation.mjs";

// The aggregate site only embeds previews. Package builds include the full workbench.
const slug = process.env.CRAB_VISUAL_PACKAGE;
if (slug && process.env.CRAB_VISUAL_WORKBENCH_ROOT) {
    const { groups } = readPresentation(slug);
    test.beforeEach(async ({ page, previewOrigin }) => {
        await page.setViewportSize({ width: 922, height: 893 });
        await page.goto(`${previewOrigin}/components/${slug}/workbench/`);
        await expect(page.getByRole("navigation", { name: "组件示例" })).toBeVisible();
        await expect(page.frameLocator("iframe").locator(".demo-default-preview").first()).toBeVisible();
        await page.evaluate(() => globalThis.document.fonts.ready);
    });

    test("workbench uses the package's example groups and highlights the current demo", async ({ page }) => {
        const tree = page.getByRole("tree");
        await expect(tree.getByRole("treeitem", { name: "全部示例", exact: true })).toBeVisible();
        const selected = tree.getByRole("treeitem", { selected: true });
        await expect(selected).toBeInViewport();
        const title = await selected.innerText();
        const header = page.locator("main > header");
        await expect(header).toContainText(title.trim());
        const folders = tree.locator('[role="treeitem"][aria-expanded][aria-level="2"]');
        if (groups.length) {
            const firstGroup = await folders.first().innerText();
            expect(groups.map(group => group.title)).toContain(firstGroup.trim());
            await expect(header).toContainText(firstGroup.trim());
        } else {
            await expect(folders).toHaveCount(0);
        }
    });

    test("workbench keeps desktop actions distinct and switches viewport with the keyboard", async ({ page }) => {
        const buttons = page.locator("main > header").getByRole("button");
        await expect(buttons).toHaveCount(4);
        expect(await buttons.evaluateAll(items => items.every(item => item.clientWidth >= 32 && item.clientHeight >= 32))).toBe(true);
        await page.getByRole("radio", { name: "宽屏" }).press("ArrowRight");
        await expect(page.getByRole("radio", { name: "平板" })).toBeChecked();
        await expect(page).toHaveURL(/viewport=tablet/);
    });

    test("workbench fits each rendered title inside its row", async ({ page }) => {
        const titles = page.getByRole("tree").locator("[data-node-title]");
        await expect(titles.first()).toBeVisible();
        const clipped = await titles.evaluateAll(items => items.filter(item =>
            item.scrollWidth > item.clientWidth || item.scrollHeight > item.clientHeight ||
            item.clientHeight > item.closest('[role="treeitem"]').clientHeight
        ).map(item => item.textContent));
        expect(clipped).toEqual([]);
    });

    test.describe("touch navigation", () => {
        test.use({ hasTouch: true });

        test("workbench keeps phone controls readable and opens the selected demo in the drawer", async ({ page }) => {
            const toolbar = page.locator("main > header");
            const current = await page.getByRole("treeitem", { selected: true }).innerText();
            for (const width of [390, 320]) {
                await page.setViewportSize({ width, height: 800 });
                expect(await toolbar.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
                const labels = toolbar.locator("[data-segment-label]");
                await expect(labels).toHaveCount(3);
                expect(await labels.evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth))).toBe(true);
            }
            await page.getByRole("button", { name: "打开组件列表" }).tap();
            const drawer = page.getByRole("dialog");
            const selected = drawer.getByRole("treeitem", { selected: true });
            await expect(selected).toHaveText(current);
            await selected.tap();
            await expect(drawer).toBeHidden();
        });
    });
}
