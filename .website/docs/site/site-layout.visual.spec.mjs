import { test, expect, configurations, environmentCases, applyEnvironment, captureVisual, settleFiniteAnimations } from '../../../test/visual/component-fixture.mjs';
import { sitePages, openSite, article, assertDocumentWidth } from './site-visual-support.mjs';

// Cold MDX and real component frames share this budget.
test.describe.configure({ timeout: 60_000 });
test('Site header keeps primary links beside search and tools reachable on phones', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-button', heading: 'Button 按钮' },
        { designSystem: 'crab', colorMode: 'light' });
    const header = page.getByRole('banner');
    const navigation = header.getByRole('navigation', { name: '主导航' });
    const search = header.getByRole('button', { name: '搜索文档' });
    for (const width of [1912, 1024, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await expect(search).toBeInViewport({ ratio: 1 });
        await expect(header.getByText("ALPHA", { exact: true })).toHaveCount(0);
        await expect(page.getByRole("note", { name: "Alpha 预览版" })).toHaveCount(0);
        if (width === 320) {
            await expect(navigation).toBeHidden();
            await expect(header.getByRole('button', { name: '导航', exact: true })).toBeInViewport({ ratio: 1 });
        } else {
            await expect(navigation.locator('[aria-current]')).toHaveText('组件');
            await expect(navigation).toBeVisible();
            const brand = await header.getByRole('link', { name: 'Crab UI' }).boundingBox();
            const nav = await navigation.boundingBox();
            const gap = (await search.boundingBox()).x - nav.x - nav.width;
            expect(gap).toBeGreaterThan(0);
            expect(gap).toBeLessThanOrEqual(32);
            expect(nav.x - brand.x - brand.width).toBeGreaterThan(gap);
        }
    }
});

test('Site demo actions appear on hover and keyboard focus without moving the next example', async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-button', heading: 'Button 按钮' },
        { designSystem: 'crab', colorMode: 'light' });
    const card = page.locator('#demo-basic');
    await card.evaluate(node => node.scrollIntoView({ block: 'center' }));
    await expect(card.locator('[data-federated-demo]')).toHaveAttribute('aria-busy', 'false');
    const copy = card.getByRole('button', { name: '复制代码' });
    const toolbar = card.locator('[role="group"]').filter({ has: page.getByRole('button', { name: '复制代码' }) }).last();
    await page.mouse.move(4, 4);
    await expect(toolbar).toHaveCSS('opacity', '0');
    const next = page.locator('[data-component-demo-id]').nth(1);
    const before = (await next.boundingBox()).y;
    await card.hover();
    await expect(toolbar).toHaveCSS('opacity', '1');
    expect((await next.boundingBox()).y).toBeCloseTo(before, 0);
    await page.mouse.move(4, 4);
    await expect(toolbar).toHaveCSS('opacity', '0');
    await page.keyboard.press('Tab');
    await copy.focus();
    await expect(toolbar).toHaveCSS('opacity', '1');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(card.locator('pre')).toContainText('@crab-dev/rc-button');
});

test('Site demos fill one column at every reading width', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-alert', heading: 'Alert 警告提示' },
        { designSystem: 'crab', colorMode: 'light' });
    const examples = page.locator('[data-design-examples]');
    const cards = examples.locator('[data-component-demo-id]');
    await expect(cards.first()).toBeAttached();
    for (const width of [1912, 1024, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await settleFiniteAnimations(page);
        const bounds = await examples.boundingBox();
        const boxes = await cards.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()));
        expect(boxes.length).toBeGreaterThan(1);
        for (const [index, box] of boxes.entries()) {
            expect(box.x).toBeCloseTo(bounds.x, 0);
            expect(box.width).toBeCloseTo(bounds.width, 0);
            if (index) expect(box.top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
        }
    }
});

test('Site button size labels match rendered controls', { tag: ['@website', '@site-layout', '@chromium-only'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-button', heading: 'Button 按钮' },
        { designSystem: 'crab', colorMode: 'light' });
    const demo = page.locator('[data-component-demo-id$="/size.demo.tsx"]').first();
    await demo.scrollIntoViewIfNeeded();
    for (const size of ['xs', 's', 'm', 'l', 'xl']) {
        const row = demo.locator('section[aria-label="' + size + ' 尺寸对照"]');
        const button = row.locator('button').first();
        await expect(button).toBeVisible();
        const height = await button.evaluate(node => Math.round(node.getBoundingClientRect().height));
        await expect(row.locator('strong').first()).toContainText(height + 'px');
    }
});

test('Site flow diagram preview links to a working keyboard example', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-flow-diagram', heading: 'FlowDiagram 流程图' },
        { designSystem: 'crab', colorMode: 'light' });
    const hero = page.locator('[data-component-hero]');
    await expect(hero.locator('canvas').first()).toBeVisible();
    await page.setViewportSize({ width: 320, height: 812 });
    await settleFiniteAnimations(page);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await hero.getByRole('link', { name: '全部示例' }).click();
    const example = page.locator('[data-component-demo-id="docs/demos/keyboard.demo.tsx"]');
    const node = example.getByRole('button', { name: '进水监测' });
    await expect(node).toBeInViewport();
    await node.press('Enter');
    await expect(example.locator('output')).toContainText('进水监测');
});

test('Site component navigation aligns bilingual labels without clipping', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-auto-sizer', heading: 'AutoSizer 自适应容器' },
        { designSystem: 'crab', colorMode: 'light' });
    const sidebar = page.locator('.crab-docs-sidebar');
    const current = sidebar.getByRole('link', { name: 'AutoSizer 自适应容器' });
    await expect(current).toHaveAttribute('aria-current', 'page');
    await sidebar.getByRole('button', { name: '组合组件' }).click();
    await settleFiniteAnimations(page);
    await expect(sidebar.getByRole('link', { name: /^CronPicker / })).toBeVisible();
    const labels = sidebar.locator('.crab-docs-section-collapse[aria-hidden="false"] .crab-docs-nav-label');
    const rows = await labels.evaluateAll(nodes => nodes.map(node => {
        const name = node.querySelector('.crab-docs-nav-name');
        const translation = node.querySelector('.crab-docs-nav-translation');
        // scrollWidth rounds away fractional overflows that still cause an ellipsis.
        const text = node.ownerDocument.createRange();
        text.selectNodeContents(translation);
        return {
            title: node.textContent,
            start: name.getBoundingClientRect().left,
            end: translation.getBoundingClientRect().right,
            clipped: name.scrollWidth > name.clientWidth || text.getBoundingClientRect().width > translation.getBoundingClientRect().width,
        };
    }));
    expect(rows.length).toBeGreaterThan(1);
    for (const row of rows) {
        expect(row.start, row.title).toBeCloseTo(rows[0].start, 0);
        expect(row.end, row.title).toBeCloseTo(rows[0].end, 0);
        expect(row.clipped, row.title).toBe(false);
    }
});

test('Site component navigation has no hierarchy line or selection bar', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/components/rc-auto-sizer', heading: 'AutoSizer 自适应容器' },
        { designSystem: 'crab', colorMode: 'light' });
    for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 812 });
        if (width === 320) await page.getByRole('button', { name: '导航', exact: true }).click();
        const navigation = width === 320 ? page.getByRole('dialog', { name: '文档导航' }) : page.locator('.crab-docs-sidebar');
        const current = navigation.getByRole('link', { name: 'AutoSizer 自适应容器' });
        await expect(current).toHaveAttribute('aria-current', 'page');
        await settleFiniteAnimations(page);
        const decorations = await current.evaluate(link => ({
            groupBorder: getComputedStyle(link.closest('.crab-docs-section-pages')).borderInlineStartWidth,
            linkBorder: getComputedStyle(link).borderInlineStartWidth,
            marker: getComputedStyle(link, '::after').content,
        }));
        expect(decorations).toEqual({ groupBorder: '0px', linkBorder: '0px', marker: 'none' });
    }
});

test('Site component navigation separates the open group and keeps collapsed groups compact', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1440, height: 720 });
    await openSite(page, previewOrigin, { path: '/components/rc-auto-sizer', heading: 'AutoSizer 自适应容器' },
        { designSystem: 'crab', colorMode: 'light' });
    const sidebar = page.locator('.crab-docs-sidebar');
    const group = sidebar.getByRole('button', { name: '基础支撑' });
    const current = sidebar.getByRole('link', { name: 'AutoSizer 自适应容器' });
    const heading = await group.boundingBox();
    const selected = await current.boundingBox();
    expect(selected.y).toBeGreaterThan(heading.y + heading.height);
    const base = sidebar.getByRole('button', { name: '基础组件' });
    const composite = sidebar.getByRole('button', { name: '组合组件' });
    const first = await base.boundingBox();
    const second = await composite.boundingBox();
    expect(second.y - first.y - first.height).toBeLessThan(first.height / 2);
    await expect(sidebar.getByRole('button', { name: '开发支持' })).toBeInViewport({ ratio: 1 });
    // Wake keeps the current page's group open. Toggle a neighboring group.
    await group.press('ArrowDown');
    await expect(current).toBeFocused();
    await base.press('Enter');
    await expect(base).toHaveAttribute('aria-expanded', 'true');
    await base.press('Enter');
    await expect(base).toHaveAttribute('aria-expanded', 'false');
    await base.press('ArrowDown');
    await expect(composite).toBeFocused();
    await expect(group).toHaveAttribute('aria-expanded', 'true');
});

test('Site sidebar keeps the catalog and filters on one row and restores focus', async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1982, height: 841 });
    await openSite(page, previewOrigin, { path: '/components/rc-button', heading: 'Button 按钮' },
        { designSystem: 'crab', colorMode: 'light' });
    const sidebar = page.locator('.crab-docs-sidebar');
    const catalog = sidebar.getByRole('link', { name: '组件目录' });
    const trigger = sidebar.getByRole('button', { name: '筛选组件', exact: true });
    const byUsage = sidebar.getByRole('button', { name: '按用途分类' });
    const input = sidebar.getByRole('textbox', { name: '筛选组件' });
    await expect(input).toBeHidden();
    const center = async element => {
        const box = await element.boundingBox();
        return box.y + box.height / 2;
    };
    expect(await center(trigger)).toBeCloseTo(await center(catalog), 0);
    expect(await center(byUsage)).toBeCloseTo(await center(catalog), 0);
    await trigger.click();
    await expect(input).toBeFocused();
    await input.fill('按钮');
    const rings = await input.evaluate(node => {
        const field = node.closest('.crab-docs-filter-field');
        const widths = [];
        for (let item = node; item && item !== field.parentElement; item = item.parentElement) {
            if (getComputedStyle(item).outlineStyle !== 'none') widths.push(item.getBoundingClientRect().width);
        }
        return { widths, available: field.getBoundingClientRect().width };
    });
    expect(rings.widths).toEqual([rings.available]);
    await expect(sidebar.getByRole('link', { name: 'Button 按钮' })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'Alert 警告提示' })).toBeHidden();
    await input.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(input).toBeHidden();
    await expect(sidebar.getByRole('link', { name: 'Alert 警告提示' })).toBeVisible();
    await sidebar.getByRole('link', { name: 'Button 按钮' }).focus();
    await page.keyboard.press('End');
    await expect(trigger).toBeInViewport({ ratio: 1 });
});

test('Site catalog first row and component reading alignment', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1440, height: 720 });
    const config = { designSystem: 'crab', colorMode: 'light' };
    await openSite(page, previewOrigin, sitePages.find(item => item.id === 'catalog'), config);
    await expect.soft(page.locator('.crab-catalog-item').first()).toBeInViewport({ ratio: 1, timeout: 1500 });
    await openSite(page, previewOrigin, sitePages.find(item => item.id === 'component'), config);
    const preview = await page.locator('[data-component-hero]').boundingBox();
    const text = await page.locator('.crab-docs-reading-body > .crab-docs-prose').boundingBox();
    expect(preview.x).toBeCloseTo(text.x, 0);
    const sidebar = page.locator('.crab-docs-sidebar');
    await expect(sidebar.locator('a[aria-current="page"]')).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 1910, height: 920 });
    await settleFiniteAnimations(page);
    const brand = await page.locator('.crab-docs-brand').boundingBox();
    const directory = await sidebar.getByRole('link', { name: '组件目录' }).locator('.crab-docs-nav-name').boundingBox();
    const panel = await sidebar.boundingBox();
    const title = await page.locator('.crab-docs-page-heading').boundingBox();
    expect(brand.x).toBeCloseTo(directory.x, 0);
    expect(title.x - panel.x - panel.width).toBeGreaterThan(0);
    expect(title.x - panel.x - panel.width).toBeLessThanOrEqual(64);
});

const viewports=environmentCases.filter(environment => ['narrow','tablet','desktop'].includes(environment.id));
for(const config of configurations) for(const environment of viewports) for(const definition of sitePages) {
    const crossEngine=environment.id==='desktop';
    test('Site '+[definition.id,config.designSystem,config.colorMode,environment.id].join(' '),{
        tag:['@website','@site-layout',...(!crossEngine?['@chromium-only']:[])],
        annotation:{type:'site',description:JSON.stringify({...config,page:definition.id,viewport:environment.id,state:'default'})},
    },async({page,previewOrigin,browserName},info)=>{
        await applyEnvironment(page,environment);
        await openSite(page,previewOrigin,definition,config);
        await expect(page.getByRole('link',{name:'Crab UI',exact:true}).getByText('Crab UI',{exact:true})).toBeVisible();
        if(environment.id==='desktop') {
            const label=page.getByRole('button',{name:'搜索文档',exact:true}).getByText('搜索文档…',{exact:true});
            await expect(label).toBeVisible();
            await expect(label).toBeInViewport();
        }
        await expect(article(page)).toBeVisible();
        await assertDocumentWidth(page,info);
        if(definition.id==='home') {
            await page.getByRole('button', { name: '试用表单', exact: true }).click();
            const row = page.locator('.crab-home-preview-option');
            const title = await row.getByText('团队协作', { exact: true }).boundingBox();
            const control = await row.getByRole('switch').boundingBox();
            expect(title.x + title.width).toBeLessThan(control.x);
            await expect(page.getByRole('radiogroup',{name:'首页设计体系',exact:true})).toHaveCount(0);
            await expect(page.getByRole('button',{name:'重置示例',exact:true})).toBeVisible();
        }
        if(definition.id==='catalog') {
            const columns=await page.locator('.crab-catalog-grid').first().evaluate(node=>getComputedStyle(node).gridTemplateColumns.split(' ').length);
            expect(columns).toBe(environment.id==='desktop'?3:environment.id==='tablet'?2:1);
            await expect(page.locator('.crab-docs-sidebar')).not.toBeVisible();
        }
        // Page captures are the visible viewport. Component states have separate
        // owner matrices and are never inferred from this site-level screenshot.
        await captureVisual(page,[definition.id,config.designSystem,config.colorMode,environment.id,'viewport'].join('-')+'.png',info,browserName);
    });
}

test('Package actions and catalog text fit without ellipsis', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }, testInfo) => {
    await openSite(page, previewOrigin, { path: '/components/rc-dropdown-container', heading: 'DropdownContainer 下拉容器' },
        { designSystem: 'crab', colorMode: 'light' });
    const sidebar = page.locator('.crab-docs-sidebar');
    await page.setViewportSize({ width: 1440, height: 900 });
    // Reserve the space taken by a classic scrollbar even on overlay-scrollbar hosts.
    const finder = sidebar.locator('.crab-docs-finder');
    await finder.evaluate(node => { node.style.maxWidth = '230px'; });
    const name = finder.locator('.crab-docs-nav-name');
    await expect(name).toHaveText('组件目录');
    expect(await name.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    const info = page.locator('.crab-docs-package');
    for (const width of [1440, 1280, 1024, 900, 880, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await settleFiniteAnimations(page);
        await expect(info.getByRole('button', { name: '复制安装命令' })).toBeInViewport({ ratio: 1 });
        const tabs = page.locator('.crab-docs-component-views > div > [role=tablist]');
        expect(await tabs.evaluate(node => node.scrollWidth <= node.clientWidth + 1), String(width)).toBe(true);
        const clipped = await info.locator('button, button span, code').evaluateAll(nodes =>
            nodes.filter(node => node.clientWidth && node.scrollWidth > node.clientWidth + 1).map(node => node.textContent));
        expect(clipped, String(width)).toEqual([]);
        await assertDocumentWidth(page, testInfo);
    }
});

test('Site Tree drag survives shadow DOM and virtual scrolling', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openSite(page, previewOrigin, { path: '/components/rc-tree', heading: 'Tree 树形控件' },
        { designSystem: 'crab', colorMode: 'light' });
    const demo = page.locator('[data-component-demo-id$="/allow-drop.demo.tsx"]').first();
    await demo.scrollIntoViewIfNeeded();
    const grid = demo.locator('[data-tree-viewport]').first();
    await expect(grid).toBeVisible();
    await settleFiniteAnimations(page);
    await grid.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const rows = grid.locator('[data-tree-drag-key]');
    const handles = grid.locator('[data-grip]');
    const order = () => rows.evaluateAll(items => items.map(item => item.dataset.treeDragKey));
    const overlay = page.locator('[data-tree-drag-overlay]');
    await handles.nth(1).hover();
    await page.mouse.down();
    const target = await rows.nth(3).boundingBox();
    await page.mouse.move(target.x + 100, target.y + target.height * 0.85, { steps: 6 });
    await page.mouse.up();
    await expect.poll(async () => (await order()).slice(1, 4)).toEqual([
        'string:file-1-2', 'string:file-1-3', 'string:file-1-1',
    ]);

    await handles.first().hover();
    await page.mouse.down();
    const box = await grid.boundingBox();
    await page.mouse.move(box.x + 100, box.y + box.height - 5, { steps: 6 });
    await expect.poll(() => grid.evaluate(el => el.scrollTop)).toBeGreaterThan(box.height);
    await expect(grid.locator('[data-tree-drag-key="string:folder-1"]')).toHaveCount(0);
    await expect(overlay).toBeVisible();
    await page.mouse.move(box.x + 100, box.y + box.height / 2);
    const destination = rows.nth(4);
    const key = await destination.getAttribute('data-tree-drag-key');
    const rect = await destination.boundingBox();
    await page.mouse.move(rect.x + 100, rect.y + rect.height * 0.9);
    await page.mouse.up();
    await expect(overlay).toHaveCount(0);
    await expect.poll(async () => {
        const keys = await order();
        return keys.indexOf(key) >= 0 && keys[keys.indexOf(key) + 1] === 'string:folder-1';
    }).toBe(true);
});

test('Site Tree animates the first lazy expansion and respects a pending collapse', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openSite(page, previewOrigin, { path: '/components/rc-tree', heading: 'Tree 树形控件' },
        { designSystem: 'crab', colorMode: 'light' });
    const demo = page.locator('[data-component-demo-id$="/basic.demo.tsx"]').first();
    await demo.scrollIntoViewIfNeeded();
    const tree = demo.locator('[data-tree-root]').first();
    const rows = tree.getByRole('treeitem');
    await expect(rows).toHaveCount(5);
    const first = rows.first();
    await first.locator('[data-expanded]').click();
    await expect(first.locator('[data-loading-indicator]')).toBeVisible();
    const animated = await tree.evaluate(el => new Promise(resolve => {
        const start = performance.now();
        const sample = () => {
            const items = el.querySelectorAll('[role=treeitem]');
            if (items.length > 5) {
                const height = items[1].getBoundingClientRect().height;
                if (height > 0 && height < items[0].getBoundingClientRect().height) return resolve(true);
            }
            if (performance.now() - start > 1500) return resolve(false);
            requestAnimationFrame(sample);
        };
        sample();
    }));
    expect(animated).toBe(true);
    await expect(rows).toHaveCount(8);
    const second = rows.nth(4);
    await second.locator('[data-expanded]').click();
    await second.locator('[data-loading-indicator]').click();
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await expect(second.locator('[data-loading-indicator]')).toHaveCount(0);
    await expect(rows).toHaveCount(8);
});

async function openTableDemo(page, previewOrigin, name, colorMode = 'light') {
    await page.setViewportSize({ width: 1500, height: 980 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openSite(page, previewOrigin, { path: '/components/rc-table', heading: 'Table 表格' },
        { designSystem: 'crab', colorMode });
    const demo = page.locator(`[data-component-demo-id$="/${name}.demo.tsx"]`).first();
    await demo.scrollIntoViewIfNeeded();
    const grid = demo.getByRole('grid').first();
    await expect(grid).toBeVisible({ timeout: 15000 });
    await settleFiniteAnimations(page);
    await grid.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
    return grid;
}

for (const mode of ['light', 'dark']) {
    test(`Site Table keeps header paint aligned during resize in ${mode} mode`, { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
        const grid = await openTableDemo(page, previewOrigin, 'columnResize', mode);
        const header = grid.getByRole('columnheader').filter({ hasText: '商品编码' });
        const initial = (await header.boundingBox()).width;
        const check = async expected => {
            await expect.poll(async () => header.evaluate(node => {
                const paint = node.querySelector('[data-table-span]').getBoundingClientRect();
                const cell = node.getBoundingClientRect();
                return [cell.width, paint.left - cell.left, paint.right - cell.right];
            })).toEqual([expected, 0, 0]);
        };
        for (const delta of [110, -150]) {
            const box = await header.boundingBox();
            const x = box.x + box.width - 2;
            const y = box.y + box.height / 2;
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.mouse.move(x + delta, y, { steps: 8 });
            await check(box.width + delta);
            await page.mouse.up();
            await check(box.width + delta);
        }
        await page.getByRole('button', { name: '恢复默认列宽' }).click();
        await check(initial);
    });
}

test('Site Table keeps the resize indicator visible outside the header until release', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'columnResize');
    const handle = grid.getByRole('columnheader').filter({ hasText: '商品编码' }).getByRole('separator');
    const opacity = () => handle.evaluate(node => getComputedStyle(node, '::after').opacity);
    await handle.hover();
    await expect.poll(opacity).toBe('1');
    await page.mouse.down();
    const box = await handle.boundingBox();
    for (const offset of [150, -50, 120]) {
        await page.mouse.move(box.x + offset, box.y + box.height + 40);
        await expect(handle).toHaveAttribute('data-resizing', '');
        expect(await opacity()).toBe('1');
    }
    await page.mouse.up();
    await expect.poll(opacity).toBe('0');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await handle.hover();
    await expect.poll(opacity).toBe('1');
    expect(await handle.evaluate(node => getComputedStyle(node, '::after').transitionDuration)).toBe('0s');
    await page.mouse.down();
    await page.mouse.up();
    await expect.poll(opacity).toBe('0');
});

for (const [demo, titles] of [['columnDrag', ['工号']], ['mergeTableHeaders', ['预算编号', '预算状态']]]) {
    test(`Site Table shields pinned headers across virtual scroll in ${demo}`, { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
        const grid = await openTableDemo(page, previewOrigin, demo);
        const viewport = grid.locator('[data-table-viewport]');
        const headers = titles.map(title => grid.getByRole('columnheader').filter({ hasText: title }).locator('[data-table-span]'));
        const initial = await Promise.all(headers.map(header => header.boundingBox()));
        await grid.hover();
        for (const [left, top] of [[59, 0], [1300, 720], [0, 0]]) {
            const delta = await viewport.evaluate(el => [el.scrollLeft, el.scrollTop]);
            await page.mouse.wheel(left - delta[0], top - delta[1]);
            await expect.poll(() => viewport.evaluate(el => [el.scrollLeft, el.scrollTop])).toEqual([left, top]);
            for (const [index, header] of headers.entries()) {
                expect(await header.boundingBox()).toEqual(initial[index]);
                expect(await header.evaluate(el => {
                    const rect = el.getBoundingClientRect();
                    const style = getComputedStyle(el);
                    return rect.height === 2 * el.parentElement.offsetHeight
                        && style.backgroundColor !== 'rgba(0, 0, 0, 0)'
                        && style.boxShadow.includes(' -1px 0px 0px inset')
                        && el.contains(el.getRootNode().elementFromPoint(rect.x + rect.width / 2, rect.bottom - 4));
                })).toBe(true);
            }
        }
    });
}

test('Site Table animates both axes and reuses buffered columns during wheel scrolling', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'columnDrag');
    const viewport = grid.locator('[data-table-viewport]');
    await grid.hover();
    const sample = async (left, top) => {
        const recording = await viewport.evaluateHandle((el, targetTop) => {
            const first = el.querySelector('[data-row-index="0"]');
            const cells = Array.from(first.children);
            const started = performance.now();
            const positions = [];
            const done = new Promise(resolve => {
                const tick = () => {
                    const position = [el.scrollLeft, el.scrollTop];
                    positions.push(position);
                    if ((position[0] === 360 && position[1] === targetTop) || performance.now() - started > 1500) {
                        resolve({ positions, retained: first.isConnected && cells.length === first.children.length
                            && cells.every((cell, index) => cell === first.children[index]) });
                    } else requestAnimationFrame(tick);
                };
                tick();
            });
            return { done };
        }, top);
        try {
            await page.mouse.wheel(left, top);
            return await recording.evaluate(record => record.done);
        } finally {
            await recording.dispose();
        }
    };
    const horizontal = await sample(360, 0);
    expect(horizontal.retained).toBe(true);
    expect(horizontal.positions.some(([x]) => x > 0 && x < 360)).toBe(true);
    expect(horizontal.positions.at(-1)).toEqual([360, 0]);
    const vertical = await sample(0, 360);
    expect(vertical.positions.some(([, y]) => y > 0 && y < 360)).toBe(true);
    expect(vertical.positions.at(-1)).toEqual([360, 360]);
});

test('Site Table animates employee sorting and respects the motion toggle', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'sort');
    const demo = page.locator('[data-component-demo-id$="/sort.demo.tsx"]').first();
    const sample = demo.getByText('仅看 10 人', { exact: true });
    const name = grid.getByRole('columnheader').filter({ hasText: '姓名' });
    const sort = () => name.evaluate(async header => {
        const root = header.closest('[role="grid"]');
        header.querySelector('[role="button"]').click();
        await new Promise(resolve => requestAnimationFrame(resolve));
        const rows = [...root.querySelectorAll('[data-row-index]')];
        return {
            direction: header.getAttribute('aria-sort'),
            moving: rows.some(row => row.getAnimations().some(animation =>
                animation.effect.getKeyframes().some(frame => frame.transform?.startsWith('translateY(')))),
            exiting: !!root.querySelector('[inert][aria-hidden="true"] > div'),
        };
    });
    await sample.click();
    await expect(grid.locator('[data-row-index]')).toHaveCount(10);
    expect(await sort()).toEqual({ direction: 'ascending', moving: true, exiting: false });
    expect(await sort()).toEqual({ direction: 'descending', moving: true, exiting: false });
    await settleFiniteAnimations(page);
    await sample.click();
    await expect(grid.locator('[data-row-index="10"]')).toBeAttached();
    expect(await sort()).toEqual({ direction: 'none', moving: true, exiting: true });
    await settleFiniteAnimations(page);
    await expect(grid.locator('[inert][aria-hidden="true"] > div')).toHaveCount(0);
    await demo.getByText('排序动效', { exact: true }).click();
    expect(await sort()).toEqual({ direction: 'ascending', moving: false, exiting: false });
});

test('Site Table reorders child and parent headers and preserves fixed columns', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'columnDrag');
    const child = grid.locator('[data-table-group="work"]');
    const group = grid.locator('[data-table-column="work"] [data-table-span]');
    const fixed = grid.getByRole('columnheader').first();
    const childWidths = await child.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().width));
    expect((await group.boundingBox()).width).toBe(childWidths.reduce((sum, width) => sum + width, 0));
    expect((await fixed.locator(':scope > div').first().boundingBox()).height).toBe(2 * (await group.boundingBox()).height);
    const drag = async (from, to, fraction) => {
        await from.hover();
        const box = await to.boundingBox();
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * fraction, box.y + box.height / 2, { steps: 10 });
        await page.mouse.up();
    };
    await drag(child.first(), child.nth(2), 0.85);
    await expect(child.nth(2)).toHaveText('部门');
    await child.first().focus();
    for (const key of ['Space', 'ArrowRight', 'Enter']) await page.keyboard.press(key);
    await expect(child.first()).toHaveText('职级');
    await settleFiniteAnimations(page);
    await drag(grid.locator('[data-table-column="work"]'), grid.locator('[data-table-column="$.name"]'), 0.2);
    await expect(grid.locator('[data-table-column]').first()).toHaveText('岗位与组织');
    await expect(child.first()).toHaveText('职级');
    await expect(grid.getByRole('columnheader').first()).toHaveText('工号');
    await expect(grid.locator('[data-picked]')).toHaveCount(0);
});

for (const demo of ['rowGrouping', 'rowExpansion', 'tree']) {
    test(`Site Table animates mounted rows in ${demo}`, { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
        const grid = await openTableDemo(page, previewOrigin, demo);
        const button = grid.locator('[aria-expanded]').first();
        const expanded = await button.getAttribute('aria-expanded');
        const motion = grid.evaluate(node => new Promise(resolve => {
            const start = performance.now();
            function sample() {
                const active = node.getAnimations({ subtree: true }).some(animation =>
                    animation.effect?.target?.getAttribute('role') === 'row' && animation.playState === 'running');
                if (active || performance.now() - start > 4000) resolve(active);
                else requestAnimationFrame(sample);
            }
            sample();
        }));
        await button.click();
        await expect(button).toHaveAttribute('aria-expanded', expanded === 'true' ? 'false' : 'true');
        expect(await motion).toBe(true);
        await settleFiniteAnimations(page);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await button.click();
        await expect(button).toHaveAttribute('aria-expanded', expanded);
        expect(await grid.evaluate(node => node.getAnimations({ subtree: true })
            .filter(animation => animation.effect?.target?.getAttribute('role') === 'row').length)).toBe(0);
    });
}

test('Site Table scrolls the selection with keyboard and pointer input', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'selectCells');
    const viewport = grid.locator('[data-table-viewport]');
    await grid.focus();
    for (let i = 0; i < 18; i++) await page.keyboard.press('ArrowDown');
    await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    const box = await grid.boundingBox();
    await page.mouse.move(box.x + 300, box.y + 115);
    await page.mouse.down();
    const start = await viewport.evaluate(el => el.scrollTop);
    await page.mouse.move(box.x + box.width - 5, box.y + box.height - 5, { steps: 8 });
    await expect.poll(() => viewport.evaluate((el, initial) =>
        el.scrollLeft > 40 && el.scrollTop > initial + 40, start)).toBe(true);
    await page.mouse.up();
});

test('Site Table locates both ends of the million-cell demo', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'largeScale');
    const demo = page.locator('[data-component-demo-id$="/largeScale.demo.tsx"]').first();
    const viewport = grid.locator('[data-table-viewport]');
    await demo.getByRole('button', { name: '末家门店' }).click();
    await expect(grid.locator('[data-row-index="999"]')).toBeInViewport();
    await expect.poll(() => viewport.evaluate(el => el.scrollHeight - el.scrollTop - el.clientHeight)).toBeLessThan(2);
    await demo.getByRole('button', { name: '首家门店' }).click();
    await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBe(0);
    expect(await grid.getByRole('row').count()).toBeLessThan(100);
});

test('Site Table animates the first controlled collapse from the tree toolbar', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    const grid = await openTableDemo(page, previewOrigin, 'tree');
    const demo = page.locator('[data-component-demo-id$="/tree.demo.tsx"]').first();
    const motion = grid.evaluate(node => new Promise(resolve => {
        const start = performance.now();
        function sample() {
            const active = node.getAnimations({ subtree: true }).some(animation =>
                animation.effect?.getKeyframes().some(frame => frame.clipPath));
            if (active || performance.now() - start > 4000) resolve(active);
            else requestAnimationFrame(sample);
        }
        sample();
    }));
    await demo.getByRole('button', { name: '收起全部', exact: true }).click();
    await expect(grid.locator('[aria-expanded]').first()).toHaveAttribute('aria-expanded', 'false');
    expect(await motion).toBe(true);
});

for (const width of [1440, 390]) {
    test('Site directory motion and keyboard continuity at ' + width, { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
        await page.setViewportSize({ width, height: 850 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await openSite(page, previewOrigin, { path: '/components/rc-avatar', heading: 'Avatar 头像' },
            { designSystem: 'crab', colorMode: 'light' });
        if (width < 1280) await page.getByRole('button', { name: '导航', exact: true }).click();
        const nav = width < 1280 ? page.getByRole('dialog', { name: '文档导航' }) : page.locator('.crab-docs-sidebar');
        const toggle = nav.getByRole('button', { name: '基础支撑' });
        await toggle.focus();
        const events = await toggle.evaluateHandle(button => {
            const properties = [];
            button.closest('.crab-docs-nav-section').addEventListener('transitionrun', event => properties.push(event.propertyName));
            return properties;
        });
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(toggle).toBeFocused({ timeout: 1500 });
        await expect.poll(() => events.jsonValue()).toEqual(expect.arrayContaining(['grid-template-rows', 'transform']));
        await page.keyboard.press('ArrowDown');
        await expect(nav.getByRole('link', { name: 'AutoSizer 自适应容器' })).toBeFocused();
        await toggle.focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(toggle).toBeFocused();
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(await toggle.evaluate(button => {
            const panel = document.getElementById(button.getAttribute('aria-controls'));
            return [panel.offsetHeight, panel.inert, getComputedStyle(panel).transitionDuration,
                getComputedStyle(button.querySelector('svg')).transitionDuration];
        })).toEqual([0, true, '0s', '0s']);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        const mode = nav.getByRole('button', { name: '按用途分类' });
        await mode.click();
        await nav.getByRole('button', { name: '筛选组件', exact: true }).click();
        const input = nav.getByRole('textbox', { name: '筛选组件' });
        await input.fill('Alert');
        await nav.getByRole('link', { name: 'Alert 警告提示' }).click();
        await expect(page).toHaveURL(/\/components\/rc-alert\/?$/);
        if (width < 1280) {
            await expect(nav).toBeHidden();
            await page.getByRole('button', { name: '导航', exact: true }).click();
        }
        await expect(mode).toHaveAttribute('aria-pressed', 'true');
        await expect(input).toHaveValue('Alert');
        await expect(nav.getByRole('link', { name: 'Alert 警告提示' })).toHaveAttribute('aria-current', 'page');
    });
}

test('Stability report keeps maturity names on one line without widening the document', { tag: ['@website', '@site-layout'] }, async ({ page, previewOrigin }) => {
    await openSite(page, previewOrigin, { path: '/guides/stability-report', heading: '组件稳定性审计' },
        { designSystem: 'crab', colorMode: 'light' });
    const stages = article(page).locator('tbody tr td:nth-child(2)');
    await expect(stages.first()).toBeVisible();
    for (const width of [1280, 768, 390]) {
        await page.setViewportSize({ width, height: 850 });
        const split = await stages.evaluateAll(cells => cells.filter(cell => {
            const range = cell.ownerDocument.createRange();
            range.selectNodeContents(cell);
            return range.getClientRects().length > 1 || cell.scrollWidth > cell.clientWidth;
        }).map(cell => cell.textContent));
        expect([...new Set(split)], 'Stage names at ' + width + 'px').toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
});
