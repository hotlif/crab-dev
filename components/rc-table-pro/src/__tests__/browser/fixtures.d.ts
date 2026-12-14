declare module '*/.cache/browser-css.json' {
    const css: string;
    export default css;
}

declare module '*/.cache/sidebar-demo.mjs' {
    const ActualSidebarDemo: () => import('@crab-dev/aot-dom').Mountable;
    export default ActualSidebarDemo;
    export const RefreshDemo: () => import('@crab-dev/aot-dom').Mountable;
}
