/** Load the source renderer only when a preview is first expanded. */
export function loadSource(): Promise<typeof import('./sourceCode.js')> {
    return import('./sourceCode.js');
}
