import { it, expect } from '@crab-dev/wake/test';
import { render, screen, fireEvent } from '@crab-dev/wake/test/dom';
import Gallery from '../../docs/demos/gallery.demo.js';
import * as glyphs from '../glyphs.js';

it('filters the full icon gallery by export name or Chinese meaning, retaining the search input', async () => {
    const { container } = await render(<Gallery />);
    const field = screen.getByRole('textbox', { name: '筛选图标' }) as HTMLInputElement;
    const results = () => Array.from(container.querySelectorAll('li:not([hidden]) code'), item => item.textContent);
    expect(results().sort()).toEqual(Object.keys(glyphs).sort());
    const search = async (text: string) => {
        field.value = text;
        await fireEvent.input(field);
    };
    await search(' seARCH ');
    expect(results()).toEqual(['SearchIcon']);
    await search('上传');
    expect(results()).toEqual(['UploadIcon']);
    await search('不存在');
    expect(results()).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toContain('没有匹配的图标');
    await search('');
    expect(results()).toHaveLength(Object.keys(glyphs).length);
    expect(screen.getByRole('textbox', { name: '筛选图标' })).toBe(field);
});
