import { expect, it } from '@crab-dev/wake/test';
import { selectFiles } from '../selection.js';

it('accepts extensions and MIME patterns, validates every file and counts accepted entries only', () => {
    const files = [
        new File(['a'], 'a.DOCX'),
        new File(['b'], 'b', { type: 'text/plain' }),
        new File(['abc'], 'big.png', { type: 'image/png' }),
        new File(['d'], 'd', { type: 'image/jpeg' }),
        new File(['e'], 'e', { type: 'image/webp' }),
        new File(['f'], 'f', { type: 'application/json' }),
    ];
    const { accepted, rejected } = selectFiles(files, {
        multiple: true, accept: ' .docx, IMAGE/*, text/plain ', maxSize: 1, maxCount: 4,
    }, 1);
    expect(accepted).toEqual([files[0], files[1], files[3]]);
    expect(rejected.map(row => [row.file.name, row.reason])).toEqual([
        ['big.png', 'size'], ['e', 'count'], ['f', 'type'],
    ]);
});

it('replaces one file or accepts a directory as a batch', () => {
    const files = [new File([], 'a'), new File([], 'b')];
    expect(selectFiles(files, {}, 1).accepted).toEqual([files[0]]);
    expect(selectFiles(files, { directory: true }, 1).accepted).toEqual(files);
    expect(selectFiles(files, { maxCount: 0 }, 0).accepted).toEqual([]);
});
