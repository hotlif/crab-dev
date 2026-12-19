import { describe, expect, it } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import Spin from '../spin.js';
import SpinIndicator from '../indicator.js';
import ExpressiveSpinIndicator from '../expressiveIndicator.js';
import type { SpinSize } from '../types.js';

describe('Spin indicator reuse', () => {
    it('keeps both decorative variants out of a busy host’s live regions', async () => {
        const ring = { current: null as SVGSVGElement | null };
        const shape = { current: null as HTMLSpanElement | null };
        const { container, unmount } = await render(<>
            <button aria-busy="true"><SpinIndicator ref={ring} size="small" />保存</button>
            <button aria-busy="true"><ExpressiveSpinIndicator ref={shape} size="large" />提交</button>
        </>);
        expect(container.querySelector('[role="status"], [aria-live]')).toBeNull();
        expect(ring.current?.getAttribute('focusable')).toBe('false');
        for (const icon of [ring.current, shape.current]) {
            expect(icon?.getAttribute('aria-hidden')).toBe('true');
            expect(icon?.closest('button')?.getAttribute('aria-busy')).toBe('true');
            expect(icon?.hasAttribute('tabindex')).toBe(false);
        }
        await unmount();
        expect(ring.current).toBeNull();
        expect(shape.current).toBeNull();
    });

    it('inherits the nearest size unless the component overrides it', async () => {
        function Sizes({ size }: { size: SpinSize }) {
            return <ConfigProvider size={size}>
                <Spin />
                <Spin size="small" />
                <Spin size="medium" />
                <Spin size="large" />
            </ConfigProvider>;
        }
        const { container, updateProps } = await renderComponent(Sizes, { size: 'small' });
        const [inherited, small, medium, large] = container.querySelectorAll('[role="status"]');
        expect(new Set([small!.className, medium!.className, large!.className]).size).toBe(3);
        expect(inherited!.className).toBe(small!.className);
        await updateProps({ size: 'large' });
        expect(inherited!.className).toBe(large!.className);
        expect(inherited!.className).not.toBe(small!.className);
    });

    it('switches between custom and built-in visuals without replacing the live status', async () => {
        const { container, updateProps } = await renderComponent(Spin, { variant: 'circular', label: '同步中' });
        const status = container.querySelector('[role="status"]')!;
        expect(status.querySelector('svg')).not.toBeNull();
        await updateProps({ variant: 'expressive', label: '同步中' });
        expect(status.querySelector('svg')).toBeNull();
        expect(status.querySelector('[data-indicator="expressive"]')).not.toBeNull();
        await updateProps({ variant: 'expressive', indicator: '50%', label: '同步中' });
        expect(status.textContent).toBe('50%');
        expect(status.querySelector('[data-indicator="expressive"]')).toBeNull();
        await updateProps({ variant: 'circular', indicator: null, label: '同步中' });
        expect(status.textContent).toBe('');
        expect(status.querySelector('svg')).not.toBeNull();
        expect(container.querySelector('[role="status"]')).toBe(status);
        expect(status.getAttribute('aria-label')).toBe('同步中');
    });
});
