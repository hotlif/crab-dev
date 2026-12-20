import { describe, expect, it } from '@crab-dev/wake/test';
import { render } from '@crab-dev/wake/test/dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Progress from '../../../esm/index.mjs';
import compiledCss from '../../../.cache/browser-css.json';

describe('Progress published styles', () => {
    for (const dir of ['ltr', 'rtl'] as const) {
        it('keeps the unknown work indicator inside the rail throughout its sweep in ' + dir, async () => {
            const { container } = await render(<>
                <style>{compiledCss}</style>
                <div dir={dir} style={{ width: '240px' }}>
                    <Progress label="准备导出" />
                </div>
            </>);
            const rail = container.querySelector<HTMLElement>('[role="progressbar"] > span')!;
            const fill = rail.firstElementChild!;
            const track = rail.getBoundingClientRect();
            expect(track.width).toBe(240);
            const [animation] = fill.getAnimations();
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
                expect(animation).toBeUndefined();
                expect(getComputedStyle(fill).backgroundImage).toContain('repeating-linear-gradient');
                expect(fill.getBoundingClientRect().width).toBe(track.width);
                return;
            }
            expect(animation).toBeTruthy();
            animation!.pause();
            const duration = Number(animation!.effect!.getTiming().duration);
            const positions = [0, 0.5, 1].map(t => {
                animation!.currentTime = t * duration;
                const rect = fill.getBoundingClientRect();
                // Fractional CSS widths snap to 1/64px before translation.
                expect(rect.left).toBeGreaterThanOrEqual(track.left - 0.1);
                expect(rect.right).toBeLessThanOrEqual(track.right + 0.1);
                return rect.left;
            });
            expect(Math.abs(positions[2]! - positions[0]!)).toBeGreaterThan(track.width / 2);
        });
    }

    for (const colorMode of ['light', 'dark'] as const) {
        it('paints distinct statuses, equal sectors, and readable captions in ' + colorMode, async () => {
            const { container } = await render(<>
                <style>{compiledCss}</style>
                <ConfigProvider colorMode={colorMode} size="small">
                    <div style={{ width: '120px' }}>
                        <Progress label="备份" steps={8} value={40} showText={false} />
                        <Progress label="上传" value={20} status="warning" size="large" />
                        <Progress label="下载" value={70} status="error" format={() => '等待重新连接服务器'} />
                        <Progress label="导出" value={100} status="success" />
                        <Progress label="校对" variant="circle" steps={12} value={25} />
                        <Progress label="归档" variant="circle" value={80} format={() => '已归档 80 份文档'} />
                    </div>
                </ConfigProvider>
            </>);
            const bars = Array.from(container.querySelectorAll<HTMLElement>('[role="progressbar"]'));
            for (const bar of bars) expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
            const fills = bars.slice(0, 4).map(bar => bar.querySelector('span > span')!);
            const colors = fills.map(fill => getComputedStyle(fill).backgroundColor);
            expect(new Set(colors).size).toBe(4);
            const rail = fills[0]!.parentElement!;
            expect(getComputedStyle(rail).maskImage).toContain('linear-gradient');
            expect(fills[0]!.getBoundingClientRect().width).toBe(48);
            expect(rail.getBoundingClientRect().height).toBe(4);
            expect(fills[1]!.getBoundingClientRect().height).toBe(8);
            const svg = bars[4]!.querySelector('svg')!;
            expect(svg.getBoundingClientRect().width).toBe(64);
            expect(svg.getBoundingClientRect().height).toBe(64);
            expect(getComputedStyle(svg).maskImage).toContain('conic-gradient');
            const arc = svg.querySelector('circle:last-child')!;
            expect(arc.getAttribute('pathLength')).toBe('100');
            expect(getComputedStyle(arc).strokeDashoffset).toBe('75px');
            expect(getComputedStyle(arc).fill).toBe('none');
            const caption = bars[5]!.querySelector('span')!.getBoundingClientRect();
            expect(caption.top).toBeGreaterThanOrEqual(bars[5]!.querySelector('svg')!.getBoundingClientRect().bottom);
        });
    }
});

it('preserves a visible arc and the selected dimensions before CSS arrives', async () => {
    const { container } = await render(<Progress label="归档" size="large" variant="circle" value={70} />);
    const ring = container.querySelector('svg')!;
    const arc = ring.querySelector('circle:last-child')!;
    expect(getComputedStyle(arc).fill).toBe('none');
    expect(getComputedStyle(arc).stroke).toBe(getComputedStyle(ring).color);
    expect(ring.getBoundingClientRect().width).toBe(136);
    expect(ring.getBoundingClientRect().height).toBe(136);
    expect(getComputedStyle(ring.querySelector('circle')!).strokeOpacity).toBe('0.2');
});
