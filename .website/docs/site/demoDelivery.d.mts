export function isStandaloneDemo(id: string): boolean;
export function demoGroup(id: string): string;
export function createDemoLoader(
    importRuntime: () => Promise<typeof import("./demoRuntime.js")>,
    request: typeof fetch,
): (url: string) => Promise<ReturnType<typeof import("./demoRuntime.js").registerDemo>>;
