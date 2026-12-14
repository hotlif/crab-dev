import { bind, useCell, useEffect } from '@crab-dev/aot-dom';
import type { Child } from '@crab-dev/aot-dom';

interface MarkdownNode {
    type: string;
    children?: readonly MarkdownNode[];
    value?: string;
    url?: string;
    title?: string | null;
    alt?: string | null;
    ordered?: boolean | null;
    start?: number | null;
    depth?: number;
    identifier?: string;
}

export function safeURL(value: string): boolean {
    // A fixed base lets the platform parse control characters and relative links
    // consistently, even if the preview is hosted in an about:blank iframe.
    try {
        return /^(?:https?|mailto|tel|irc|ircs|xmpp):$/.test(new URL(value, 'https://example.invalid/').protocol);
    } catch {
        return false;
    }
}

function renderMarkdown(root: MarkdownNode): Child {
    const definitions = new Map<string, MarkdownNode>();
    for (const node of root.children ?? []) {
        if (node.type === 'definition' && node.identifier && !definitions.has(node.identifier)) definitions.set(node.identifier, node);
    }
    function render(node: MarkdownNode): Child {
        const children = node.children?.map(render);
        switch (node.type) {
            case 'definition': return null;
            case 'paragraph': return <p>{children}</p>;
            case 'emphasis': return <em>{children}</em>;
            case 'strong': return <strong>{children}</strong>;
            case 'inlineCode': return <code>{node.value}</code>;
            case 'code': return <pre><code>{node.value}</code></pre>;
            case 'blockquote': return <blockquote>{children}</blockquote>;
            case 'break': return <br />;
            case 'thematicBreak': return <hr />;
            case 'list': return node.ordered ? <ol start={node.start ?? undefined}>{children}</ol> : <ul>{children}</ul>;
            case 'listItem': return <li>{children}</li>;
            case 'heading': {
                const Heading = (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const)[(node.depth ?? 1) - 1] ?? 'h1';
                return <Heading>{children}</Heading>;
            }
            case 'linkReference':
            case 'imageReference':
            case 'image':
            case 'link': {
                const target = node.identifier ? definitions.get(node.identifier) : node;
                const image = node.type === 'image' || node.type === 'imageReference';
                if (!target?.url || !safeURL(target.url)) return image ? node.alt : children;
                const title = target.title ?? undefined;
                return image
                    ? <img src={target.url} alt={node.alt ?? ''} title={title} />
                    : <a href={target.url} title={title}>{children}</a>;
            }
            // Raw HTML and code are always literal text, never injected markup.
            default: return node.value ?? children;
        }
    }
    return render(root);
}

export function Description(props: { text: string }) {
    const [parser, setParser] = useCell<typeof import('mdast-util-from-markdown') | undefined>(undefined);
    useEffect(() => {
        let active = true;
        void import('mdast-util-from-markdown').then(module => {
            if (active) setParser(module);
        }, () => { /* The readable plain text remains available offline. */ });
        return () => { active = false; };
    }, []);
    return <>{bind(() => {
        const module = parser();
        return module ? renderMarkdown(module.fromMarkdown(props.text)) : <p>{props.text}</p>;
    }, () => [parser(), props.text])}</>;
}
