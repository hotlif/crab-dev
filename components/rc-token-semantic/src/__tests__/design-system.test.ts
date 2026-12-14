import { describe, expect, it } from '@crab-dev/wake/test';
import { defaultDesignSystem, designSystemRegistry } from '../design-system.js';
import { designColorContract } from '../design-theme.js';
import { designMotionContract } from '../design-type-motion.js';
import { densityGeometry } from '../density-geometry.js';
import token, { vars } from '../token.js';

describe('public design-system contract', () => {
    it('uses one registry for public identities, labels and the default', () => {
        expect(Object.keys(designSystemRegistry)).toEqual(['crab']);
        expect(Object.keys(designColorContract)).toEqual(Object.keys(designSystemRegistry));
        expect(defaultDesignSystem).toBe('crab');
        expect(designSystemRegistry.crab.label).toBe('Crab UI');
        expect(designSystemRegistry.crab.fullName).toBe('Crab UI');
    });

    it('keeps density presets separate from component-size roles', () => {
        const roles = ['navigation', 'item', 'gap', 'padding', 'cell-padding'] as const;
        for (const density of ['compact', 'standard', 'comfortable'] as const) {
            for (const role of roles) {
                expect(vars[`density.${density}.${role}`]).toBe(`--token-semantic-density-${density}-${role}`);
                expect(token.density[density][role]).toContain('--token-global-');
            }
        }
        for (const role of roles) {
            expect(token.density[role]).toContain(`--token-semantic-density-standard-${role}`);
        }
        for (const size of ['small', 'medium', 'large'] as const) {
            expect(token.sizing[size].control).not.toContain('--token-semantic-density-');
        }
        expect('sizing.middle.control' in vars).toBe(false);
    });

    it('keeps generated virtual geometry equal to the L2 CSS fallbacks', () => {
        for (const density of ['compact', 'standard', 'comfortable'] as const) {
            for (const metric of ['row', 'header', 'navigation', 'item'] as const) {
                expect(token.density[density][metric]).toContain(`${densityGeometry[density][metric]}px`);
            }
        }
    });
});

it('keeps feedback faster than short travel and short travel faster than panels', () => {
    const motion = designMotionContract.crab;
    for (const [name, value, duration] of [
        [token.motion.interaction, motion.interaction, '100ms'],
        [token.motion.effects.fast, motion.effectsFast, '100ms'],
        [token.motion.spatial.fast, motion.spatialFast, '150ms'],
        [token.motion.spatial.default, motion.spatialDefault, '200ms'],
    ]) {
        expect(value).toContain(duration);
        expect(name).toContain(value);
    }
});
