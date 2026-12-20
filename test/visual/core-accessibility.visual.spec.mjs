import axe from 'axe-core';
import { core } from '../ui-regression/core.mjs';
import { configurations, expect, openDemo, settleFiniteAnimations, test } from './component-fixture.mjs';
import { measureTextContrast } from './text-contrast.mjs';

test('accessibility checks detect unnamed controls only inside the demo', async ({ page }) => {
    await page.setContent(`
        <style>button { min-width: 44px; min-height: 44px; }</style>
        <button></button>
        <main><button></button></main>
    `);
    const root = page.locator('main');
    const result = await scan(root);
    expect(result.violations.find(rule => rule.id === 'button-name')?.nodes).toHaveLength(1);
    await root.getByRole('button').evaluate(button => { button.textContent = 'Save'; });
    expect((await scan(root)).violations).toEqual([]);
});

// Limit checks to the demo itself. The surrounding workbench has separate navigation tests.
async function scan(root) {
    const page = root.page();
    if (!await page.evaluate(() => Boolean(globalThis.axe))) {
        await page.addScriptTag({ content: axe.source });
    }
    return root.evaluate(async node => {
        const { passes, violations, incomplete } = await globalThis.axe.run(node, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        });
        return { passed: passes.map(rule => rule.id), violations, incomplete };
    });
}

const profiles = [
    { name: 'desktop', width: 1280, config: { size: 'medium', density: 'standard' } },
    { name: 'narrow', width: 320, config: { size: 'small', density: 'compact' } },
    {
        name: 'rtl-brand', width: 320, reduce: true,
        config: { size: 'large', density: 'comfortable', direction: 'rtl', locale: 'en-US', brandColor: '#1677ff' },
    },
];

for (const scenario of core) for (const theme of configurations) for (const profile of profiles) {
    const { slug, demo } = scenario;
    test([slug, demo, theme.designSystem, theme.colorMode, profile.name].join(' '),
        { tag: ['@core-accessibility', '@' + slug] }, async ({ page, previewOrigin }, info) => {
            await page.setViewportSize({ width: profile.width, height: 800 });
            if (profile.reduce) await page.emulateMedia({ reducedMotion: 'reduce' });
            const config = { ...theme, ...profile.config };
            const root = await openDemo(page, previewOrigin, slug, demo + '.demo.tsx', config);
            if (config.direction) await expect(root).toHaveAttribute('dir', config.direction);
            if (config.locale) await expect(root).toHaveAttribute('lang', config.locale);
            if (config.brandColor) await expect(root).toHaveAttribute('data-crab-brand', /.+/);

            const audit = await scan(root);
            const contrast = await root.evaluate(measureTextContrast);
            await info.attach('accessibility', { body: JSON.stringify({ config, audit, contrast }), contentType: 'application/json' });
            expect(audit.passed.length, 'The audit must reach the demo').toBeGreaterThan(0);
            expect(audit.violations).toEqual([]);
            expect(contrast.failures).toEqual([]);
            await scenario.run(page, root);
            await settleFiniteAnimations(page);
            const widths = await root.evaluate(node => [node, node.ownerDocument.documentElement]
                .map(element => element.scrollWidth - element.clientWidth));
            expect(Math.max(...widths), 'Content overflows the demo or document').toBeLessThanOrEqual(1);
            await info.attach('demo', { body: await root.screenshot({ animations: 'allow' }), contentType: 'image/png' });
        });
}
