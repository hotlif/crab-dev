import { describe, expect, it, mock } from '@crab-dev/wake/test';
import { fireEvent, render, renderComponent, screen, waitFor } from '@crab-dev/wake/test/dom';
import Preview from '../preview.js';
import Button from '@crab-dev/rc-button';
import ConfigProvider from '@crab-dev/rc-config-provider';
import { bind, useState } from '@crab-dev/aot-dom';

function LocalizedPreview(props: { locale: 'zh-CN' | 'en-US' }) {
    return <ConfigProvider locale={bind(() => props.locale)}>
        <Preview sourceCode="export default 1;"><input aria-label="Draft" defaultValue="Original" /></Preview>
    </ConfigProvider>;
}

describe('ComponentPreview actions', () => {
    it('places the three icon actions after the live preview with localized hints', async () => {
        const open = mock.fn();
        await render(<Preview title="示例" description="说明" sourceCode="export default 1;" path="/example" onOpenExternal={open}>
            <input aria-label="草稿" />
        </Preview>);
        const group = screen.getByRole('group', { name: '预览操作' });
        const buttons = [...group.querySelectorAll('button')];
        expect(buttons.map(button => button.textContent)).toEqual(['', '', '']);
        expect(buttons.map(button => button.title)).toEqual(['复制代码', '查看源码', '在新窗口打开']);
        expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual(buttons.map(button => button.title));
        for (const button of buttons) expect(button.querySelector('svg')).toBeTruthy();
        expect(document.querySelector('article')?.textContent).toBe('示例说明');
        expect([...document.querySelectorAll('article button, article input')]).toEqual([screen.getByRole('textbox'), ...buttons]);
        await fireEvent.click(buttons[1]);
        expect(buttons[1].title).toBe('收起源码');
        expect(buttons[1].getAttribute('aria-expanded')).toBe('true');
        await fireEvent.click(buttons[2]);
        expect(open).toHaveBeenCalledWith('/example');
    });

    it('updates its own action labels without replacing the live preview', async () => {
        const view = await renderComponent(LocalizedPreview, { locale: 'zh-CN' });
        const input = screen.getByRole('textbox', { name: 'Draft' });
        await fireEvent.input(input, { target: { value: 'Edited' } });
        await view.updateProps({ locale: 'en-US' });
        expect(screen.getByRole('group', { name: 'Preview actions' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Copy code' }).title).toBe('Copy code');
        expect(screen.getByRole('button', { name: 'Show source' }).title).toBe('Show source');
        expect(screen.getByRole('textbox', { name: 'Draft' })).toBe(input);
        expect((input as HTMLInputElement).value).toBe('Edited');
    });
    it('renders custom actions without source and keeps them before built-in actions', async () => {
        const reset = mock.fn();
        const action = <Button onClick={reset}>重置示例</Button>;
        const view = await renderComponent(Preview, { actions: action, children: "内容" });
        const group = screen.getByRole('group', { name: '预览操作' });
        await fireEvent.click(screen.getByRole('button', { name: '重置示例' }));
        expect(reset).toHaveBeenCalledTimes(1);
        expect(group.querySelectorAll('button')).toHaveLength(1);
        await view.updateProps({ actions: action, sourceCode: "export default 1;", children: "内容" });
        expect([...group.querySelectorAll('button')].map(button => button.getAttribute('aria-label') ?? button.textContent)).toEqual(['重置示例', '复制代码', '查看源码']);
    });
    it('retains one live preview while the source closes and removes collapsed source from interaction', async () => {
        const { container } = await render(
            <Preview sourceCode="export default 1;"><input aria-label="Live value" defaultValue="initial" /></Preview>,
        );
        const toggle = screen.getByRole('button', { name: '查看源码' });
        const source = document.getElementById(toggle.getAttribute('aria-controls')!);
        expect(source?.getAttribute('inert')).not.toBeNull();
        expect(source?.querySelector('pre')).toBeNull();
        const input = screen.getByRole('textbox', { name: 'Live value' });
        await fireEvent.input(input, { target: { value: 'edited' } });
        await fireEvent.click(toggle);
        await waitFor(() => expect(source?.querySelector('[data-token="control"]')?.textContent).toBe('export'));
        expect(source?.getAttribute('aria-hidden')).toBe('false');
        expect(source?.hasAttribute('inert')).toBe(false);
        expect(source?.querySelector('pre')?.textContent).toContain('export default 1;');
        await fireEvent.click(screen.getByRole('button', { name: '收起源码' }));
        expect(source?.isConnected).toBe(true);
        expect(source?.getAttribute('aria-hidden')).toBe('true');
        expect(source?.hasAttribute('inert')).toBe(true);
        expect(container.querySelectorAll('input')).toHaveLength(1);
        expect((input as HTMLInputElement).value).toBe('edited');
    });
    it('copies the complete source and reports success only after copying', async () => {
        const source = 'import Button from "@crab-dev/rc-button";\nexport default Button;';
        const copy = mock.fn(async () => {});
        await render(<Preview sourceCode={source} onCopyCode={copy}>Preview</Preview>);
        await fireEvent.click(screen.getByRole('button', { name: '复制代码' }));
        expect(copy).toHaveBeenCalledWith(source);
        const button = screen.getByRole('button', { name: '复制代码' });
        expect(button.textContent).toBe('');
        expect(button.title).toBe('已复制');
        expect(document.querySelector('[aria-live="polite"]')?.textContent).toBe('已复制');
    });

    it('keeps the copy action available after the caller rejects copying', async () => {
        const copy = mock.fn(async () => { throw new Error('clipboard denied'); });
        await render(<Preview sourceCode="source" onCopyCode={copy}>Preview</Preview>);
        await fireEvent.click(screen.getByRole('button', { name: '复制代码' }));
        expect(screen.getByRole('button', { name: '复制代码' }).title).toBe('复制代码');
        expect(screen.queryByText('已复制')).toBeNull();
        expect(screen.getByRole('button', { name: '查看源码' }).getAttribute('aria-expanded')).toBe('false');
    });
});

describe('ComponentPreview safe content', () => {
    it('retains the highlighted text nodes when the host and code theme switch together', async () => {
        function ThemedPreview() {
            const [mode, setMode] = useState<'light' | 'dark'>('light');
            return <ConfigProvider colorMode={mode}>
                <Preview defaultExpanded codeTheme={mode} sourceCode="const count = 1;">
                    <Button onClick={() => setMode('dark')}>Dark</Button>
                </Preview>
            </ConfigProvider>;
        }
        const { container } = await render(<ThemedPreview />);
        const variable = () => container.querySelector('[data-token="variable"]');
        await waitFor(() => expect(variable()?.textContent).toBe('count'));
        const text = variable()!.firstChild;
        const frame = document.getElementById(screen.getByRole('button', { name: '收起源码' }).getAttribute('aria-controls')!)!;
        const light = frame.className;
        await fireEvent.click(screen.getByRole('button', { name: 'Dark' }));
        expect(frame.className).not.toBe(light);
        expect(variable()?.firstChild).toBe(text);
    });

    it('builds Markdown from native nodes without mounting raw HTML or script URLs', async () => {
        const { container } = await render(<Preview
            description={'**Bold** [Read](https://example.org/docs) [Unsafe](javascript:alert%281%29) <img src=x onerror=fail()>'}
        >Preview</Preview>);
        await waitFor(() => expect(container.querySelector('strong')?.textContent).toBe('Bold'));
        expect(container.querySelectorAll('a[href]')).toHaveLength(1);
        expect(container.querySelector('a[href]')?.getAttribute('href')).toBe('https://example.org/docs');
        expect(container.querySelector('img')).toBeNull();
        expect(container.textContent).toContain('<img src=x onerror=fail()>');
        expect(container.textContent).toContain('Unsafe');
    });

    it('shares the TSX AOT DOM highlighter and preserves the live editor across language changes', async () => {
        const source = 'const title = "<script>alert(1)</script>";\nconst view = <button onClick={save}>{useId()}</button>;';
        const children = <input aria-label="Editor" />;
        const view = await renderComponent(Preview, { sourceCode: source, children, defaultExpanded: true });
        const editor = screen.getByRole('textbox');
        const code = () => view.container.querySelector('pre > code');
        await waitFor(() => expect(code()?.querySelector('[data-token="aot"]')?.textContent).toBe('useId'));
        const event = code()?.querySelector('[data-token="event"]');
        expect(event?.textContent).toBe('onClick');
        expect(view.container.querySelector('.linenumber')?.textContent).toBe('1\n2');
        expect(code()?.textContent).toBe(source);
        expect(code()?.querySelector('script')).toBeNull();
        const panel = document.getElementById(screen.getByRole('button', { name: '收起源码' }).getAttribute('aria-controls')!);
        const originalTheme = panel?.className;
        await view.updateProps({ sourceCode: source, codeTheme: 'dark', children });
        expect(panel?.className).not.toBe(originalTheme);
        expect(code()?.querySelector('[data-token="event"]')).toBe(event);
        await view.updateProps({ sourceCode: 'def draft\nend', language: 'ruby', children });
        expect(code()?.textContent).toBe('def draft\nend');
        expect(code()?.childElementCount).toBe(0);
        expect(code()?.hasAttribute('aria-busy')).toBe(false);
        await view.updateProps({ sourceCode: source, language: 'unknown-language', children });
        await waitFor(() => expect(code()?.hasAttribute('aria-busy')).toBe(false));
        expect(code()?.getAttribute('data-source-language')).toBe('unknown-language');
        expect(code()?.textContent).toBe(source);
        expect(code()?.childElementCount).toBe(0);
        await view.updateProps({ sourceCode: source, language: 'tsx-aot-dom', children });
        expect(code()?.querySelector('[data-token="keyword"]')?.textContent).toBe('const');
        expect(screen.getByRole('textbox')).toBe(editor);
    });
});
