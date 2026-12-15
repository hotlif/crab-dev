import { createPortal, flushSync } from '@crab-dev/aot-dom';
import { describe, expect, it } from '@crab-dev/wake/test';
import { render } from '@crab-dev/wake/test/dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Button from '@crab-dev/rc-button';
import Dialog, { useConfirm } from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';

// The native dialog also owns the fixed backdrop. Measure the painted panel.
function panelIn(root: HTMLElement) {
    return root.querySelector<HTMLDivElement>('dialog[open] > div:last-of-type')!;
}

describe('Dialog published layout', () => {
    for (const colorMode of ['light', 'dark'] as const) {
        it('emphasizes only the confirmation action in ' + colorMode + ' mode', async () => {
            const { container } = await render(<>
                <style>{compiledCss}</style>
                <ConfigProvider colorMode={colorMode}>
                    <Button appearance="primary" data-reference="primary">Publish</Button>
                    <span data-reference="secondary" style={{ color: 'var(--token-semantic-color-text-secondary)' }}>Secondary</span>
                    <Dialog defaultOpen title="Publish?"><input aria-label="Title" /></Dialog>
                </ConfigProvider>
            </>);
            // Move focus off the close button before comparing resting styles.
            container.querySelector('input')!.focus();
            const styleOf = (selector: string) => getComputedStyle(container.querySelector(selector)!);
            const confirm = styleOf('[data-dialog-action="confirm"]');
            const cancel = styleOf('[data-dialog-action="cancel"]');
            const close = styleOf('dialog button[aria-label]');
            const primary = styleOf('[data-reference="primary"]');
            const secondary = styleOf('[data-reference="secondary"]');
            expect(confirm.backgroundColor).toBe(primary.backgroundColor);
            expect(confirm.color).toBe(primary.color);
            for (const action of [cancel, close]) {
                expect(action.color).toBe(secondary.color);
                expect(action.backgroundColor).toBe('rgba(0, 0, 0, 0)');
                if (action.borderTopWidth !== '0px') expect(action.borderTopColor).toBe('rgba(0, 0, 0, 0)');
                expect(action.backgroundColor).not.toBe(confirm.backgroundColor);
            }
        });
    }

    for (const [name, style, width, height] of [
        ['short confirmation', {}, 440, 220],
        ['a custom theme', { '--dialog-root-min-width': '384px', '--dialog-root-min-height': '280px' }, 384, 280],
        ['width only', { width: '360px' }, 360, 220],
        ['height only', { height: '310px' }, 440, 310],
        ['both smaller than the defaults', { width: '320px', height: '180px' }, 320, 180],
    ] as const) {
        it('sizes a dialog with ' + name, async () => {
            const { container } = await render(<>
                <style>{compiledCss}</style>
                <Dialog defaultOpen title="发布项目周报？" style={style}>发布后，团队成员可以查看这份周报。</Dialog>
            </>);
            const panel = panelIn(container);
            expect(panel.offsetWidth).toBe(width);
            expect(panel.offsetHeight).toBe(height);
            expect(panel.scrollWidth).toBe(panel.clientWidth);
        });
    }

    it('uses the same defaults for useConfirm and respects its custom dimensions', async () => {
        let confirm!: ReturnType<typeof useConfirm>[1];
        function Host() {
            const [holder, request] = useConfirm();
            confirm = request;
            return <><style>{compiledCss}</style>{holder}</>;
        }
        const { container } = await render(<Host />);
        flushSync(() => { void confirm({ title: 'Continue?' }); });
        expect(panelIn(container).offsetWidth).toBe(440);
        expect(panelIn(container).offsetHeight).toBe(220);
        flushSync(() => { void confirm({ title: 'Continue?', style: { width: '340px', height: '200px' } }); });
        expect(panelIn(container).offsetWidth).toBe(340);
        expect(panelIn(container).offsetHeight).toBe(200);
    });

    it('grows for longer content before scrolling', async () => {
        const { container } = await render(<>
            <style>{compiledCss}</style>
            <Dialog defaultOpen title="Preview"><div style={{ height: '190px' }}>Preview body</div></Dialog>
        </>);
        const panel = panelIn(container);
        expect(panel.offsetHeight).toBeGreaterThan(220);
        expect(panel.scrollHeight).toBe(panel.clientHeight);
    });

    it('fits a short, narrow viewport and keeps the last action reachable', async () => {
        const frame = document.createElement('iframe');
        frame.width = '320';
        frame.height = '220';
        document.body.append(frame);
        try {
            const doc = frame.contentDocument!;
            const view = await render(createPortal(<>
                <style>{compiledCss}</style>
                <Dialog defaultOpen title="Publish?">{'LongDescription'.repeat(80)}</Dialog>
            </>, doc.body));
            const panel = panelIn(doc.body);
            for (const animation of panel.getAnimations()) animation.finish();
            const rect = panel.getBoundingClientRect();
            expect(rect.left).toBe(16);
            expect(rect.top).toBe(16);
            expect(rect.right).toBe(304);
            expect(rect.bottom).toBe(204);
            expect(panel.scrollWidth).toBe(panel.clientWidth);
            expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
            panel.scrollTop = panel.scrollHeight;
            const action = panel.querySelector('button[data-dialog-action="confirm"]')!.getBoundingClientRect();
            expect(action.top).toBeGreaterThanOrEqual(rect.top);
            expect(action.bottom).toBeLessThanOrEqual(rect.bottom);
            // The documentation site reserves a scrollbar gutter even while scroll is locked.
            doc.documentElement.style.scrollbarGutter = 'stable';
            const available = doc.documentElement.getBoundingClientRect().width;
            const inset = panel.getBoundingClientRect();
            expect(inset.left).toBe(16);
            expect(inset.right).toBe(available - 16);
            const dialog = doc.querySelector('dialog')!;
            dialog.style.setProperty('--dialog-root-top', '40px');
            dialog.style.height = '480px';
            dialog.style.width = '640px';
            const anchored = panel.getBoundingClientRect();
            expect(anchored.left).toBe(16);
            expect(anchored.right).toBe(available - 16);
            expect(anchored.top).toBe(40);
            expect(anchored.bottom).toBe(204);
            await view.unmount();
        } finally {
            frame.remove();
        }
    });
});
