declare module '*/.cache/browser-css.json' {
    const css: string;
    export default css;
}

declare module '*/esm/index.mjs' {
    const Progress: typeof import('../../progress.js')['default'];
    export default Progress;
}
