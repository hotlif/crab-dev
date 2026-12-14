import { test, expect, configurations, openDemo, readVisualSpec, captureVisual, settleFiniteAnimations, environmentCases, applyEnvironment } from '../../../test/visual/component-fixture.mjs';
import { sourceToggle, revealActions, highlightedSource, assertSourceContrast, focusSourceWithKeyboard, assertToolbarReachable, inspectSourceScroll } from './preview-visual-support.mjs';
const spec = await readVisualSpec(import.meta.url);

test('preview actions fade and rise on hover, and stay still with reduced motion', { tag: ['@rc-component-preview', '@motion'] }, async ({ page, previewOrigin }) => {
    await openDemo(page, previewOrigin, 'rc-component-preview', spec.demo, configurations[0]);
    const scene = page.getByRole('region', { name: 'ComponentPreview visual matrix' });
    const actions = scene.getByRole('group', { name: '预览操作' });
    const draft = scene.getByRole('textbox');
    await page.mouse.move(0, 0);
    await expect(actions).toHaveCSS('opacity', '0');
    await settleFiniteAnimations(page);
    const hidden = await actions.boundingBox();
    const transitions = await actions.evaluateHandle(node => {
        const properties = [];
        node.addEventListener('transitionrun', event => {
            if (event.target === node) properties.push(event.propertyName);
        });
        return properties;
    });
    await draft.hover();
    await expect(actions).toHaveCSS('opacity', '1');
    await settleFiniteAnimations(page);
    const visible = await actions.boundingBox();
    expect(hidden.y - visible.y).toBeGreaterThanOrEqual(3);
    expect(hidden.y - visible.y).toBeLessThanOrEqual(8);
    await page.mouse.move(0, 0);
    await expect(actions).toHaveCSS('opacity', '0');
    await settleFiniteAnimations(page);
    expect((await actions.boundingBox()).y).toBeCloseTo(hidden.y, 1);
    expect((await transitions.jsonValue()).sort()).toEqual(['opacity', 'opacity', 'translate', 'translate']);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await draft.hover();
    await expect(actions).toHaveCSS('opacity', '1');
    expect((await actions.boundingBox()).y).toBeCloseTo(visible.y, 1);
    await page.mouse.move(0, 0);
    await expect(actions).toHaveCSS('opacity', '0');
    expect((await actions.boundingBox()).y).toBeCloseTo(visible.y, 1);
    expect(await transitions.jsonValue()).toHaveLength(4);
});

test('preview icons stay centered below the example and appear on hover or keyboard focus', { tag: ['@rc-component-preview', '@boundary'] }, async ({ page, previewOrigin }) => {
    await openDemo(page, previewOrigin, 'rc-component-preview', spec.demo, configurations[0]);
    const scene = page.getByRole('region', { name: 'ComponentPreview visual matrix' });
    const card = scene.getByRole('article');
    const actions = scene.getByRole('group', { name: '预览操作' });
    const draft = scene.getByRole('textbox');
    for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 840 });
        await page.mouse.move(0, 0);
        await expect(actions).toHaveCSS('opacity', '0');
        await expect(actions).toHaveCSS('pointer-events', 'none');
        const before = await card.boundingBox();
        await draft.hover();
        await expect(actions).toHaveCSS('opacity', '1');
        const tools = await actions.boundingBox();
        const input = await draft.boundingBox();
        expect(tools.x + tools.width / 2).toBeCloseTo(before.x + before.width / 2, 0);
        expect(tools.y).toBeGreaterThanOrEqual(input.y + input.height);
        expect(before.y + before.height - tools.y - tools.height).toBeLessThanOrEqual(12);
        await expect(actions.locator('svg')).toHaveCount(3);
        expect((await card.boundingBox()).height).toBe(before.height);
        await actions.getByRole('button').first().click();
        await page.mouse.move(0, 0);
        await expect(actions).toHaveCSS('opacity', '0');
    }
    await draft.focus();
    await page.keyboard.press('Tab');
    await expect(actions.getByRole('button').first()).toBeFocused();
    await expect(actions).toHaveCSS('opacity', '1');
});

test('theme and code palette changes retain the draft and active editor', { tag: ['@rc-component-preview', '@boundary'] }, async ({ page, previewOrigin }, info) => {
    const root = await openDemo(page, previewOrigin, 'rc-component-preview', spec.demo, configurations[0]);
    const scene = root.getByRole('region', { name: 'ComponentPreview visual matrix' });
    const input = scene.getByRole('textbox');
    await input.fill('Edited draft survives every theme');
    await revealActions(scene);
    await sourceToggle(scene).click();
    const code = await highlightedSource(scene);
    const inputInstance = await input.elementHandle();
    const sourceInstance = await code.elementHandle();
    for (const config of configurations) {
        await input.focus();
        await page.evaluate(config => globalThis.postMessage({ type: 'crab:preview-config', ...config }, globalThis.location.origin), config);
        await expect(root).toHaveAttribute('data-crab-design', config.designSystem);
        await expect(root).toHaveAttribute('data-theme', config.colorMode);
        await expect(input).toBeFocused();
        for (const palette of ['light', 'dark']) {
            await scene.getByLabel('源码配色').selectOption(palette);
            await highlightedSource(scene);
            await assertSourceContrast(scene, info);
            expect(await inputInstance.evaluate(node => node.isConnected)).toBe(true);
            expect(await sourceInstance.evaluate(node => node.isConnected)).toBe(true);
            await expect(input).toHaveValue('Edited draft survives every theme');
        }
    }
});

for (const config of configurations) for (const density of spec.densities) for (const state of spec.states.filter(state => state !== 'loading')) {
    const cross = spec.crossEngine.densities.includes(density) && spec.crossEngine.states.includes(state);
    test(`${config.designSystem} ${config.colorMode} ${density} ${state}`, { tag: ['@rc-component-preview', '@matrix', ...(!cross ? ['@chromium-only'] : [])], annotation: { type: 'matrix', description: JSON.stringify({ ...config, size: 'medium', density, state }) } }, async ({ page, previewOrigin, browserName }, info) => {
        await openDemo(page, previewOrigin, 'rc-component-preview', spec.demo, { ...config, density });
        const scene = page.getByRole('region', { name: 'ComponentPreview visual matrix' });
        const source = sourceToggle(scene);
        if (['dark-source', 'dark-source-focus'].includes(state)) await scene.getByLabel('源码配色').selectOption('dark');
        if (['expanded', 'dark-source', 'source-focus', 'dark-source-focus'].includes(state)) {
            await revealActions(scene);
            await source.click();
            await expect(source).toHaveAttribute('aria-expanded', 'true');
            await highlightedSource(scene);
            await assertSourceContrast(scene, info);
        }
        if (['source-focus', 'dark-source-focus'].includes(state)) await focusSourceWithKeyboard(scene, page);
        if (state === 'copy-error') await scene.getByLabel('拒绝复制').check();
        if (state.startsWith('copy-')) {
            await revealActions(scene);
            await scene.getByRole('button', { name: '复制代码', exact: true }).click();
            await expect(scene.getByLabel('操作结果')).toContainText(state === 'copy-error' ? 'Copy failed' : 'Copy succeeded');
        }
        if (state === 'external') {
            await revealActions(scene);
            await scene.getByRole('button', { name: '在新窗口打开', exact: true }).click();
            await expect(scene.getByLabel('操作结果')).toContainText('https://example.com/workspace');
        }
        if (state === 'focus-visible') {
            await scene.getByRole('textbox').focus();
            await page.keyboard.press('Tab');
            await expect(scene.getByRole('button', { name: '复制代码', exact: true })).toBeFocused();
        }
        await settleFiniteAnimations(page);
        await captureVisual(scene, `${config.designSystem}-${config.colorMode}-${density}-${state}.png`, info, browserName);
    });
}
for (const config of configurations) for (const environment of environmentCases) {
    test.describe(`preview ${config.designSystem} ${config.colorMode} ${environment.id}`, () => {
        test.use({ hasTouch: environment.hasTouch ?? false });
        test('preview environment and source draft', { tag: ['@rc-component-preview', '@environment', '@chromium-only'], annotation: { type: 'environment', description: JSON.stringify({ ...config, id: environment.id }) } }, async ({ page, previewOrigin, browserName }, info) => {
            await applyEnvironment(page, environment);
            const root = await openDemo(page, previewOrigin, 'rc-component-preview', spec.demo, { ...config, ...environment.config });
            const scene = root.getByRole('region', { name: 'ComponentPreview visual matrix' });
            const input = scene.getByRole('textbox'); await input.fill('Draft remains while source is expanded');
            const source = sourceToggle(scene);
            if (environment.hasTouch) {
                await expect(scene.getByRole('group')).toHaveCSS('opacity', '1');
                await source.tap();
            } else {
                await revealActions(scene);
                await source.click();
            }
            await highlightedSource(scene);
            await expect(input).toHaveValue('Draft remains while source is expanded');
            await assertToolbarReachable(scene, page, info);
            await inspectSourceScroll(scene, page, info, { touch: environment.hasTouch });
            expect(await scene.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
            await settleFiniteAnimations(page);
            await captureVisual(scene, `${config.designSystem}-${config.colorMode}-${environment.id}.png`, info, browserName);
            if (!environment.hasTouch) await revealActions(scene);
            const activate = action => environment.hasTouch ? action.tap() : action.click();
            await activate(scene.getByRole('button', { name: /^(复制代码|Copy code)$/ }));
            await expect(scene.getByLabel('操作结果')).toContainText('Copy succeeded');
            await activate(scene.getByRole('button', { name: /^(在新窗口打开|Open in new window)$/ }));
            await expect(scene.getByLabel('操作结果')).toContainText('https://example.com/workspace');
            await activate(source);
            await expect(source).toHaveAttribute('aria-expanded', 'false');
            await expect(input).toHaveValue('Draft remains while source is expanded');
        });
    });
}
