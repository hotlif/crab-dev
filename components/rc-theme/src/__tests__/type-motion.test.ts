import { describe, expect, it } from '@crab-dev/wake/test';
import { readFile } from 'node:fs/promises';
import token, { vars, type DesignSystem } from '@crab-dev/rc-token-semantic';
import { designTypographyContract, designMotionContract } from '../type-motion-values.js';

const designs = ['crab'] as const satisfies readonly DesignSystem[];

function declaredProperties(source: string, design: DesignSystem): string[] {
    const selector = `[data-crab-design='${design}'] {`;
    const start = source.indexOf(selector);
    expect(start).toBeGreaterThanOrEqual(0);
    const block = source.slice(start, source.indexOf('\n    }', start));
    return [...block.matchAll(/(--token-semantic-[\w-]+):/g)].map(match => match[1]).sort();
}

describe('complete design typography and motion', () => {
    it('restores every public typography and motion role at each design boundary', async () => {
        const typographySource = await readFile(new URL('../typography-theme.ts', import.meta.url), 'utf8');
        const motionSource = await readFile(new URL('../motion-theme.ts', import.meta.url), 'utf8');
        const typographyRoles = Object.entries(vars)
            .filter(([role]) => role.startsWith('typography.') || role.startsWith('font.'))
            .map(([, variable]) => variable).sort();
        const motionRoles = Object.entries(vars)
            .filter(([role]) => role.startsWith('motion.'))
            .map(([, variable]) => variable).sort();
        for (const design of designs) {
            expect(declaredProperties(typographySource, design)).toEqual(typographyRoles);
            expect(declaredProperties(motionSource, design)).toEqual(motionRoles);
        }
    });

    it('preserves the Crab UI type scale', () => {
        for (const role of ['display', 'headline', 'title', 'body', 'label', 'caption'] as const) {
            const style = designTypographyContract.crab.legacy[role];
            expect(token.typography[role]['font-size']).toContain(style.fontSize);
            expect(token.typography[role]['font-weight']).toContain(style.fontWeight);
            expect(token.typography[role]['line-height']).toContain(style.lineHeight);
        }
    });

    it('uses non-overshooting spatial motion', () => {
        expect(token.motion.spatial.default).toContain(designMotionContract.crab.spatialDefault);
        expect(token.motion.effects.default).toContain(designMotionContract.crab.effectsDefault);
        for (const design of ['crab'] as const) {
            for (const value of Object.values(designMotionContract[design])) {
                expect(value).not.toContain('expressive-spatial');
            }
        }
    });
});
