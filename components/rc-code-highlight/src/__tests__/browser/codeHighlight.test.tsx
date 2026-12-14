import { expect, it } from '@crab-dev/wake/test';
import { render } from '@crab-dev/wake/test/dom';
import CodeHighlight from '../../../esm/index.mjs';
import css from '../../../.cache/browser-css.json';

it('distinguishes TSX roles on both editor surfaces at a consistent weight', async () => {
    const code = 'const open = useState(false); return <Card ref={node} title="Report" onClick={() => toggle(1)}><p>{open}</p></Card>';
    const { container } = await render(<>
        <style>{css}</style>
        <section data-theme="light"><CodeHighlight code={code} /></section>
    </>);
    const boundary = container.querySelector('section')!;
    const block = boundary.querySelector('code')!;
    const style = (kind: string) => getComputedStyle(block.querySelector(`[data-token="${kind}"]`)!);
    for (const mode of ['light', 'dark']) {
        boundary.setAttribute('data-theme', mode);
        const colors = ['keyword', 'control', 'string', 'number', 'function', 'variable', 'component'].map(kind => style(kind).color);
        expect(new Set(colors).size).toBe(colors.length);
        expect(style('tag').color).not.toBe(style('component').color);
        expect(style('literal').color).toBe(style('keyword').color);
        expect(style('aot').color).toBe(style('function').color);
        expect(style('event').color).toBe(style('attribute').color);
        expect(style('aot-attribute').color).toBe(style('attribute').color);
        expect(style('attribute').color).not.toBe(style('number').color);
        expect(style('aot').fontWeight).toBe(getComputedStyle(block).fontWeight);
        expect(style('event').fontWeight).toBe(getComputedStyle(block).fontWeight);
        expect(getComputedStyle(block).fontVariantLigatures).toBe('none');
    }
});

it('inherits the nearest color scheme without replacing highlighted text', async () => {
    const { container } = await render(<>
        <style>{css}</style>
        <div data-theme="dark"><section data-theme="light"><CodeHighlight code="const count = useState(0)" /></section></div>
    </>);
    const boundary = container.querySelector('section')!;
    const block = boundary.querySelector('pre')!;
    const binding = block.querySelector('[data-token="aot"]')!;
    const light = getComputedStyle(binding).color;
    const paper = getComputedStyle(block).backgroundColor;
    expect(light).not.toBe(getComputedStyle(block).color);
    boundary.setAttribute('data-theme', 'dark');
    expect(block.querySelector('[data-token="aot"]')).toBe(binding);
    expect(getComputedStyle(binding).color).not.toBe(light);
    expect(getComputedStyle(block).backgroundColor).not.toBe(paper);
});

it('keeps long lines keyboard-scrollable inside a narrow flex parent', async () => {
    const code = 'const value = "' + 'x'.repeat(120) + '";';
    const { container } = await render(<>
        <style>{css}</style>
        <div style={{ display: 'flex', width: '240px' }}>
            <CodeHighlight code={code} aria-label="代码示例" />
        </div>
    </>);
    const pre = container.querySelector('pre')!;
    expect(pre.getBoundingClientRect().width).toBeLessThanOrEqual(240);
    expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
    expect(pre.tabIndex).toBe(0);
    pre.focus();
    expect(document.activeElement).toBe(pre);
    pre.scrollLeft = pre.scrollWidth;
    expect(pre.scrollLeft).toBeGreaterThan(0);
    expect(pre.textContent).toBe(code);
});
