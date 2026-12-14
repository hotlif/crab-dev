import Prose from '../prose.js';
import type { ProseTag } from '../types.js';

export function checkProseTypes(tag: ProseTag) {
    const divRef = (node: HTMLDivElement | null) => { node?.focus(); };
    const semanticRef = (node: HTMLElement | null) => { node?.focus(); };
    const div = <Prose ref={divRef} size="base" />;
    const article = <Prose as="article" ref={semanticRef} invert />;
    const dynamic = <Prose as={tag} />;
    // @ts-expect-error A semantic root cannot be handed to a div-only callback.
    const mismatch = <Prose as="section" ref={divRef} />;
    // @ts-expect-error A changing tag cannot guarantee a div-only callback.
    const dynamicRef = <Prose as={tag} ref={divRef} />;
    // @ts-expect-error Prose supports only its documented root tags.
    const invalidTag = <Prose as="aside" />;
    return { div, article, dynamic, mismatch, dynamicRef, invalidTag };
}
