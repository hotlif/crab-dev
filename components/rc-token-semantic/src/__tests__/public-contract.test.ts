import { describe, expect, it } from '@crab-dev/wake/test';
import globalTokens, { vars as globalVars } from '@crab-dev/rc-token-global';
import semanticTokens, { TokenVars, createBrandTheme, defaultDesignSystem, densityGeometry, designSystemRegistry, vars } from '../index.js';
import * as provider from '../provider.js';

type TokenTree = { readonly [key: string]: string | TokenTree };

function leaves(tokens: TokenTree, prefix = ''): [string, string][] {
    return Object.entries(tokens).flatMap(([name, value]): [string, string][] => {
        const key = prefix + name;
        return typeof value === 'string' ? [[key, value]] : leaves(value, key + '.');
    });
}

describe('public token entry points', () => {
    for (const [layer, tokens, names] of [
        ['global', globalTokens, globalVars],
        ['semantic', semanticTokens, vars],
    ] as const) {
        it(`exposes one named CSS variable and a standalone fallback for every ${layer} token`, () => {
            const entries = leaves(tokens);
            expect(entries.map(([key]) => key).sort()).toEqual(Object.keys(names).sort());
            expect(new Set(Object.values(names)).size).toBe(entries.length);
            const byKey: Readonly<Record<string, string>> = names;
            for (const [key, value] of entries) {
                const property = `--token-${layer}-${key.replaceAll('.', '-')}`;
                expect(byKey[key]).toBe(property);
                expect(value).toMatch(new RegExp(`^var\\(${property}, .+\\)$`));
                expect(value).not.toContain('$ref(');
            }
        });
    }

    it('keeps the documented global scale usable with numeric and hyphenated keys', () => {
        expect(globalTokens.blue[600]).toBe('var(--token-global-blue-600, oklch(0.546 0.245 262))');
        expect(globalTokens.space['0-5']).toBe('var(--token-global-space-0-5, 2px)');
        expect(globalTokens['z-index'][10]).toBe('var(--token-global-z-index-10, 1000)');
        expect(semanticTokens.size['touch-target']).toContain(globalTokens.size[48]);
        expect(semanticTokens.space['card-padding']).toContain(globalTokens.space[4]);
        expect(semanticTokens.surface.card.padding.medium).toContain(globalTokens.space[4]);
        expect(semanticTokens.space['page-padding']).toContain(globalTokens.space[4]);
        expect(semanticTokens.space['group-gap']).toContain(globalTokens.space[6]);
    });

    it('preserves the exact L1 fallback within every semantic reference, including nested aliases', () => {
        const globalNames: Readonly<Record<string, string>> = globalVars;
        const values = new Map(leaves(globalTokens).map(([key, value]) => [globalNames[key], value]));
        const semanticNames = new Set<string>(Object.values(vars));
        for (const [, expression] of leaves(semanticTokens)) {
            for (const ref of expression.matchAll(/var\((--token-(global|semantic)-[\w-]+)/g)) {
                if (ref[2] === 'global') {
                    const fallback = values.get(ref[1]);
                    if (fallback === undefined) throw new Error(`Unknown global token ${ref[1]}`);
                    expect(expression.slice(ref.index, ref.index + fallback.length)).toBe(fallback);
                } else {
                    expect(semanticNames.has(ref[1])).toBe(true);
                }
            }
        }
    });

    it('keeps provider variable names, design defaults and virtual layout metrics in sync with the public API', () => {
        expect(provider.defaultDesignSystem).toBe(defaultDesignSystem);
        expect(provider.designSystemRegistry).toEqual(designSystemRegistry);
        expect(provider.densityGeometry).toEqual(densityGeometry);
        const publicNames: Readonly<Record<string, string>> = vars;
        for (const [role, variable] of Object.entries(provider.vars)) {
            expect(variable).toBe(publicNames[role]);
        }
    });

    it('shares public brand variables across both modes and the lightweight provider entry', () => {
        expect(TokenVars).toEqual(vars);
        const theme = createBrandTheme('#08C');
        expect(provider.createBrandTheme('#0088cc')).toEqual(theme);
        const providerNames = new Set<string>(Object.values(provider.vars));
        for (const mode of [theme.light, theme.dark]) {
            for (const name of Object.keys(mode)) expect(providerNames.has(name)).toBe(true);
        }
        expect(provider.density).toEqual(semanticTokens.density);
    });
});
