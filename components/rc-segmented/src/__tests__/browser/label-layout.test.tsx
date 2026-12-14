import { describe, expect, it } from '@crab-dev/wake/test';
import { fireEvent, renderComponent } from "@crab-dev/wake/test/dom";
import ConfigProvider from '@crab-dev/rc-config-provider';
// Layout-only exception: use published ESM and extracted application CSS, not
// the DOM suite's css() mock or a replacement for the component's spacing.
import Segmented from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';

const settleLayout = async () => {
    await document.fonts.ready;
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    // This suite measures final geometry; natural playback is checked separately.
    for (const animation of document.getAnimations()) {
        if (animation.effect?.getTiming().iterations !== Infinity) animation.finish();
    }
};

function group(container: HTMLElement): HTMLElement {
    const root = container.querySelector<HTMLElement>('[role="radiogroup"]');
    if (!root) throw new Error('Missing segmented group');
    return root;
}

function dimensions(root: HTMLElement) {
    return [root, ...root.querySelectorAll('label')].map(element => element.getBoundingClientRect().width);
}

function expectCenteredLabels(root: HTMLElement, requireCompleteText: boolean) {
    const segments = Array.from(root.querySelectorAll<HTMLLabelElement>('label'));
    const widths = segments.map(segment => segment.getBoundingClientRect().width);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    for (const segment of segments) {
        // Only the direct text slot; graphic layers inherit aria-hidden from
        // their parent and must not be measured as visible label text.
        const text = segment.querySelector<HTMLElement>('[data-segment-label]');
        if (!text) throw new Error('Missing segment label');
        const textBounds = text.getBoundingClientRect();
        const segmentBounds = segment.getBoundingClientRect();
        expect(textBounds.width).toBeGreaterThan(0);
        if (requireCompleteText) {
            // Actual browser overflow measurement, not a string/style assertion.
            expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
            const range = document.createRange();
            range.selectNodeContents(text);
            const glyphBounds = range.getBoundingClientRect();
            expect(glyphBounds.left).toBeGreaterThanOrEqual(textBounds.left - 1);
            expect(glyphBounds.right).toBeLessThanOrEqual(textBounds.right + 1);
        }
        const centerDelta = (textBounds.left + textBounds.right - segmentBounds.left - segmentBounds.right) / 2;
        expect(Math.abs(centerDelta)).toBeLessThanOrEqual(0.75);
        const indicator = segment.querySelector<HTMLElement>('[data-selection-indicator]');
        expect(indicator?.getBoundingClientRect().width ?? 0).toBe(0);
    }
}

describe('Segmented real CSS text layout', () => {
    for (const designSystem of ['crab'] as const) {
        for (const colorMode of ['light', 'dark'] as const) {
            for (const direction of ['ltr', 'rtl'] as const) {
                for (const size of ['small', 'medium', 'large'] as const) {
                    it(`centers text in every selection state (${designSystem}/${colorMode}/${direction}/${size})`, async () => {
                        const Fixture = ({ block, width = 320 }: { block: boolean; width?: number }) => <>
                            <style>{compiledCss}</style>
                            <ConfigProvider designSystem={designSystem} colorMode={colorMode} direction={direction}>
                                <div style={() => ({ width: width + "px" })}>
                                    <Segmented block={block} size={size} options={['日', '周', '月', '年']} />
                                </div>
                            </ConfigProvider>
                        </>;
                        const view = await renderComponent(Fixture, { block: false });
                        await settleLayout();
                        const root = group(view.container);
                        const before = dimensions(root);
                        expectCenteredLabels(root, true);
                        const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('input'));
                        for (const index of [1, 2, 0]) {
                            await fireEvent.click(inputs[index]);
                            await settleLayout();
                            expect(inputs[index].checked).toBe(true);
                            dimensions(root).forEach((width, item) => expect(width).toBeCloseTo(before[item], 1));
                            expectCenteredLabels(root, true);
                        }

                        await view.updateProps({ block: true });
                        await settleLayout();
                        expect(group(view.container).getBoundingClientRect().width).toBeCloseTo(320, 1);
                        expectCenteredLabels(group(view.container), true);

                        await view.updateProps({ block: true, width: 240 });
                        await settleLayout();
                        expect(group(view.container).getBoundingClientRect().width).toBeCloseTo(240, 1);
                        expectCenteredLabels(group(view.container), true);
                        expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
                    });
                }
            }
        }
    }
});

it('separates the dark track from black and gives short text room at both ends', async () => {
    const Fixture = () => <>
        <style>{compiledCss}</style>
        <ConfigProvider colorMode="dark">
            <Segmented size="small" options={['概览', '活动']} />
        </ConfigProvider>
    </>;
    const view = await renderComponent(Fixture, {});
    await settleLayout();
    const root = group(view.container);
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.fillStyle = getComputedStyle(root).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    expect(r).toBeGreaterThanOrEqual(12);
    expect(g).toBe(r);
    expect(b).toBe(r);
    for (const segment of root.querySelectorAll('label')) {
        const text = segment.querySelector('[data-segment-label]')!.getBoundingClientRect();
        const box = segment.getBoundingClientRect();
        expect(Math.min(text.left - box.left, box.right - text.right)).toBeGreaterThanOrEqual(12);
    }
});
