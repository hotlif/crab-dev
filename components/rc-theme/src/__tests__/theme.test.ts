import { describe, expect, it } from "@crab-dev/wake/test";
import { vars as globalVars } from "@crab-dev/rc-token-global";
import { createBrandTheme, vars as semanticVars } from "@crab-dev/rc-token-semantic";
import { readFile } from "node:fs/promises";
import { designColorContract, designFieldContract, designShapeContract, designThemeSelectors, crabColorContract, themeSelectors } from "../theme-values.js";

const allThemes = Object.values(designColorContract).flatMap(design => [design.light, design.dark]);

interface OklchColor {
    lightness: number;
    chroma: number;
    hue: number;
    alpha: number;
}

const oklchPattern = /oklch\(\s*([\d.]+)(%)?\s+([\d.]+)\s+([\d.]+)/gi;

function parseColors(value: string): OklchColor[] {
    return [...value.matchAll(oklchPattern)].map((match) => ({
        lightness: match[2] ? Number(match[1]) / 100 : Number(match[1]),
        chroma: Number(match[3]),
        hue: Number(match[4]),
        alpha: 1,
    }));
}

function mixHue(first: number, second: number, amount: number): number {
    const difference = ((second - first + 540) % 360) - 180;
    return (first + difference * amount + 360) % 360;
}

function resolveColor(value: string): OklchColor {
    // Resolve the terminal numeric fallback of a shared state-opacity variable.
    value = value.replace(/calc\((.*?) \* 100%\)/g, (_, expression: string) => {
        const fallback = expression.match(/,\s*([\d.]+)\)+$/)?.[1];
        if (fallback === undefined) throw new Error(`Unsupported opacity: ${expression}`);
        return `${Number(fallback) * 100}%`;
    });
    const colors = parseColors(value);
    if (colors.length === 0) throw new Error(`No OKLCh fallback in ${value}`);
    if (!value.includes("color-mix(")) return colors.at(-1)!;

    const percentage = value.match(/\)\)\s+(\d+)%/)?.[1];
    if (percentage === undefined) {
        throw new Error(`Unsupported color mix in ${value}`);
    }
    const firstAmount = Number(percentage) / 100;
    if (colors.length === 1 && value.includes('transparent')) {
        return { ...colors[0], alpha: firstAmount };
    }
    if (colors.length !== 2) {
        throw new Error(`Unsupported color mix in ${value}`);
    }
    const [first, second] = colors;
    if (value.includes("in oklab,")) {
        const a = first.chroma * Math.cos(first.hue * Math.PI / 180) * firstAmount
            + second.chroma * Math.cos(second.hue * Math.PI / 180) * (1 - firstAmount);
        const b = first.chroma * Math.sin(first.hue * Math.PI / 180) * firstAmount
            + second.chroma * Math.sin(second.hue * Math.PI / 180) * (1 - firstAmount);
        return {
            lightness: first.lightness * firstAmount + second.lightness * (1 - firstAmount),
            chroma: Math.hypot(a, b),
            hue: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360,
            alpha: 1,
        };
    }
    return {
        lightness: first.lightness * firstAmount + second.lightness * (1 - firstAmount),
        chroma: first.chroma * firstAmount + second.chroma * (1 - firstAmount),
        hue: mixHue(second.hue, first.hue, firstAmount),
        alpha: 1,
    };
}

function linearRgb(value: string): readonly [number, number, number, number] {
    const { lightness, chroma, hue, alpha } = resolveColor(value);
    const angle = (hue * Math.PI) / 180;
    const a = chroma * Math.cos(angle);
    const b = chroma * Math.sin(angle);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const clamp = (channel: number) => Math.max(0, Math.min(1, channel));
    const red = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
    const green = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
    const blue = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
    return [red, green, blue, alpha];
}

function relativeLuminance(value: string): number {
    const [red, green, blue] = linearRgb(value);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function compositedRelativeLuminance(value: string, backdrop: string): number {
    const [red, green, blue, alpha] = linearRgb(value);
    const [backdropRed, backdropGreen, backdropBlue] = linearRgb(backdrop);
    return (
        0.2126 * (red * alpha + backdropRed * (1 - alpha)) +
        0.7152 * (green * alpha + backdropGreen * (1 - alpha)) +
        0.0722 * (blue * alpha + backdropBlue * (1 - alpha))
    );
}

function contrastRatio(first: string, second: string): number {
    const firstLuminance = relativeLuminance(first);
    const secondLuminance = relativeLuminance(second);
    return (Math.max(firstLuminance, secondLuminance) + 0.05) / (Math.min(firstLuminance, secondLuminance) + 0.05);
}

function expectContrast(first: string, second: string, minimum: number): void {
    expect(contrastRatio(first, second)).toBeGreaterThanOrEqual(minimum);
}

function expectCompositedContrast(
    foreground: string,
    translucentBackground: string,
    backdrop: string,
    minimum: number,
): void {
    const foregroundLuminance = relativeLuminance(foreground);
    const backgroundLuminance = compositedRelativeLuminance(
        translucentBackground,
        backdrop,
    );
    const ratio =
        (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
        (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(minimum);
}

describe("theme color contract", () => {
    it('keeps surfaces and paired tonal content readable in all designs', () => {
        for (const theme of allThemes) {
            for (const surface of [...Object.values(theme.surface), ...Object.values(theme.workspace)]) {
                expectContrast(theme.text.primary, surface, 4.5);
                expectContrast(theme.text.secondary, surface, 4.5);
                expectContrast(theme.focusRing, surface, 3);
            }
            expectContrast(theme.brandContainer.foreground, theme.brandContainer.background, 4.5);
            for (const accent of [theme.secondary, theme.tertiary]) {
                expectContrast(accent.onPrimary, accent.primary, 4.5);
                expectContrast(accent.onContainer, accent.container, 4.5);
            }
        }
        const dark = crabColorContract.dark.surface;
        const lightness = [dark.lowest, dark.canvas, dark.low, dark.container, dark.high, dark.highest]
            .map(value => resolveColor(value).lightness);
        expect(lightness).toEqual([...lightness].sort((a, b) => a - b));
        expect(lightness.slice(0, 2)).toEqual([0, 0]);
        expect(new Set(lightness.slice(1)).size).toBe(5);
    });

    it('exposes CSS as the only theme consumption entry', async () => {
        const packageJson = JSON.parse(
            await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
        ) as { exports: Record<string, unknown> };
        expect(Object.keys(packageJson.exports)).toEqual([
            './css/index.css',
            './package.json',
        ]);
    });

    it("uses the public Light, Dark and forced-colors selectors", () => {
        expect(themeSelectors).toEqual({
            light: ':root, [data-theme="light"]',
            dark: '[data-theme="dark"]',
            forcedColors: "@media (forced-colors: active)",
        });
        expect(designThemeSelectors).toEqual({
            crab: {
                light: '[data-crab-design="crab"][data-theme="light"]',
                dark: '[data-crab-design="crab"][data-theme="dark"]',
            },
        });
    });

    it("keeps default Light and Dark text and focus indicators accessible", () => {
        for (const theme of allThemes) {
            expectContrast(theme.text.primary, theme.background.surface, 4.5);
            expectContrast(theme.text.secondary, theme.background.surface, 4.5);
            expectContrast(theme.text.tertiary, theme.background.surface, 4.5);
            expectContrast(theme.text.inverse, theme.background.inverse, 4.5);
            expectContrast(theme.border.strong, theme.background.surface, 3);
            for (const background of [
                theme.background.surface,
                theme.background.elevated,
                theme.background.sunken,
            ]) {
                expectContrast(theme.focusRing, background, 3);
            }
            for (const background of [
                theme.brand.primary,
                theme.brand.hover,
                theme.brand.active,
            ]) {
                expectContrast(theme.text.onBrand, background, 4.5);
            }
            expectContrast(theme.selection.foreground, theme.selection.background, 4.5);
            expectContrast(theme.selection.border, theme.selection.background, 3);
            expectContrast(theme.highlight.foreground, theme.highlight.background, 4.5);
            expectContrast(theme.highlight.foreground, theme.highlight.backgroundActive, 4.5);
            expectCompositedContrast(
                theme.text.primary,
                theme.fill.translucent,
                theme.background.surface,
                4.5,
            );
        }
        for (const theme of [crabColorContract.light, crabColorContract.dark]) {
            expectContrast(theme.border.default, theme.background.surface, 3);
            expectContrast(theme.border.hover, theme.background.surface, 3);
        }
    });

    it("derives focus shadows from the canonical focus ring variable", () => {
        for (const theme of allThemes) {
            expect(theme.focusShadow).toContain(
                "var(--token-semantic-color-focus-ring,",
            );
            expect(theme.focusShadow).toContain(
                "var(--token-semantic-color-border-focus,",
            );
        }
    });

    it('keeps switch thumbs distinct from their tracks', () => {
        for (const theme of allThemes) {
            expectContrast(theme.control.thumb, theme.control.track, 3);
            expectContrast(theme.control.thumb, theme.control.trackHover, 3);
        }
    });

    it('keeps unselected toggle thumbs visible on the actual track surface', () => {
        for (const theme of allThemes) {
            expectContrast(theme.control.toggleThumb, theme.surface.highest, 1.2);
        }
        expectContrast(crabColorContract.dark.control.toggleThumb, crabColorContract.dark.surface.highest, 3);
    });

    it('pairs the tide brand with a readable foreground', () => {
        expect(crabColorContract.light.brand.primary).toContain('--token-global-tide-40');
        expect(crabColorContract.dark.brand.primary).toContain('--token-global-tide-80');
        for (const theme of [crabColorContract.light, crabColorContract.dark]) {
            for (const value of [theme.brand.primary, theme.brand.hover, theme.brand.active]) {
                expect(resolveColor(value).chroma).toBeGreaterThan(0.01);
            }
        }
    });

    it("separates resting, hovered and pressed surfaces on a black canvas", () => {
        const { background, surface, feedback } = crabColorContract.dark;
        const raised = resolveColor(surface.raised).lightness;
        const hover = resolveColor(background.hoverSubtle);
        const pressed = resolveColor(background.activeSubtle);
        expect(hover.lightness - raised).toBeGreaterThan(0.04);
        expect(pressed.lightness - hover.lightness).toBeGreaterThan(0.025);
        expect(hover.chroma).toBeLessThan(0.001);
        expect(pressed.chroma).toBeLessThan(0.001);
        for (const status of Object.values(feedback)) {
            const rest = resolveColor(status.background);
            expect(rest.lightness).toBeGreaterThan(raised);
            expect(resolveColor(status.backgroundHover).lightness - rest.lightness).toBeGreaterThan(0.03);
        }
    });

    it("keeps every feedback role readable in Light and Dark", () => {
        for (const theme of allThemes) {
            for (const feedback of Object.values(theme.feedback)) {
                expectContrast(feedback.text, feedback.background, 4.5);
                expectContrast(feedback.text, feedback.backgroundHover, 4.5);
                expectContrast(feedback.icon, feedback.background, 3);
                expectContrast(feedback.icon, feedback.backgroundHover, 3);
                expectContrast(feedback.border, feedback.background, 3);
                expectContrast(feedback.border, feedback.backgroundHover, 3);
                for (const solid of [
                    feedback.solid,
                    feedback.solidHover,
                    feedback.solidActive,
                ]) {
                    expectContrast(feedback.onSolid, solid, 4.5);
                }
            }
        }
        for (const feedback of [crabColorContract.dark.feedback.success, crabColorContract.dark.feedback.warning, crabColorContract.dark.feedback.info]) {
            expect(feedback.background).toContain("18%");
            expect(feedback.backgroundHover).toContain("26%");
        }
    });

    it("declares default Light before Dark so nested and runtime overrides win", async () => {
        const themeSource = await readFile(new URL("../theme.ts", import.meta.url), "utf8");
        const lightRule = themeSource.search(/:root,\s*\[data-theme="light"\],/);
        const darkRule = themeSource.search(/\[data-theme="dark"\]\s*\{/);
        expect(lightRule).toBeGreaterThanOrEqual(0);
        expect(darkRule).toBeGreaterThan(lightRule);

        const root = document.documentElement;
        root.removeAttribute("data-theme");
        expect(root.matches(":root")).toBe(true);

        const nested = document.createElement("section");
        nested.dataset.theme = "dark";
        root.append(nested);
        expect(nested.matches(themeSelectors.dark)).toBe(true);

        root.dataset.theme = "dark";
        expect(root.matches(themeSelectors.dark)).toBe(true);
        root.dataset.theme = "light";
        expect(root.matches('[data-theme="light"]')).toBe(true);
        nested.remove();
        root.removeAttribute("data-theme");
    });


    it('selects exactly one design and mode for nested and updated boundaries', () => {
        const outer = document.createElement('section');
        outer.dataset.crabDesign = 'crab';
        outer.dataset.theme = 'dark';
        const inner = document.createElement('section');
        outer.append(inner);
        for (const design of ['crab'] as const) {
            for (const mode of ['light', 'dark'] as const) {
                inner.dataset.crabDesign = design;
                inner.dataset.theme = mode;
                for (const candidateDesign of ['crab'] as const) {
                    for (const candidateMode of ['light', 'dark'] as const) {
                        expect(inner.matches(designThemeSelectors[candidateDesign][candidateMode]))
                            .toBe(candidateDesign === design && candidateMode === mode);
                    }
                }
                expect(outer.matches(designThemeSelectors.crab.dark)).toBe(true);
            }
        }
        inner.removeAttribute('data-theme');
        expect(inner.matches(designThemeSelectors.crab.light)).toBe(false);
    });

    it('uses only published variables in every stylesheet imported by the theme entry', async () => {
        const entry = await readFile(new URL('../index.ts', import.meta.url), 'utf8');
        const modules = [...entry.matchAll(/import\s+['"]\.\/([\w-]+)\.js['"]/g)].map(match => match[1]);
        expect(modules).toContain('theme');
        const published = new Set<string>([...Object.values(globalVars), ...Object.values(semanticVars)]);
        const unknown = new Set<string>();
        for (const name of modules) {
            const source = await readFile(new URL(`../${name}.ts`, import.meta.url), 'utf8');
            expect(source).not.toMatch(/--token-global-[\w-]+\s*:/);
            for (const variable of source.match(/--token-(?:global|semantic)-[\w-]+/g) ?? []) {
                if (!published.has(variable)) unknown.add(`${name}: ${variable}`);
            }
        }
        expect([...unknown]).toEqual([]);
    });

    // A boundary can match both a mode-specific rule and a shared selector list.
    function themeDeclarations(source: string, selector: string): string {
        const normal = source.replaceAll('\r\n', '\n').split('@media (forced-colors: active)')[0].split('globalStyle`')[1];
        return normal.split('\n    }').flatMap(block => {
            const [selectors, body] = block.replace(/\/\*[\s\S]*?\*\//g, '').split(' {\n');
            return selectors.split(',').some(item => item.trim() === selector) ? [body] : [];
        }).join('\n');
    }

    it('resets every themed property across both modes', async () => {
        const source = await readFile(new URL('../theme.ts', import.meta.url), 'utf8');
        const ruleFor = (selector: string) => themeDeclarations(source, selector);
        const declarations = (selector: string) => [...ruleFor(selector).matchAll(/(--token-semantic-[\w-]+):/g)]
            .map(match => match[1]).sort();
        const crab = declarations(designThemeSelectors.crab.light);
        const brand = createBrandTheme('#08c');
        expect(crab).toContain('--token-semantic-color-brand-primary');
        expect(crab).toContain('--token-semantic-color-selection-background');
        expect(crab).toContain('--token-semantic-shape-button');
        expect(crab).toContain('--token-semantic-color-border-card');
        expect(crab).toContain('--token-semantic-shadow-card');
        expect(crab).toContain('--token-semantic-shadow-overlay');
        expect(crab).toContain('--token-semantic-form-layout-columns');
        expect(crab).toContain('--token-semantic-form-field-columns');
        expect(crab).toContain('--token-semantic-form-field-control-column');
        expect(crab).toContain('--token-semantic-form-field-inline');
        expect(crab).toContain('--token-semantic-field-required-color');
        expect(crab).toContain('--token-semantic-field-required-order');
        expect(crab).toContain('--token-semantic-field-required-gap');
        for (const design of ['crab'] as const) {
            for (const mode of ['light', 'dark'] as const) {
                const selector = designThemeSelectors[design][mode];
                expect(declarations(selector)).toEqual(crab);
                for (const variable of Object.keys(brand[mode])) expect(crab).toContain(variable);
                const rule = ruleFor(selector);
                expect(rule).toContain('color-scheme: ' + mode + ';');
                expect(rule).not.toContain(mode === 'light' ? '${color.dark.' : '${color.light.');
                const colorReference = design === 'crab' ? 'color' : design;
                expect(rule).toContain('--token-semantic-color-brand-primary: ${' + colorReference + '.' + mode + '.brand.primary};');
                expect(rule).toContain('--token-semantic-shape-control: ${shape.' + design + '.shape.control};');
                expect(rule).toContain('--token-semantic-shadow-overlay: ${shape.' + design + '.shadow.overlay};');
                expect(rule).toContain('--token-semantic-form-layout-columns: ${field.' + design + '.formLayoutColumns};');
                expect(rule).toContain('--token-semantic-form-field-columns: ${field.' + design + '.formFieldColumns};');
                expect(rule).toContain('--token-semantic-form-field-control-column: ${field.' + design + '.formFieldControlColumn};');
                expect(rule).toContain('--token-semantic-form-field-inline: ${field.' + design + '.formFieldInline};');
                expect(rule).toContain('--token-semantic-field-required-color: ${field.' + design + '.requiredColor};');
                expect(rule).toContain('--token-semantic-field-required-order: ${field.' + design + '.requiredOrder};');
                expect(rule).toContain('--token-semantic-field-required-gap: ${field.' + design + '.requiredGap};');
            }
        }
    });

    it('preserves the control silhouette across pressed and selected states', () => {
        const { shape } = designShapeContract.crab;
        expect(shape.control).toContain('8px');
        expect(shape.card).toContain('12px');
        expect(shape.overlay).toContain('16px');
        expect(shape.button).toBe(shape.control);
        expect(shape.buttonPressed).toBe(shape.button);
        expect(shape.buttonSelected).toBe(shape.button);
    });

    it('defines all multiline size geometries and resets them at every design/mode boundary', async () => {
        const terminalLength = (value: string) => Number(value.match(/([\d.]+)px\)+$/)?.[1]);
        const expected = {
            crab: { min: [32, 40, 48], inline: [8, 12, 16], block: [4, 8, 12] },
        } as const;
        const source = await readFile(new URL('../theme.ts', import.meta.url), 'utf8');
        for (const design of ['crab'] as const) {
            for (const [index, size] of (['small', 'medium', 'large'] as const).entries()) {
                const geometry = designFieldContract[design].multiline[size];
                                expect(terminalLength(geometry.minHeight)).toBe(expected[design].min[index]);
                expect(terminalLength(geometry.paddingInline)).toBe(expected[design].inline[index]);
                expect(terminalLength(geometry.paddingBlock)).toBe(expected[design].block[index]);
                expect(terminalLength(geometry.filledPaddingTop)).toBe(expected[design].block[index]);
                expect(terminalLength(geometry.filledPaddingBottom)).toBe(expected[design].block[index]);
                for (const [role, property] of [
                    ['min-height', 'minHeight'], ['padding-inline', 'paddingInline'], ['padding-block', 'paddingBlock'],
                    ['filled-padding-top', 'filledPaddingTop'], ['filled-padding-bottom', 'filledPaddingBottom'],
                ]) {
                    const declaration = '--token-semantic-field-multiline-' + size + '-' + role + ': ${field.' + design + '.multiline.' + size + '.' + property + '};';
                    expect(source.split(declaration)).toHaveLength(2);
                    for (const selector of [':root', '[data-theme="light"]', '[data-theme="dark"]',
                        designThemeSelectors[design].light, designThemeSelectors[design].dark]) {
                        expect(themeDeclarations(source, selector)).toContain(declaration);
                    }
                }
            }
        }
    });

    it('defines the fixed label layout for Crab UI', () => {
        const crab = designFieldContract.crab;
        expect(crab.controlMinHeight).toBe('0px');
        expect(crab.requiredColor).toBe('initial');
        expect(crab.requiredOrder).toBe('1');
        expect(crab.inputFontSize).toContain('16px');
        expect(crab.controlIconPaddingInline).toContain('12px');
        expect(crab.iconSize).toContain('20px');
        expect(crab.iconGap).toContain('8px');
        const terminalLength = (value: string) => Number(value.match(/([\d.]+)px\)+$/)?.[1]);
        expect(terminalLength(crab.controlIconPaddingInline) + terminalLength(crab.iconSize) + terminalLength(crab.iconGap)).toBe(40);
        expect(crab.labelPrefixMarginInline).toBe('0px');
        expect(crab.labelFontSize).toContain('14px');
        expect(crab.layoutControlRow).toBe('2');
        expect(crab.layoutLabelRow).toBe('1');
        expect(crab.filledBorderWidth).toBe('1px');
        expect(terminalLength(crab.filledBorderRadius)).toBe(8);
        expect(crab.filledShadowFocus).toBe(crab.outlinedShadowFocus);
        expect(crab.filledShadowError).toBe(crab.outlinedShadowError);
        expect(crab.filledShadowWarning).toBe(crab.outlinedShadowWarning);
        expect(crab.disabledColor).toContain('38%');
        expect(crab.disabledBorderColor).toContain('12%');
        expect(crab.disabledFilledBackground).toContain('4%');
    });

    it('keeps form label alignment in the design contract while standalone fields retain their rows', () => {
        const crab = designFieldContract.crab;
        expect(crab.formLayoutColumns).toBe('auto minmax(0, 1fr) auto');
        expect(crab.formFieldColumns).toBe('minmax(0, 1fr)');
        expect(crab.formFieldControlColumn).toBe('1 / -1');
        expect(crab.formFieldInline).toBe('0');
    });

    it("uses only the supported forced-color keywords and removes decorative shadows", async () => {
        const themeSource = await readFile(new URL("../theme.ts", import.meta.url), "utf8");
        const forcedColors = themeSource.slice(themeSource.indexOf("@media (forced-colors: active)"));
        const systemColors = new Set(forcedColors.match(/\b(?:CanvasText|Canvas|GrayText|HighlightText|Highlight)\b/g));
        expect(systemColors).toEqual(new Set(["Canvas", "CanvasText", "GrayText", "Highlight", "HighlightText"]));
        expect(forcedColors).not.toMatch(/\b(?:LinkText|Mark|MarkText)\b/);
        expect(forcedColors).toContain('[data-crab-design][data-theme]');
        expect(forcedColors).toContain("--token-semantic-shadow-card: none");
        expect(forcedColors).toContain("--token-semantic-shadow-control: none");
        expect(forcedColors).toContain("--token-semantic-shadow-float: none");
        expect(forcedColors).toContain("--token-semantic-shadow-overlay: none");
        expect(forcedColors).toContain("--token-semantic-shadow-focus-ring: 0 0 0 3px Highlight");
    });
});
