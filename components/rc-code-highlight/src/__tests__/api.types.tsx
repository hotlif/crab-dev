import CodeHighlight from '../codeHighlight.js';

export function examples() {
    const ok = <CodeHighlight code="" ref={node => { node?.focus(); }} aria-label="源码" />;
    // @ts-expect-error The code string is required.
    const missing = <CodeHighlight />;
    // @ts-expect-error The block has a single source of text.
    const children = <CodeHighlight code="x">y</CodeHighlight>;
    // @ts-expect-error Only TSX AOT DOM is supported.
    const other = <CodeHighlight code="x" language="python" />;
    return { ok, missing, children, other };
}
