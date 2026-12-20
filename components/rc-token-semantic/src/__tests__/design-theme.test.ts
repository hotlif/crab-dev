import { describe, expect, it } from '@crab-dev/wake/test';
import { createBrandTheme } from '../brand-theme.js';
import { designColorContract } from '../design-theme.js';
import { crabColorContract } from '../theme.js';
import token from '../token.js';

function colors(expression: string): readonly { lightness: number; chroma: number; hue: number }[] {
    return [...expression.matchAll(/oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g)].map(match => ({
        lightness: Number(match[1]),
        chroma: Number(match[2]),
        hue: Number(match[3]),
    }));
}

function strings(value: unknown): string[] {
    if (typeof value === 'string') return [value];
    if (typeof value !== 'object' || value === null) return [];
    return Object.values(value).flatMap(strings);
}

function fallbackLab(expression: string) {
    const [start, end, extra] = colors(expression).map(({ lightness: L, chroma, hue }) => {
        const angle = hue * Math.PI / 180;
        return { L, a: chroma * Math.cos(angle), b: chroma * Math.sin(angle), hue };
    });
    if (!start) throw new Error(`Expected an opaque OKLCh fallback: ${expression}`);
    if (!expression.includes('color-mix(')) return start;

    // The final fallback alone misses the tint on mixed surfaces and links.
    // The dark brand hover mixes two equal hues, also linear in OKLab.
    const amount = expression.match(/^color-mix\(in (oklab|oklch), .*? ([\d.]+)%, /);
    if (!amount || !end || extra || (amount[1] === 'oklch' && start.hue !== end.hue)) {
        throw new Error(`Unsupported color mix: ${expression}`);
    }
    const weight = Number(amount[2]) / 100;
    const mix = (first: number, second: number) => first * weight + second * (1 - weight);
    return { L: mix(start.L, end.L), a: mix(start.a, end.a), b: mix(start.b, end.b) };
}

function contrast(first: string, second: string, allowGamutMapping = false): number {
    // Evaluate the default OKLCh fallback in linear sRGB. L cubed alone
    // is only valid for neutral colors and cannot test brand chroma.
    // Consumer CSS-variable overrides require separate rendered evidence.
    const luminance = (expression: string) => {
        const { L, a, b } = fallbackLab(expression);
        const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
        const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
        const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
        const channels = [
            4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
        ];
        // Permit matrix rounding at black/white, not unreviewed gamut mapping.
        if (!allowGamutMapping && channels.some(channel => channel < -0.000001 || channel > 1.000001)) {
            throw new Error(`Out-of-sRGB contract color needs explicit handling: ${expression}`);
        }
        const [red, green, blue] = channels.map(channel => Math.max(0, Math.min(1, channel)));
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const a = luminance(first), b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe('design color contracts', () => {
    it('keeps normal and hovered links readable on every workspace and content surface', () => {
        for (const theme of [crabColorContract.light, crabColorContract.dark]) {
            for (const surface of [...Object.values(theme.surface), ...Object.values(theme.workspace)]) {
                expect(contrast(theme.text.link, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(theme.text.linkHover, surface)).toBeGreaterThanOrEqual(4.5);
            }
        }
    });

    it('supports dim backgrounds for light, dark and saturated custom link colors', () => {
        for (const seed of ['#1677ff', '#0088ff', '#DA15EE', '#000', '#fff', '#888', '#ff0', '#00f']) {
            const brand = createBrandTheme(seed);
            for (const mode of ['light', 'dark'] as const) {
                const { surface, workspace } = crabColorContract[mode];
                const link = brand[mode]['--token-semantic-color-text-link'];
                const hover = brand[mode]['--token-semantic-color-text-link-hover'];
                expect(link).not.toBe(hover);
                for (const background of [surface.dim, surface.bright, workspace.frame]) {
                    expect(contrast(link, background)).toBeGreaterThanOrEqual(4.5);
                    expect(contrast(hover, background)).toBeGreaterThanOrEqual(4.5);
                }
            }
        }
    });

    it('uses tide for selected controls and ink for supporting surfaces', () => {
        for (const theme of Object.values(crabColorContract)) {
            for (const value of strings(theme.secondary)) expect(value).toContain('--token-global-tide-');
            for (const value of strings(theme.tertiary)) expect(value).toContain('--token-global-ink-');
        }
    });
    it('pairs blue declarations, purple control flow and green comments with neutral editor surfaces', () => {
        for (const mode of ['light', 'dark'] as const) {
            const palette = token.color.code[mode];
            expect(colors(palette.background).at(-1)?.chroma).toBe(0);
            for (const [role, min, max] of [
                ['keyword', 240, 270], ['control', 310, 335], ['comment', 130, 145],
                ['string', 20, 45], ['function', 80, 110], ['type', 175, 225],
            ] as const) {
                const hue = colors(palette[role]).at(-1)!.hue;
                expect(hue).toBeGreaterThan(min);
                expect(hue).toBeLessThan(max);
            }
        }
    });

    it('keeps every syntax role readable on its independent code surface', () => {
        for (const mode of ['light', 'dark'] as const) {
            const palette = token.color.code[mode];
            for (const [role, foreground] of Object.entries(palette)) {
                if (role !== 'background') expect(contrast(foreground, palette.background)).toBeGreaterThanOrEqual(4.5);
            }
        }
    });

    it('uses the same Crab palette for component defaults and the stylesheet', () => {
        expect(designColorContract.crab).toBe(crabColorContract);
        expect(token.color.brand.primary).toContain('--token-global-tide-40');
        expect(crabColorContract.light.brand.primary).toContain('--token-global-tide-40');
        expect(crabColorContract.dark.brand.primary).toContain('--token-global-tide-80');
        expect(token.shape.control).toContain('8px');
        expect(token.shape.button).toContain('8px');
    });

    for (const designSystem of ['crab'] as const) {
        for (const colorMode of ['light', 'dark'] as const) {
            it(`keeps default primary/secondary text readable on ${designSystem}/${colorMode} surfaces`, () => {
                const theme = designColorContract[designSystem][colorMode];
                // Surface/workspace roles are ordinary content backgrounds.
                // Inverse, brand, selection and disabled roles have different
                // paired foregrounds and are not silently included here.
                for (const surface of [...Object.values(theme.surface), ...Object.values(theme.workspace)]) {
                    expect(contrast(theme.text.primary, surface)).toBeGreaterThanOrEqual(4.5);
                    expect(contrast(theme.text.secondary, surface)).toBeGreaterThanOrEqual(4.5);
                }
            });
        }
    }

    it('keeps text, filled actions, selections and focus indicators readable', () => {
        for (const theme of [crabColorContract.light, crabColorContract.dark]) {
            for (const surface of [...Object.values(theme.surface), ...Object.values(theme.workspace)]) {
                expect(contrast(theme.text.primary, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(theme.text.secondary, surface)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(theme.focusRing, surface)).toBeGreaterThanOrEqual(3);
            }
            for (const background of [theme.brand.primary, theme.brand.hover, theme.brand.active]) {
                expect(contrast(theme.text.onBrand, background)).toBeGreaterThanOrEqual(4.5);
            }
            expect(contrast(theme.text.inverse, theme.background.inverse)).toBeGreaterThanOrEqual(4.5);
            expect(contrast(theme.selection.foreground, theme.selection.background)).toBeGreaterThanOrEqual(4.5);
            expect(contrast(theme.selection.border, theme.selection.background)).toBeGreaterThanOrEqual(3);
            for (const accent of [theme.secondary, theme.tertiary]) {
                expect(contrast(accent.onPrimary, accent.primary)).toBeGreaterThanOrEqual(4.5);
                expect(contrast(accent.onContainer, accent.container)).toBeGreaterThanOrEqual(4.5);
            }
        }
    });

    it('keeps feedback pairs readable in both modes', () => {
        for (const theme of [crabColorContract.light, crabColorContract.dark]) {
            for (const feedback of Object.values(theme.feedback)) {
                for (const background of [feedback.background, feedback.backgroundHover]) {
                    expect(contrast(feedback.text, background, true)).toBeGreaterThanOrEqual(4.5);
                }
                for (const solid of [feedback.solid, feedback.solidHover, feedback.solidActive]) {
                    expect(contrast(feedback.onSolid, solid, true)).toBeGreaterThanOrEqual(4.5);
                }
            }
        }
    });
});

it('scales corners from check marks and tags through options to popovers', () => {
    expect(token.selection.checkbox.radius).toContain('4px');
    expect(token.status.tag.shape).toContain('6px');
    expect(token.field.option.radius).toContain('6px');
    expect(token.overlay.popover.shape).toContain('12px');
});

it('preserves light brand tints and keeps the dark canvas black regardless of brand', () => {
    const dark = crabColorContract.dark;
    for (const role of [dark.background.sunken, dark.background.surface, dark.surface.canvas, dark.surface.content, dark.workspace.content, dark.workspace.frame]) {
        expect(colors(role)).toEqual([{ lightness: 0, chroma: 0, hue: 0 }]);
    }
    for (const role of [...Object.values(dark.surface), ...Object.values(dark.workspace)]) {
        expect(role).not.toContain('--token-semantic-color-brand-primary');
        for (const color of colors(role)) expect(color.chroma).toBe(0);
    }
    const light = crabColorContract.light;
    for (const surface of [light.background.sunken, light.surface.low, light.surface.container, light.workspace.sidebar]) {
        expect(surface).toContain('--token-semantic-color-brand-primary');
    }
    for (const theme of Object.values(crabColorContract)) {
        for (const role of [theme.text.primary, theme.background.surface, ...strings(theme.feedback)]) {
            expect(role).not.toContain('--token-semantic-color-brand-primary');
        }
    }
});

it('keeps banner outlines quieter than their fills and leaves content visible through the tint', () => {
    expect(token.feedback.banner.tint).toContain('64%');
    expect(token.feedback.banner['border-tint']).toContain('32%');
});
