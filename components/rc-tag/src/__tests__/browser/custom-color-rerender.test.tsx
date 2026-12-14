import { describe, expect, it } from '@crab-dev/wake/test';
import { renderComponent } from "@crab-dev/wake/test/dom";
import type { CSSProperties } from "@crab-dev/aot-dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
import Tag from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';

async function settleColor() {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    for (const animation of document.getAnimations()) {
        if (animation.effect?.getComputedTiming().iterations !== Infinity) animation.finish();
    }
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

it('keeps the outlines of status labels quieter than their text in both themes', async () => {
    const Fixture = ({ dark }: { dark: boolean }) => <>
        <style>{compiledCss}</style>
        <ConfigProvider colorMode={dark ? 'dark' : 'light'}>
            {(['success', 'warning', 'error'] as const).map(color =>
                <Tag key={color} data-status-label="" color={color}>{color}</Tag>)}
        </ConfigProvider>
    </>;
    const view = await renderComponent(Fixture, { dark: false });
    const ctx = document.createElement('canvas').getContext('2d')!;
    function channels(color: string) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        return Array.from(ctx.getImageData(0, 0, 1, 1).data);
    }
    for (const dark of [false, true]) {
        await view.updateProps({ dark });
        await settleColor();
        const labels = view.container.querySelectorAll<HTMLElement>('[data-status-label]');
        expect(labels.length).toBe(3);
        for (const label of labels) {
            const style = getComputedStyle(label);
            const bg = channels(style.backgroundColor);
            const distance = (color: string) => Math.hypot(...channels(color).map((v, i) => v - bg[i]!));
            expect(distance(style.borderTopColor)).toBeGreaterThan(0);
            expect(distance(style.borderTopColor)).toBeLessThan(distance(style.color) * 0.7);
        }
    }
});

describe('custom Tag color rerenders with published CSS and browser CSSOM', () => {
    for (const designSystem of ['crab'] as const) {
        for (const colorMode of ['light', 'dark'] as const) {
            it(`updates variable borders to transparent on the retained element (${designSystem}/${colorMode})`, async () => {
                const Fixture = ({ color, label, style, bordered = true }: { color: string; label: string; style?: CSSProperties; bordered?: boolean }) => <>
                    <style>{compiledCss}</style>
                    <ConfigProvider designSystem={designSystem} colorMode={colorMode}>
                        <div style={{ '--tag-background': '#246' } as CSSProperties}>
                            <Tag data-custom-color color={color} style={style} bordered={bordered}>{label}</Tag>
                        </div>
                    </ConfigProvider>
                </>;
                const view = await renderComponent(Fixture, { color: '#722ed1', label: 'Purple' });
                const tag = view.container.querySelector<HTMLElement>('[data-custom-color]')!;
                const observe = async (label: string) => {
                    await settleColor();
                    expect(view.container.querySelector('[data-custom-color]')).toBe(tag);
                    expect(tag.textContent).toBe(label);
                    const computed = getComputedStyle(tag);
                    return {
                        label,
                        inlineForeground: tag.style.color,
                        inlineBackground: tag.style.backgroundColor,
                        inlineBorder: tag.style.borderColor,
                        foreground: computed.color,
                        background: computed.backgroundColor,
                        borders: [computed.borderTopColor, computed.borderRightColor, computed.borderBottomColor, computed.borderLeftColor],
                    };
                };
                expect(await observe('Purple')).toEqual({ label: 'Purple', inlineForeground: 'white', inlineBackground: 'rgb(114, 46, 209)', inlineBorder: 'rgb(114, 46, 209)', foreground: 'rgb(255, 255, 255)', background: 'rgb(114, 46, 209)', borders: Array(4).fill('rgb(114, 46, 209)') });

                await view.updateProps({ color: '#1677ff', label: 'Blue' });
                expect(await observe('Blue')).toEqual({ label: 'Blue', inlineForeground: 'black', inlineBackground: 'rgb(22, 119, 255)', inlineBorder: 'rgb(22, 119, 255)', foreground: 'rgb(0, 0, 0)', background: 'rgb(22, 119, 255)', borders: Array(4).fill('rgb(22, 119, 255)') });

                await view.updateProps({ color: '#1677ff', label: 'Explicit', style: { color: 'navy' } });
                expect((await observe('Explicit')).foreground).toBe('rgb(0, 0, 128)');

                await view.updateProps({ color: 'var(--tag-background)', label: 'CSS pair', style: { color: 'ivory' } });
                expect(await observe('CSS pair')).toEqual({ label: 'CSS pair', inlineForeground: 'ivory', inlineBackground: 'var(--tag-background)', inlineBorder: 'var(--tag-background)', foreground: 'rgb(255, 255, 240)', background: 'rgb(34, 68, 102)', borders: Array(4).fill('rgb(34, 68, 102)') });

                // This is the exact transition that failed in the DOM suite.
                // Both inline CSSOM and all computed physical borders must
                // change on the same host node; no remount can hide stale style.
                await view.updateProps({ color: '#1238', label: 'Alpha pair', style: { color: 'white' }, bordered: false });
                expect(await observe('Alpha pair')).toEqual({ label: 'Alpha pair', inlineForeground: 'white', inlineBackground: 'rgba(17, 34, 51, 0.533)', inlineBorder: 'transparent', foreground: 'rgb(255, 255, 255)', background: 'rgba(17, 34, 51, 0.533)', borders: Array(4).fill('rgba(0, 0, 0, 0)') });
                expect(tag.getBoundingClientRect().height).toBeGreaterThan(0);
                expect(getComputedStyle(tag).borderTopWidth).toBe('1px');

                await view.updateProps({ color: 'var(--tag-background)', label: 'Restored border', style: { color: 'ivory' } });
                expect((await observe('Restored border')).borders).toEqual(Array(4).fill('rgb(34, 68, 102)'));

                await view.updateProps({ color: 'primary', label: 'Preset' });
                await settleColor();
                expect(view.container.querySelector('[data-custom-color]')).toBe(tag);
                expect({ color: tag.style.color, backgroundColor: tag.style.backgroundColor, borderColor: tag.style.borderColor }).toEqual({ color: '', backgroundColor: '', borderColor: '' });
            });
        }
    }
});
