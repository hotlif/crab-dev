/** Whether a source label can be displayed using the TSX AOT DOM scanner. */
export function isCodeHighlightLanguage(language: string): boolean {
    return /^(?:tsx-aot-dom|aot-dom|[jt]sx?|javascript|typescript)$/i.test(language);
}
