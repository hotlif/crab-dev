import { beforeAll, describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, renderComponent, screen } from '@crab-dev/wake/test/dom';
import ConfigProvider from '@crab-dev/rc-config-provider';
import { bind } from '@crab-dev/aot-dom';

const pending = Promise.withResolvers<typeof import('../sourceCode.js')>();
mock.module('./source-loader.js', () => ({ loadSource: () => pending.promise }));

let Preview: (typeof import('../preview.js'))['default'];
beforeAll(async () => {
    Preview = (await mock.import<typeof import('../preview.js')>('../preview.js')).default;
});

interface Palette {
    colorMode: 'light' | 'dark';
    codeTheme: 'light' | 'dark';
    locale?: 'zh-CN' | 'en-US';
}

function Fixture(props: Palette) {
    return <ConfigProvider colorMode={bind(() => props.colorMode)} locale={bind(() => props.locale)}>
        <Preview sourceCode="export default 1;" codeTheme={bind(() => props.codeTheme)}>
            <input aria-label="Live preview" defaultValue="Unchanged" />
        </Preview>
    </ConfigProvider>;
}

describe('ComponentPreview source loading palette', () => {
    it('follows codeTheme independently of page colorMode while keeping the live preview', async () => {
        const view = await renderComponent(Fixture, { colorMode: 'light', codeTheme: 'dark' });
        try {
            await fireEvent.click(screen.getByRole('button', { name: '查看源码' }));
            const input = screen.getByRole('textbox', { name: 'Live preview' });
            const loading = screen.getByRole('status');
            const darkPalette = loading.className;
            expect(loading.textContent).toBe('正在加载源码高亮…');

            await view.updateProps({ colorMode: 'dark', codeTheme: 'dark' });
            expect(screen.getByRole('status')).toBe(loading);
            expect(loading.className).toBe(darkPalette);

            await view.updateProps({ colorMode: 'dark', codeTheme: 'light' });
            const lightPalette = loading.className;
            expect(lightPalette).not.toBe(darkPalette);

            await view.updateProps({ colorMode: 'light', codeTheme: 'light', locale: 'en-US' });
            expect(loading.className).toBe(lightPalette);
            expect(loading.textContent).toBe('Loading syntax highlighting…');
            expect(screen.getByRole('textbox', { name: 'Live preview' })).toBe(input);
        } finally {
            await view.unmount();
            pending.resolve({ SourceCode: () => <pre /> });
            await pending.promise;
        }
    });
});
