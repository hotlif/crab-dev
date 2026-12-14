import { mkdir, writeFile } from 'node:fs/promises';
import token from '../src/token.ts';

// Resolve the token references at build time. Consumers only load static CSS.
const color = role => `light-dark(${token.light[role].color}, ${token.dark[role].color})`;
const block = 'pre[data-language="tsx-aot-dom"]';
const css = `${block} {
    box-sizing: border-box;
    min-inline-size: 0;
    max-inline-size: 100%;
    margin: 0;
    padding: ${token.root.padding};
    overflow: auto;
    border-radius: ${token.root['border-radius']};
    background: ${color('surface')};
    color: ${color('foreground')};
    font: ${token.root['font-size']}/${token.root['line-height']} ${token.root['font-family']};
    text-align: start;
    white-space: pre;
    tab-size: 4;
}
${block}:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
${block} > code { font: inherit; font-variant-ligatures: none; color: inherit; background: transparent; padding: 0; white-space: inherit; }
${block} [data-token="comment"] { color: ${color('comment')}; }
${block} :is([data-token="keyword"], [data-token="literal"]) { color: ${color('keyword')}; }
${block} [data-token="control"] { color: ${color('control')}; }
${block} :is([data-token="string"], [data-token="regex"]) { color: ${color('string')}; }
${block} [data-token="number"] { color: ${color('number')}; }
${block} [data-token="variable"] { color: ${color('variable')}; }
${block} :is([data-token="function"], [data-token="aot"]) { color: ${color('function')}; }
${block} :is([data-token="type"], [data-token="component"]) { color: ${color('type')}; }
${block} [data-token="tag"] { color: ${color('tag')}; }
${block} :is([data-token="attribute"], [data-token="event"], [data-token="aot-attribute"]) { color: ${color('attribute')}; }
`;

await mkdir('css', { recursive: true });
await writeFile('css/index.css', css);
