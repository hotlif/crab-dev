import { expect, it } from '@crab-dev/wake/test';
import { isCodeHighlightLanguage } from '../language.js';

it('routes only TSX and its JS and TS subsets to the AOT DOM scanner', () => {
    for (const language of ['tsx-aot-dom', 'aot-dom', 'tsx', 'TS', 'TypeScript', 'jsx', 'js', 'JavaScript']) {
        expect(isCodeHighlightLanguage(language)).toBe(true);
    }
    for (const language of ['', 'text', 'css', 'unknown', 'json', 'javascript-extra']) {
        expect(isCodeHighlightLanguage(language)).toBe(false);
    }
});
