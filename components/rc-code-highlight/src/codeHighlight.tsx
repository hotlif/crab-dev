import { useLayoutEffect, useRef } from '@crab-dev/aot-dom';
import { scan } from './scan.js';
import type { CodeHighlightProps } from './types.js';

// A single binding owns the code block. Token nodes have no listeners or effects.
function paint(target: HTMLElement, code: string) {
    const doc = target.ownerDocument;
    const content = doc.createDocumentFragment();
    let cursor = 0;
    scan(code, (kind, start, end) => {
        if (start > cursor) content.append(code.slice(cursor, start));
        const span = doc.createElement('span');
        span.setAttribute('data-token', kind);
        span.textContent = code.slice(start, end);
        content.append(span);
        cursor = end;
    });
    if (cursor < code.length) content.append(code.slice(cursor));
    target.replaceChildren(content);
}

export default function CodeHighlight({ code, ...rest }: CodeHighlightProps) {
    const target = useRef<HTMLElement>(null);
    useLayoutEffect(() => {
        paint(target.current!, code);
    }, () => [code]);
    return (
        <pre dir="ltr" tabIndex={0} {...rest} data-language="tsx-aot-dom">
            <code ref={target} />
        </pre>
    );
}
