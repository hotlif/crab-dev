import { expect, it } from '@crab-dev/wake/test';
import { render, renderComponent } from '@crab-dev/wake/test/dom';
import CodeHighlight from '../codeHighlight.js';

it('colors tokens without interpreting any source as HTML or normalizing whitespace', async () => {
    const code = '\r\n\tconst view = <img onError={fail} alt="&amp;" />;\n</code><script>fail()</script>\n';
    const { container } = await render(<CodeHighlight code={code} aria-label="示例" />);
    const source = container.querySelector('pre[aria-label="示例"] > code');
    expect(source?.textContent).toBe(code);
    expect(container.querySelector('img, script')).toBeNull();
    expect(source?.querySelector('[data-token="event"]')?.textContent).toBe('onError');
});

it('keeps the token nodes on unrelated updates and replaces the text only when code changes', async () => {
    const code = 'const count = 1;\n'.repeat(100);
    const view = await renderComponent(CodeHighlight, { code, title: 'A' });
    const block = view.container.querySelector('code')!;
    const first = block.firstChild;
    const last = block.lastChild;
    expect(block.childElementCount).toBe(300);
    expect(block.querySelector('[data-token="variable"]')?.textContent).toBe('count');
    await view.updateProps({ code, title: 'B' });
    expect(view.container.querySelector('pre')?.title).toBe('B');
    expect(block.firstChild).toBe(first);
    expect(block.lastChild).toBe(last);
    await view.updateProps({ code: 'useState(0)' });
    expect(block.textContent).toBe('useState(0)');
    expect(block.querySelector('[data-token="aot"]')?.textContent).toBe('useState');
    await view.updateProps({ code: '' });
    expect(block.childNodes.length).toBe(0);
});
