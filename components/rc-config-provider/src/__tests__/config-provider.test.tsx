import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { render, screen } from '@crab-dev/wake/test/dom';
import { bind, createPortal, flushSync, useCell, useLayoutEffect, type Child, type Setter } from '@crab-dev/aot-dom';
import type { ConfigProviderProps } from '../types.js';
import ConfigProvider from '../config-provider.js';
import ConfigBoundary from '../config-boundary.js';
import { useConfig } from '../context.js';
import { useLocale } from '../locale.js';
import { useComponentSize } from '../size.js';
import { useConfigStyleBoundary } from '../style-boundary.js';
import RuntimeDirectionProvider from '../runtime-direction-provider.js';

async function mountState<T>(initial: T, content: (read: () => T) => Child) {
    let write!: Setter<T>;
    function Host() {
        const [read, set] = useCell(initial);
        write = set;
        return content(read);
    }
    const view = await render(<Host />);
    return { ...view, update(next: T) { flushSync(() => write(next)); } };
}

function mountConfig(initial: ConfigProviderProps, children?: Child) {
    return mountState(initial, read => <ConfigProvider {...initial}
        designSystem={bind(() => read().designSystem)} colorMode={bind(() => read().colorMode)}
        brandColor={bind(() => read().brandColor)} locale={bind(() => read().locale)}
        size={bind(() => read().size)} density={bind(() => read().density)}
        direction={bind(() => read().direction)} nonce={bind(() => read().nonce)}>
        {children}
    </ConfigProvider>);
}

function NativeBoundaryProbe() {
    const boundary = useConfigStyleBoundary();
    return <dialog {...boundary.attributes} className={bind(() => boundary.className)}>{boundary.brandStyle}</dialog>;
}

function Probe({ name }: { name: string }) {
    const config = useConfig();
    return <output aria-label={name}>{() => [config.colorMode, config.locale, config.size].join("/")}</output>;
}

function BrandProbe({ name }: { name: string }) {
    return <output aria-label={name}>{useConfig().brandColor ?? 'default'}</output>;
}

function DesignProbe({ name }: { name: string }) {
    const config = useConfig();
    return <output aria-label={name}>{() => [config.designSystem, config.colorMode, config.brandColor ?? 'default', config.size].join('/')}</output>;
}

function SizeProbe({ size }: { size?: 'small' | 'medium' | 'large' }) {
    return <output aria-label="component size">{useComponentSize(size)}</output>;
}

function RuntimeConfigProbe({ name }: { name: string }) {
    const config = useConfig();
    return <output aria-label={name}>{() => JSON.stringify(config)}</output>;
}

describe('ConfigProvider', () => {
    it('keeps portal containers unthemed without a provider so native dark themes can inherit', async () => {
        const root = document.documentElement;
        const previousTheme = root.getAttribute('data-theme');
        const previousDesign = root.getAttribute('data-crab-design');
        root.setAttribute('data-theme', 'dark');
        root.setAttribute('data-crab-design', 'crab');
        try {
            await render(createPortal(<ConfigBoundary aria-label="native colorMode boundary" className="native-theme"><DesignProbe name="unconfigured portal" /></ConfigBoundary>, document.body));
            const boundary = screen.getByLabelText('native colorMode boundary');
            expect(boundary.tagName).toBe('DIV');
            expect(boundary.classList.contains('native-theme')).toBe(true);
            expect(boundary.hasAttribute('data-theme')).toBe(false);
            expect(boundary.hasAttribute('data-crab-design')).toBe(false);
            expect(boundary.hasAttribute('data-crab-size')).toBe(false);
            expect(boundary.querySelector('style')).toBeNull();
            expect(root.getAttribute('data-theme')).toBe('dark');
            expect(root.getAttribute('data-crab-design')).toBe('crab');
            expect(screen.getByLabelText('unconfigured portal').textContent).toBe('crab/light/default/medium');
        } finally {
            if (previousTheme === null) root.removeAttribute('data-theme');
            else root.setAttribute('data-theme', previousTheme);
            if (previousDesign === null) root.removeAttribute('data-crab-design');
            else root.setAttribute('data-crab-design', previousDesign);
        }
    });

    it('adds and clears size in an unthemed boundary without remounting its children', async () => {
        const { update } = await mountState<'small' | undefined>(undefined, size => (
            <ConfigBoundary aria-label="native boundary" size={bind(size)} title={bind(() => size() ?? 'auto')}>
                <DesignProbe name="boundary config" />
            </ConfigBoundary>
        ));
        const boundary = screen.getByLabelText('native boundary');
        const probe = screen.getByLabelText('boundary config');
        expect(boundary.hasAttribute('data-theme')).toBe(false);
        update('small');
        expect(probe.textContent).toBe('crab/light/default/small');
        expect(boundary.getAttribute('title')).toBe('small');
        expect(boundary.dataset.crabSize).toBe('small');
        update(undefined);
        expect(screen.getByLabelText('boundary config')).toBe(probe);
        expect(probe.textContent).toBe('crab/light/default/medium');
        expect(boundary.hasAttribute('data-crab-size')).toBe(false);
        expect(boundary.hasAttribute('data-theme')).toBe(false);
    });

    it('rebuilds an existing provider configuration across a portal including brand and runtime changes', async () => {
        const { update } = await mountConfig({ designSystem: 'crab', colorMode: 'dark', size: 'small', brandColor: '#AbC' }, <>
                {createPortal(<ConfigBoundary aria-label="configured portal"><DesignProbe name="configured portal value" /></ConfigBoundary>, document.body)}
            </>);
        const boundary = screen.getByLabelText('configured portal');
        expect(boundary.dataset.crabDesign).toBe('crab');
        expect(boundary.dataset.theme).toBe('dark');
        expect(boundary.dataset.crabSize).toBe('small');
        expect(boundary.querySelector('style')?.textContent).toContain(`[data-crab-design="crab"]`);
        expect(screen.getByLabelText('configured portal value').textContent).toBe('crab/dark/#aabbcc/small');
        update({ designSystem: 'crab', colorMode: 'light', size: 'large', brandColor: null });
        expect(boundary.dataset.crabDesign).toBe('crab');
        expect(boundary.dataset.theme).toBe('light');
        expect(boundary.dataset.crabSize).toBe('large');
        expect(boundary.querySelector('style')).toBeNull();
        expect(screen.getByLabelText('configured portal value').textContent).toBe('crab/light/default/large');
    });

    it('defaults to crab and establishes a designSystem boundary without changing colorMode or density', async () => {
        await render(<><DesignProbe name="outside" /><ConfigProvider aria-label="default designSystem"><DesignProbe name="inside" /></ConfigProvider></>);
        expect(screen.getByLabelText('outside').textContent).toBe('crab/light/default/medium');
        expect(screen.getByLabelText('inside').textContent).toBe('crab/light/default/medium');
        expect(screen.getByLabelText('default designSystem').dataset.crabDesign).toBe('crab');
    });

    it('inherits crab through nested and portal boundaries while retaining independent brand overrides', async () => {
        const { update } = await mountConfig({ designSystem: 'crab', colorMode: 'dark', size: 'small', brandColor: '#1677ff' }, <>
                <ConfigProvider brandColor={null}><DesignProbe name="crab reset" /></ConfigProvider>
                <ConfigProvider designSystem="crab"><DesignProbe name="explicit designSystem" /></ConfigProvider>
                {createPortal(<ConfigBoundary aria-label="crab portal"><DesignProbe name="crab portal value" /></ConfigBoundary>, document.body)}
            </>);
        const boundary = screen.getByLabelText('crab portal');
        expect(screen.getByLabelText('crab reset').textContent).toBe('crab/dark/default/small');
        expect(screen.getByLabelText('crab reset').parentElement?.querySelector('style')).toBeNull();
        expect(screen.getByLabelText('explicit designSystem').textContent).toBe('crab/dark/#1677ff/small');
        expect(screen.getByLabelText('crab portal value').textContent).toBe('crab/dark/#1677ff/small');
        expect(boundary.dataset.crabDesign).toBe('crab');
        expect(boundary.querySelector('style')?.textContent).toContain('[data-crab-design="crab"]');
        update({ designSystem: 'crab', colorMode: 'light', size: 'large', brandColor: null });
        expect(screen.getByLabelText('crab portal value').textContent).toBe('crab/light/default/large');
        expect(boundary.querySelector('style')).toBeNull();
        expect(boundary.dataset.theme).toBe('light');
        expect(boundary.dataset.crabSize).toBe('large');
    });

    it('inherits designs, isolates explicit overrides and restores inheritance during runtime switches', async () => {
        const { rerender } = await render(
            <ConfigProvider designSystem="crab" colorMode="dark" brandColor="#1677ff" size="small">
                <ConfigProvider designSystem="crab"><DesignProbe name="override" /></ConfigProvider>
                <ConfigProvider><DesignProbe name="inherited designSystem" /></ConfigProvider>
            </ConfigProvider>,
        );
        expect(screen.getByLabelText('override').textContent).toBe('crab/dark/#1677ff/small');
        expect(screen.getByLabelText('inherited designSystem').textContent).toBe('crab/dark/#1677ff/small');
        await rerender(
            <ConfigProvider designSystem="crab" colorMode="dark" brandColor="#1677ff" size="small">
                <ConfigProvider designSystem="crab"><DesignProbe name="override" /></ConfigProvider>
                <ConfigProvider><DesignProbe name="inherited designSystem" /></ConfigProvider>
            </ConfigProvider>,
        );
        expect(screen.getByLabelText('override').textContent).toBe('crab/dark/#1677ff/small');
        expect(screen.getByLabelText('inherited designSystem').textContent).toBe('crab/dark/#1677ff/small');
        expect(screen.getByLabelText('inherited designSystem').parentElement?.dataset.crabDesign).toBe('crab');
        await rerender(
            <ConfigProvider designSystem="crab" colorMode="dark" brandColor="#1677ff" size="small">
                <ConfigProvider><DesignProbe name="override" /></ConfigProvider>
                <ConfigProvider><DesignProbe name="inherited designSystem" /></ConfigProvider>
            </ConfigProvider>,
        );
        expect(screen.getByLabelText('override').textContent).toBe('crab/dark/#1677ff/small');
        expect(screen.getByLabelText('override').parentElement?.dataset.crabDesign).toBe('crab');
    });

    it('resets a brand to the active designSystem defaults and keeps the reset when the designSystem changes', async () => {
        const { update } = await mountConfig({ designSystem: 'crab', colorMode: 'dark', size: 'large', brandColor: '#1677ff' }, <>
                <ConfigProvider brandColor={null}><DesignProbe name="designSystem reset" /></ConfigProvider>
            </>);
        const output = screen.getByLabelText('designSystem reset');
        const boundary = output.parentElement!;
        expect(output.textContent).toBe('crab/dark/default/large');
        expect(boundary.dataset.crabDesign).toBe('crab');
        expect(boundary.querySelector('style')).toBeNull();
        update({ designSystem: 'crab', colorMode: 'dark', size: 'large', brandColor: '#1677ff' });
        expect(output.textContent).toBe('crab/dark/default/large');
        expect(boundary.dataset.crabDesign).toBe('crab');
        expect(boundary.dataset.theme).toBe('dark');
        expect(boundary.dataset.crabSize).toBe('large');
        expect(boundary.querySelector('style')).toBeNull();
        expect(boundary.hasAttribute('data-crab-brand')).toBe(false);
    });

    it('updates inherited component sizes, preserves explicit overrides and restores a nested boundary', async () => {
        const view = await render(<ConfigProvider size="small"><SizeProbe /><ConfigProvider size="medium" aria-label="standard" /></ConfigProvider>);
        expect(screen.getByLabelText('component size').textContent).toBe('small');
        expect(screen.getByLabelText('standard').dataset.crabSize).toBe('medium');
        await view.rerender(<ConfigProvider size="large"><SizeProbe size="small" /></ConfigProvider>);
        expect(screen.getByLabelText('component size').textContent).toBe('small');
        await view.rerender(<ConfigProvider size="large"><SizeProbe /></ConfigProvider>);
        expect(screen.getByLabelText('component size').textContent).toBe('large');
        expect(screen.getByLabelText('component size').parentElement?.dataset.crabSize).toBe('large');
    });
    it('inherits a normalized brand across colorMode boundaries and permits an explicit reset', async () => {
        await render(
            <ConfigProvider brandColor="#AbC" colorMode="light">
                <ConfigProvider colorMode="dark"><BrandProbe name="inherited" /></ConfigProvider>
                <ConfigProvider brandColor="#1677ff"><BrandProbe name="overridden" /></ConfigProvider>
                <ConfigProvider brandColor={null}><BrandProbe name="reset" /></ConfigProvider>
                {createPortal(<ConfigProvider><BrandProbe name="brand portal" /></ConfigProvider>, document.body)}
            </ConfigProvider>,
        );
        expect(screen.getByLabelText('inherited').textContent).toBe('#aabbcc');
        expect(screen.getByLabelText('overridden').textContent).toBe('#1677ff');
        expect(screen.getByLabelText('reset').textContent).toBe('default');
        expect(screen.getByLabelText('reset').parentElement?.querySelector('style')).toBeNull();
        expect(screen.getByLabelText('brand portal').textContent).toBe('#aabbcc');
        const scopes = ['inherited', 'overridden', 'brand portal'].map(name => screen.getByLabelText(name).parentElement!);
        expect(new Set(scopes.map(scope => scope.dataset.crabBrand)).size).toBe(3);
        for (const scope of scopes) {
            const sheet = scope.querySelector('style')?.textContent;
            expect(sheet).toContain(`[data-crab-brand="${scope.dataset.crabBrand}"][data-theme="light"]`);
            expect(sheet).toContain(`[data-crab-brand="${scope.dataset.crabBrand}"][data-theme="dark"]`);
            expect(sheet).toContain(`[data-crab-design="${scope.dataset.crabDesign}"]`);
            expect(sheet).toContain('@media (forced-colors: none)');
            expect(sheet).not.toContain('color-feedback');
            expect(sheet).toContain('--token-semantic-color-selection-background:');
            expect(sheet).toContain('--token-semantic-color-selection-foreground:');
            expect(sheet).not.toContain('--token-semantic-color-surface-');
            expect(scope.getAttribute('style')).toBeNull();
        }
    });

    it('updates scoped variables, forwards a CSP nonce and removes the sheet on reset/unmount', async () => {
        const head = document.head.innerHTML;
        const { update, unmount } = await mountConfig({ brandColor: '#1677ff', nonce: 'theme-nonce', 'aria-label': 'brand scope' });
        const scope = screen.getByLabelText('brand scope');
        const sheet = scope.querySelector('style')!;
        const firstCss = sheet.textContent;
        expect(sheet.getAttribute('nonce')).toBe('theme-nonce');
        update({ brandColor: '#e76f00' });
        expect(scope.querySelector('style')).toBe(sheet);
        expect(sheet.textContent).not.toBe(firstCss);
        expect(scope.querySelectorAll('style')).toHaveLength(1);
        update({ brandColor: null });
        expect(scope.querySelector('style')).toBeNull();
        expect(scope.hasAttribute('data-crab-brand')).toBe(false);
        update({ brandColor: '#1677ff' });
        const mountedSheet = scope.querySelector('style')!;
        expect(mountedSheet.isConnected).toBe(true);
        await unmount();
        expect(document.head.innerHTML).toBe(head);
        expect(sheet.isConnected).toBe(false);
        expect(mountedSheet.isConnected).toBe(false);
    });

    it('provides defaults without a provider', async () => {
        await render(<Probe name="defaults" />);
        expect(screen.getByLabelText('defaults').textContent).toBe('light/zh-CN/medium');
    });

    it('inherits each omitted field and isolates nested and sibling overrides', async () => {
        await render(
            <ConfigProvider colorMode="dark" locale="en-US" size="large">
                <Probe name="parent" />
                <ConfigProvider colorMode="light">
                    <Probe name="light" />
                    <ConfigProvider locale="zh-CN" size="small"><Probe name="nested" /></ConfigProvider>
                </ConfigProvider>
                <ConfigProvider><Probe name="sibling" /></ConfigProvider>
            </ConfigProvider>,
        );
        expect(screen.getByLabelText('parent').textContent).toBe('dark/en-US/large');
        expect(screen.getByLabelText('light').textContent).toBe('light/en-US/large');
        expect(screen.getByLabelText('nested').textContent).toBe('light/zh-CN/small');
        expect(screen.getByLabelText('sibling').textContent).toBe('dark/en-US/large');
        expect(screen.getByLabelText('light').parentElement?.dataset.theme).toBe('light');
    });

    it('updates inherited fields and restores inheritance when an override is removed', async () => {
        const { rerender } = await render(
            <ConfigProvider colorMode="dark" locale="en-US" size="large">
                <ConfigProvider colorMode="light"><Probe name="value" /></ConfigProvider>
            </ConfigProvider>,
        );
        await rerender(
            <ConfigProvider colorMode="dark" locale="zh-CN" size="small">
                <ConfigProvider><Probe name="value" /></ConfigProvider>
            </ConfigProvider>,
        );
        const output = screen.getByLabelText('value');
        expect(output.textContent).toBe('dark/zh-CN/small');
        expect(output.parentElement?.getAttribute('lang')).toBe('zh-CN');
        expect(output.parentElement?.dataset.theme).toBe('dark');
    });

    it('forwards native attributes and element refs without mutating the document', async () => {
        const rootTheme = document.documentElement.getAttribute('data-theme');
        const cleanupRef = mock.fn();
        const ref = mock.fn(() => cleanupRef);
        const { unmount } = await render(

                <ConfigProvider colorMode="dark" locale="en-US" ref={ref} id="scope" className="custom" aria-label="scope">
                    <Probe name="value" />
                </ConfigProvider>
            ,
        );
        const scope = screen.getByLabelText('scope');
        expect(scope.id).toBe('scope');
        expect(scope.classList.contains('custom')).toBe(true);
        expect(scope.getAttribute('style')).toBeNull();
        expect(ref).toHaveBeenCalledWith(scope);
        await unmount();
        expect(cleanupRef).toHaveBeenCalled();
        expect(document.documentElement.getAttribute('data-theme')).toBe(rootTheme);
    });

    it('can re-establish the CSS boundary inside a portal while inheriting context', async () => {
        const { rerender } = await render(
            <ConfigProvider designSystem="crab" colorMode="dark" locale="en-US">
                {createPortal(<ConfigProvider><Probe name="portal" /><DesignProbe name="portal designSystem" /></ConfigProvider>, document.body)}
            </ConfigProvider>,
        );
        const output = screen.getByLabelText('portal');
        expect(output.textContent).toBe('dark/en-US/medium');
        expect(output.parentElement?.dataset.theme).toBe('dark');
        expect(output.parentElement?.dataset.crabDesign).toBe('crab');
        expect(screen.getByLabelText('portal designSystem').textContent).toBe('crab/dark/default/medium');
        await rerender(
            <ConfigProvider designSystem="crab" colorMode="dark" locale="en-US">
                {createPortal(<ConfigProvider><Probe name="portal" /><DesignProbe name="portal designSystem" /></ConfigProvider>, document.body)}
            </ConfigProvider>,
        );
        expect(screen.getByLabelText('portal designSystem').textContent).toBe('crab/dark/default/medium');
        expect(screen.getByLabelText('portal').parentElement?.dataset.crabDesign).toBe('crab');
    });
});

function FullConfigProbe() {
    const { density, direction, nonce } = useConfig();
    const { messages } = useLocale();
    return <output aria-label="full config">{[density, direction, nonce, messages.common.close].join('/')}</output>;
}

describe('configuration dimensions', () => {
    it('inherits density, direction, locale and nonce across portal boundaries independently of control size', async () => {
        const view = await render(<ConfigProvider designSystem="crab" density="compact" size="large" direction="rtl" locale="en-US" nonce="inherited-nonce" brandColor="#123456">
            {createPortal(<ConfigBoundary aria-label="complete portal"><FullConfigProbe /></ConfigBoundary>, document.body)}
        </ConfigProvider>);
        const boundary = screen.getByLabelText('complete portal');
        expect(boundary.dataset.crabDensity).toBe('compact'); expect(boundary.dataset.crabSize).toBe('large');
        expect(boundary.getAttribute('dir')).toBe('rtl'); expect(boundary.getAttribute('lang')).toBe('en-US');
        expect(boundary.querySelector('style')?.getAttribute('nonce')).toBe('inherited-nonce');
        expect(screen.getByLabelText('full config').textContent).toBe('compact/rtl/inherited-nonce/Close');
        await view.rerender(<ConfigProvider density="comfortable" size="small" locale="zh-CN"><ConfigProvider density="standard"><FullConfigProbe /></ConfigProvider></ConfigProvider>);
        expect(screen.getByLabelText('full config').textContent).toBe('standard/ltr//关闭');
    });
});

describe('unconfigured overlay size boundaries', () => {
    it('propagates an explicit control size without forcing a native CSS theme', async () => {
        await render(<ConfigBoundary size="large" aria-label="size only"><SizeProbe /></ConfigBoundary>);
        const boundary = screen.getByLabelText('size only');
        expect(screen.getByLabelText('component size').textContent).toBe('large');
        expect(boundary.dataset.crabSize).toBe('large');
        expect(boundary.hasAttribute('data-theme')).toBe(false);
        expect(boundary.hasAttribute('data-crab-design')).toBe(false);
    });
});

describe('native configuration style boundary', () => {
    it('shares the ordinary provider brand rule, inherits all attributes and removes a reset', async () => {
        const view = await mountConfig({ designSystem: 'crab', colorMode: 'dark', brandColor: '#6750a4', density: 'comfortable', size: 'large', locale: 'en-US', direction: 'rtl', nonce: 'native-nonce' }, <NativeBoundaryProbe />);
        const modal = view.container.querySelector('dialog');
        const sheet = modal?.querySelector('style');
        expect(modal?.getAttribute('data-crab-design')).toBe('crab');
        expect(modal?.getAttribute('data-theme')).toBe('dark');
        expect(modal?.getAttribute('data-crab-density')).toBe('comfortable');
        expect(modal?.getAttribute('data-crab-size')).toBe('large');
        expect(modal?.getAttribute('dir')).toBe('rtl');
        expect(modal?.getAttribute('lang')).toBe('en-US');
        expect(sheet?.getAttribute('nonce')).toBe('native-nonce');
        expect(sheet?.getAttribute('data-crab-brand-style')).toBe(modal?.getAttribute('data-crab-brand'));
        const providerSheet = view.container.querySelector('style[data-crab-brand-style]');
        const removeScope = (text: string | null | undefined) => text?.replace(/data-crab-brand="[^"]+"/g, 'data-crab-brand="scope"');
        expect(removeScope(sheet?.textContent)).toBe(removeScope(providerSheet?.textContent));
        view.update({ brandColor: null });
        expect(modal?.getAttribute('data-crab-brand')).toBeNull();
        expect(modal?.querySelector('style')).toBeNull();
    });
});

describe('internal runtime direction boundary', () => {
    for (const initialDirection of ['ltr', 'rtl'] as const) {
        it(`does not invalidate consumers on an unchanged ${initialDirection} boundary`, async () => {
            const reads = mock.fn();
            function Consumer() {
                const config = useConfig();
                useLayoutEffect(() => { reads(config.direction); }, () => [config.direction]);
                return <output aria-label="stable runtime direction">{() => config.direction}</output>;
            }
            const view = await mountState<{ revision: number; direction: 'ltr' | 'rtl' }>({ revision: 0, direction: initialDirection }, state => <>
                <span>{() => state().revision}</span>
                <RuntimeDirectionProvider direction={bind(() => state().direction)}><Consumer /></RuntimeDirectionProvider>
            </>);
            const initialReads = reads.calls.calls.length;
            expect(initialReads).toBeGreaterThan(0);
            view.update({ revision: 1, direction: initialDirection });
            expect(reads).toHaveBeenCalledTimes(initialReads);
            const changed = initialDirection === 'ltr' ? 'rtl' : 'ltr';
            view.update({ revision: 2, direction: changed });
            expect(reads).toHaveBeenCalledTimes(initialReads + 1);
            expect(screen.getByLabelText('stable runtime direction').textContent).toBe(changed);
        });
    }

    it('changes only direction without creating DOM or dropping inherited configuration', async () => {
        await render(
            <ConfigProvider aria-label="direction host" designSystem="crab" colorMode="dark" brandColor="#AbC" locale="en-US" size="large" density="compact" direction="rtl" nonce="direction-nonce">
                <RuntimeDirectionProvider direction="ltr"><RuntimeConfigProbe name="runtime direction" /></RuntimeDirectionProvider>
                <RuntimeConfigProbe name="outside runtime" />
            </ConfigProvider>,
        );
        const host = screen.getByLabelText('direction host');
        const inherited = { designSystem: 'crab', colorMode: 'dark', brandColor: '#aabbcc', locale: 'en-US', size: 'large', density: 'compact', direction: 'rtl', nonce: 'direction-nonce' };
        expect(screen.getByLabelText('runtime direction').textContent).toBe(JSON.stringify({ ...inherited, direction: 'ltr' }));
        expect(screen.getByLabelText('outside runtime').textContent).toBe(JSON.stringify(inherited));
        expect(screen.getByLabelText('runtime direction').parentElement).toBe(host);
        expect(host.getAttribute('dir')).toBe('rtl');
        expect(host.querySelectorAll('div')).toHaveLength(0);
        expect(host.querySelectorAll('style')).toHaveLength(1);
    });

    it('uses the nearest complete configuration and scopes nested runtime directions independently', async () => {
        await render(
            <ConfigProvider designSystem="crab" colorMode="dark" brandColor="#123456" locale="en-US" size="large" density="compact" direction="ltr" nonce="outer-nonce">
                <ConfigProvider aria-label="nearest direction host" designSystem="crab" brandColor={null} size="small" density="comfortable" direction="rtl" nonce="nearest-nonce">
                    <RuntimeDirectionProvider direction="ltr">
                        <RuntimeConfigProbe name="nearest runtime" />
                        <RuntimeDirectionProvider direction="rtl"><RuntimeConfigProbe name="nested runtime" /></RuntimeDirectionProvider>
                    </RuntimeDirectionProvider>
                    <RuntimeConfigProbe name="nearest sibling" />
                </ConfigProvider>
            </ConfigProvider>,
        );
        const inherited = { designSystem: 'crab', colorMode: 'dark', brandColor: null, locale: 'en-US', size: 'small', density: 'comfortable', direction: 'rtl', nonce: 'nearest-nonce' };
        expect(screen.getByLabelText('nearest runtime').textContent).toBe(JSON.stringify({ ...inherited, direction: 'ltr' }));
        expect(screen.getByLabelText('nested runtime').textContent).toBe(JSON.stringify(inherited));
        expect(screen.getByLabelText('nearest sibling').textContent).toBe(JSON.stringify(inherited));
        expect(screen.getByLabelText('nested runtime').parentElement).toBe(screen.getByLabelText('nearest direction host'));
    });

    it('carries runtime direction through an actual Portal and updates the complete ConfigBoundary', async () => {
        const view = await mountState(false, changed => (
            <ConfigProvider designSystem={bind(() => changed() ? 'crab' : 'crab')} colorMode={bind(() => changed() ? 'light' : 'dark')}
                brandColor={bind(() => changed() ? null : '#123456')} locale={bind(() => changed() ? 'zh-CN' : 'en-US')}
                size={bind(() => changed() ? 'small' : 'large')} density={bind(() => changed() ? 'comfortable' : 'compact')}
                direction={bind(() => changed() ? 'ltr' : 'rtl')} nonce={bind(() => changed() ? 'updated-nonce' : 'portal-nonce')}>
                <RuntimeDirectionProvider direction={bind(() => changed() ? 'rtl' : 'ltr')}>
                    {createPortal(<ConfigBoundary aria-label="runtime portal"><RuntimeConfigProbe name="runtime portal config" /></ConfigBoundary>, document.body)}
                </RuntimeDirectionProvider>
            </ConfigProvider>
        ));
        const portal = screen.getByLabelText('runtime portal');
        expect(portal.parentElement).toBe(document.body);
        expect(portal.getAttribute('dir')).toBe('ltr');
        expect(portal.getAttribute('lang')).toBe('en-US');
        expect(portal.dataset.crabDesign).toBe('crab');
        expect(portal.dataset.theme).toBe('dark');
        expect(portal.dataset.crabSize).toBe('large');
        expect(portal.dataset.crabDensity).toBe('compact');
        expect(portal.getAttribute('nonce')).toBe('portal-nonce');
        expect(portal.querySelector('style')?.getAttribute('nonce')).toBe('portal-nonce');
        expect(screen.getByLabelText('runtime portal config').textContent).toBe(JSON.stringify({ designSystem: 'crab', colorMode: 'dark', brandColor: '#123456', locale: 'en-US', size: 'large', density: 'compact', direction: 'ltr', nonce: 'portal-nonce' }));
        view.update(true);
        expect(screen.getByLabelText('runtime portal')).toBe(portal);
        expect(portal.getAttribute('dir')).toBe('rtl');
        expect(portal.getAttribute('lang')).toBe('zh-CN');
        expect(portal.dataset.crabDesign).toBe('crab');
        expect(portal.dataset.theme).toBe('light');
        expect(portal.dataset.crabSize).toBe('small');
        expect(portal.dataset.crabDensity).toBe('comfortable');
        expect(portal.getAttribute('nonce')).toBe('updated-nonce');
        expect(portal.querySelector('style')).toBeNull();
        expect(screen.getByLabelText('runtime portal config').textContent).toBe(JSON.stringify({ designSystem: 'crab', colorMode: 'light', brandColor: null, locale: 'zh-CN', size: 'small', density: 'comfortable', direction: 'rtl', nonce: 'updated-nonce' }));
    });

    it('preserves root defaults when only a runtime direction is present', async () => {
        const view = await render(<RuntimeDirectionProvider direction="rtl"><RuntimeConfigProbe name="runtime defaults" /></RuntimeDirectionProvider>);
        const output = screen.getByLabelText('runtime defaults');
        expect(output.parentElement).toBe(view.container);
        expect(view.container.children).toHaveLength(1);
        expect(output.textContent).toBe(JSON.stringify({ designSystem: 'crab', colorMode: 'light', brandColor: null, locale: 'zh-CN', size: 'medium', density: 'standard', direction: 'rtl' }));
    });
});
