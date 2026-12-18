export function isStandaloneDemo(id: string): boolean;
export function demoGroup(id: string): string;
export function createDemoLoader(
    importRuntime: () => Promise<typeof import("./demoRuntime.js")>,
    request: typeof fetch,
): (url: string) => Promise<ReturnType<typeof import("./demoRuntime.js").registerDemo>>;
export function demoMargin(connection: { saveData?: boolean; effectiveType?: string } | undefined, fast: boolean): number;
export function createDemoIntent(warm: (key: string) => Promise<void>): {
    cancel(): void;
    schedule(key: string): void;
};
export function scheduleDemoAssets(env: Window, warm: () => void): () => void;
