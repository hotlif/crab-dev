declare module '*/.cache/browser-css.json' {
    const css: string;
    export default css;
}

declare module '*/esm/index.mjs' {
    const Dialog: typeof import('../../dialog.js')['default'];
    export const useConfirm: typeof import('../../hooks/useConfirm.js')['default'];
    export default Dialog;
}
