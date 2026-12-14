declare module '*/.cache/browser-css.json' {
    const css: string;
    export default css;
}

declare module '*/esm/index.mjs' {
    const CodeHighlight: typeof import('../../codeHighlight.js')['default'];
    export default CodeHighlight;
}
