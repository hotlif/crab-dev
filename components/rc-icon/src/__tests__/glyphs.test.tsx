import { expect, it } from '@crab-dev/wake/test';
import { render } from '@crab-dev/wake/test/dom';
import * as glyphs from '../glyphs.js';

it('includes the file transfer controls and the shared feedback set', () => {
    for (const name of ['Upload', 'Download', 'Image', 'File', 'Folder', 'Eye', 'Retry', 'Play', 'Pause', 'Trash',
        'Close', 'Check', 'Success', 'Info', 'Warning', 'Error']) {
        expect(Object.hasOwn(glyphs, name + 'Icon')).toBe(true);
    }
});

it('gives every built-in glyph a distinct, accessible drawing on the same grid', async () => {
    const entries = Object.entries(glyphs);
    const { container } = await render(<div>
        {entries.map(([name, Glyph]) => <Glyph key={name} size={18} label={name} />)}
    </div>);
    const drawings = new Set<string>();
    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBe(entries.length);
    icons.forEach((svg, i) => {
        expect(svg.getAttribute('aria-label')).toBe(entries[i]?.[0]);
        expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
        expect(svg.getAttribute('width')).toBe('18');
        const path = svg.querySelector('path')!.getAttribute('d')!;
        expect(path.startsWith('M')).toBe(true);
        drawings.add(path);
    });
    expect(drawings.size).toBe(entries.length);
});
