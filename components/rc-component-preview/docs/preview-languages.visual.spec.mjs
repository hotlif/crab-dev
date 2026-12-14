import { test, expect, configurations, openDemo, readVisualSpec, captureVisual } from '../../../test/visual/component-fixture.mjs';
import { sourceToggle, revealActions, highlightedSource } from './preview-visual-support.mjs';

const spec = await readVisualSpec(import.meta.url);
for (const config of configurations) {
    test(`${config.designSystem} ${config.colorMode} source languages and compatibility`, { tag: ['@rc-component-preview', '@boundary'] }, async ({ page, previewOrigin, browserName }, info) => {
        await openDemo(page, previewOrigin, 'rc-component-preview', spec.demo, config);
        const scene = page.getByRole('region', { name: 'ComponentPreview visual matrix' });
        const draft = scene.getByRole('textbox');
        await draft.fill('Retained across source languages');
        const editor = await draft.elementHandle();
        const requests = [];
        page.on('request', request => { if (/\.(?:js|mjs)(?:\?|$)/.test(request.url())) requests.push(request.url()); });
        await revealActions(scene);
        await sourceToggle(scene).click();
        await highlightedSource(scene);
        expect(requests.length, 'Cold TSX only loads the source renderer').toBeLessThan(10);
        await info.attach('cold-tsx-script-requests', { body: JSON.stringify(requests), contentType: 'application/json' });

        const code = scene.locator('pre > code');
        for (const [language, token] of [
            ['javascript', 'export'], ['js', 'export'], ['typescript', 'string'], ['ts', 'string'],
            ['css', null], ['json', null], ['python', null], ['ruby', null],
            ['text', null], ['unknown-language', null], ['tsx', 'export'],
        ]) {
            await scene.getByLabel('源码语言').selectOption(language);
            await expect(code).toContainText(language === 'tsx' ? '保存草稿' : language === 'css' ? 'padding' : 'Retained draft');
            await expect(scene.locator('[data-source-language]')).toHaveAttribute('data-source-language', language);
            await expect(code).not.toHaveAttribute('aria-busy', 'true');
            if (token) await expect(code.locator('[data-token]').filter({ hasText: new RegExp(`^${token}$`) }).first()).toBeVisible();
            else await expect(code.locator('span')).toHaveCount(0);
            await expect(draft).toHaveValue('Retained across source languages');
            expect(await editor.evaluate(node => node.isConnected)).toBe(true);
            await captureVisual(scene, `${config.designSystem}-${config.colorMode}-${language}.png`, info, browserName);
        }
        await draft.focus();
        await page.evaluate(config => globalThis.postMessage({ type: 'crab:preview-config', ...config }, globalThis.location.origin), {
            designSystem: 'crab',
            colorMode: config.colorMode === 'dark' ? 'light' : 'dark',
        });
        await expect(draft).toBeFocused();
        await expect(draft).toHaveValue('Retained across source languages');
    });
}
