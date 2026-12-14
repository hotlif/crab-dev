import { expect, it } from '@crab-dev/wake/test';
import semantic from '@crab-dev/rc-token-semantic';
import token from '../token.js';

it('aligns inherited actions with adjacent single-line fields without changing explicit sizes', () => {
    for (const size of ['small', 'medium', 'large'] as const) {
        expect(token.size.inherited[size].height).toContain(semantic.sizing[size].field);
    }
    expect(token.size.medium.height).toContain(semantic.action.button.s.height);
});
