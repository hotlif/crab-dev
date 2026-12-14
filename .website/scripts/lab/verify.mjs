import { strict as assert } from "node:assert";
import { createRequire } from "node:module";

// Run against the same offline bundle linked in the lab README. Playwright belongs to the root workspace.
const { chromium } = createRequire(new URL("../../../package.json", import.meta.url))("@playwright/test");
const browser = await chromium.launch({ channel: process.env.LAB_BROWSER ?? "chrome" });
try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 920 }, locale: "zh-CN", reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(new URL("../../.tmp/crab-lab/index.html", import.meta.url).href);
    const button = name => page.getByRole("button", { name, exact: true });
    const gallery = page.locator(".lab-grid");
    for (const [density, height] of [["紧凑", 32], ["标准", 40], ["宽松", 48]]) {
        await button(density).click();
        const heights = await gallery.evaluate(grid => [
            grid.querySelector('[aria-label="Button"] .lab-row button'),
            grid.querySelector('[aria-label="Input"] [data-field-control]'),
            grid.querySelector('[role="combobox"]'),
        ].map(el => el.getBoundingClientRect().height));
        assert.deepEqual(heights, [height, height, height], density + "下主操作、输入框和选择器等高");
    }
    await button("标准").click();
    for (const direction of ["A", "B", "C"]) {
        await page.locator(".directions [data-mode=" + direction + "]").click();
        const [action, input, select, checkbox, tag] = await gallery.evaluate(grid => [
            '[aria-label="Button"] .lab-row button', '[aria-label="Input"] [data-field-control]',
            '[role=combobox]', '[data-checkbox-part=box]', '[aria-label="Tag"] .lab-row > :first-child',
        ].map(selector => getComputedStyle(grid.querySelector(selector)).borderRadius));
        assert.deepEqual([input, select], [action, action], direction + " 操作和输入使用同一轮廓");
        for (const radius of [checkbox, tag]) {
            assert.match(radius, /^[0-9.]+px$/, "小控件四角对称");
            assert.ok(parseFloat(radius) < parseFloat(action), "小控件按比例缩短圆角");
        }
    }
    async function checkCorrection(field, corrected) {
        await field.focus();
        await field.fill(corrected);
        assert.ok(await field.evaluate(el => el === document.activeElement), "错误提示消失时保留输入焦点");
        assert.notEqual(await field.getAttribute("aria-invalid"), "true");
    }
    const galleryEmail = gallery.getByRole("textbox", { name: "邮箱地址" });
    await galleryEmail.fill("incomplete@");
    await galleryEmail.press("Tab");
    await gallery.getByText("请输入完整的邮箱地址").waitFor();
    await checkCorrection(galleryEmail, "hello@crab.design");
    await button("修改名称").click();
    const title = page.getByRole("textbox", { name: "项目名称" });
    await title.fill("");
    assert.ok(await title.evaluate(el => el === document.activeElement), "出现错误时可继续编辑");
    await checkCorrection(title, "新的名称");
    await title.press("Escape");
    await page.locator('nav a[href="#account"]').click();
    const accountEmail = page.locator(".settings").getByRole("textbox", { name: "邮箱地址" });
    const neighbor = page.getByRole("textbox", { name: "显示名称" });
    const anchor = await neighbor.boundingBox();
    await accountEmail.fill("invalid");
    await button("保存更改").click();
    assert.ok(await accountEmail.evaluate(el => el === document.activeElement), "提交失败后定位到错误项");
    const message = page.locator(".settings [role=alert]");
    const warning = await message.evaluate(el => ({
        color: getComputedStyle(el).color,
        inputBorder: getComputedStyle(el.closest("[data-field-root]").querySelector("[data-field-control]")).borderColor,
        size: parseFloat(getComputedStyle(el).fontSize),
    }));
    assert.equal(warning.color, warning.inputBorder, "错误文字对应输入框的错误色");
    assert.ok(warning.size < 14, "提示文字与字段标签有明显层次");
    assert.deepEqual(await neighbor.boundingBox(), anchor, "出现错误不拉动相邻输入框");
    await checkCorrection(accountEmail, "hello@crab.design");
    const save = button("保存更改");
    const saveBounds = await save.boundingBox();
    await save.click();
    await page.locator('.save-strip [aria-busy="true"]').waitFor();
    assert.equal((await save.boundingBox()).width, saveBounds.width, "保存按钮加载期间不挤动相邻操作");
    await page.getByText("所有更改已保存", {exact:true}).waitFor();
    await page.locator('nav a[href="#gallery"]').click();
    for (const [view, name] of [["account", "邮件通知"], ["account", "展开 20 个字段"], ["account", "模拟下次保存失败"], ["data", "千条素材"], ["studio", "参考线"]]) {
        await page.locator('nav a[href="#' + view + '"]').click();
        if (name === "展开 20 个字段" || name === "千条素材") await button("实验工具").click();
        const toggle = page.getByRole("switch", { name, exact: true });
        const label = page.getByText(name, { exact:true });
        const original = await toggle.getAttribute("aria-checked");
        await label.click();
        assert.notEqual(await toggle.getAttribute("aria-checked"), original, name + " 可点击文字切换");
        await label.click();
        assert.equal(await toggle.getAttribute("aria-checked"), original);
    }
    await page.locator('nav a[href="#gallery"]').click();
    const palette = () => page.evaluate(() => {
        const style = selector => getComputedStyle(document.querySelector(selector));
        return {
            canvas: style(".lab").backgroundColor,
            paper: style(".mast").backgroundColor,
            heading: style(".lab-heading h1").color,
            divider: style(".mast").borderBottomColor,
            controls: style(".directions").backgroundColor,
            navigation: style(".mast [aria-current]").color,
            action: style(".lab-grid .lab-row button").backgroundColor,
            toggle: style(".lab-grid [role=switch]").backgroundColor,
        };
    });
    await page.locator(".directions [data-mode=C]").click();
    const picture = await page.locator(".work-cover .post-cover").boundingBox();
    const picker = await page.locator(".work-cover .selector").boundingBox();
    assert.ok(picture.x + picture.width <= picker.x, "宽屏封面和选项并排");
    const toggle = page.getByRole("switch", { name:"自动同步" });
    const mark = () => toggle.evaluate(el => getComputedStyle(el).backgroundImage);
    const off = await mark();
    await page.getByText("自动同步", { exact:true }).click();
    assert.equal(await toggle.getAttribute("aria-checked"), "true", "开关文字可点击");
    assert.notEqual(await mark(), off, "开关状态有独立于颜色的标记");
    await page.locator('nav a[href="#inspect"]').click();
    await button("混合实验").click();
    const sheets = page.locator(".sync-preview");
    const pair = await sheets.evaluateAll(nodes => nodes.map(node => ({
        top: node.getBoundingClientRect().top, filter: getComputedStyle(node).filter,
    })));
    assert.equal(pair.length, 2);
    assert.equal(pair[0].top, pair[1].top, "原色和去色在桌面对齐");
    assert.deepEqual(pair.map(item => item.filter), ["none", "grayscale(1)"]);
    const email = page.getByRole("textbox", { name: "接收邮箱" }).last();
    await email.fill("incomplete@");
    await email.press("Enter");
    await page.getByText("请输入完整的邮箱地址", { exact:true }).last().waitFor();
    assert.ok(await email.evaluate(el => el === document.activeElement), "错误焦点留在提交的那一栏");
    await email.fill("valid@crab.design");
    assert.ok(await email.evaluate(el => el === document.activeElement), "纠错时不打断输入");
    await page.locator('nav a[href="#gallery"]').click();
    await button("B 温润质感").click();
    await button("鸢尾紫").click();
    await button("紧凑").click();
    const before = await palette();
    await page.locator('nav a[href="#inspect"]').click();
    await button("并排对比").click();
    const swatches = await page.locator(".edition .specimen-pair button:first-child").evaluateAll(nodes =>
        nodes.map(node => getComputedStyle(node).backgroundColor));
    assert.deepEqual(swatches, Array(3).fill(before.action), "自选品牌色在三个对比栏保持一致");
    await button("混合实验").click();
    await button("应用到实验室").click();
    await button("退出混合预览").click();
    assert.deepEqual(await palette(), before, "退出混合后恢复试用前的整套主题");
    assert.equal(await button("紧凑").getAttribute("aria-pressed"), "true");
    await button("C 灵动自然").click();
    const newButton = button("新建");
    const shape = () => newButton.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius];
    });
    for (const [name, radius] of [["A 精密极简", 5], ["B 温润质感", 8], ["C 灵动自然", 10]]) {
        await button(name).click();
        await button("标准").click();
        assert.deepEqual(await shape(), Array(4).fill(radius + "px"), name + " 按钮四角对称");
        await newButton.hover();
        await page.mouse.down();
        assert.deepEqual(await shape(), Array(4).fill(radius + "px"), name + " 按下仍保持轮廓");
        await page.mouse.move(2, 2);
        await page.mouse.up();
    }
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const feedback = () => gallery.evaluate(grid => [
        grid.querySelector('[aria-label="Input"] [data-field-control]'),
        grid.querySelector('[role=combobox]'), grid.querySelector('[role=switch]'),
        grid.querySelector('[data-checkbox-part=box]'), grid.querySelector('[aria-label="Button"] .lab-row button'),
    ].map(el => Math.max(...getComputedStyle(el).transitionDuration.split(",").map(time => parseFloat(time)))));
    const speeds = await feedback();
    assert.ok(speeds.every(speed => speed > 0 && speed <= .15), "控件反馈在 150ms 内完成 " + speeds.join(", "));
    const resting = await newButton.boundingBox();
    const restingColor = await newButton.evaluate(el => getComputedStyle(el).backgroundColor);
    await newButton.hover();
    await newButton.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
    assert.deepEqual(await newButton.boundingBox(), resting, "悬停时按钮位置和尺寸稳定");
    assert.notEqual(await newButton.evaluate(el => getComputedStyle(el).backgroundColor), restingColor, "悬停时主按钮有明度反馈");
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.deepEqual(await feedback(), [0, 0, 0, 0, 0], "减少动画时状态直接切换");
    for (const mode of ["light", "dark"]) {
        await page.emulateMedia({ colorScheme: mode });
        await page.reload();
        for (const direction of ["C", "B", "A"]) {
            await page.locator(".directions [data-mode=" + direction + "]").click();
            await button("跟随设计方向").click();
            const original = await palette();
            if (mode === "dark") assert.equal(original.canvas, "rgb(0, 0, 0)", direction + " 的暗色画布保持纯黑");
            let last = original;
            for (const tone of ["湖蓝", "鸢尾紫", "柿橙", "松石绿"]) {
                await button(tone).click();
                const next = await palette();
                for (const part of Object.keys(last)) {
                    if (mode === "dark" && part === "canvas") assert.equal(next.canvas, "rgb(0, 0, 0)");
                    else assert.notEqual(next[part], last[part], [mode, direction, tone, part].join(" "));
                }
                last = next;
            }
            await button("跟随设计方向").click();
            assert.deepEqual(await palette(), original);
        }
    }
    assert.deepEqual(errors, []);
    console.log("Lab theme checks passed");
} finally {
    await browser.close();
}
