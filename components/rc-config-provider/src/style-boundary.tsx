import { bind, useId, type Child } from '@crab-dev/aot-dom';
import { createBrandTheme } from '@crab-dev/rc-token-semantic/provider';
import { useConfig } from './context.js';
import { densityStyles } from './size.js';
import type { ConfigValue } from './types.js';

/** One implementation for ordinary providers and native top-layer roots. */
export function createScopedBrandCss(brand: ReturnType<typeof createBrandTheme> | null, scopeId: string, designSystem: ConfigValue['designSystem']): string | null {
    return brand === null ? null : `@media (forced-colors: none) {${(['light', 'dark'] as const).map(mode =>
        `[data-crab-brand="${scopeId}"][data-theme="${mode}"][data-crab-design="${designSystem}"] {${Object.entries(brand[mode]).map(([name, value]) => `${name}:${value};`).join('')}}`,
    ).join('')}}`;
}

export interface ConfigStyleBoundary {
    attributes: {
        'data-crab-design': ConfigValue['designSystem'];
        'data-theme': ConfigValue['colorMode'];
        'data-crab-density': ConfigValue['density'];
        'data-crab-size': ConfigValue['size'];
        'data-crab-brand': string | undefined;
        dir: ConfigValue['direction'];
        lang: ConfigValue['locale'];
        nonce: ConfigValue['nonce'];
    };
    className: string;
    brandStyle: Child;
}

export function useBrand(seed: () => string | null) {
    return bind(() => {
        const color = seed();
        return color === null ? null : createBrandTheme(color);
    }, () => [seed()]);
}

export function useStyleBoundary(config: ConfigValue, brand: ReturnType<typeof useBrand>): ConfigStyleBoundary {
    const scopeId = encodeURIComponent(useId());
    const css = bind(() => createScopedBrandCss(brand(), scopeId, config.designSystem),
        () => [brand(), config.designSystem]);
    return {
        attributes: {
            get 'data-crab-design'() { return config.designSystem; },
            get 'data-theme'() { return config.colorMode; },
            get 'data-crab-density'() { return config.density; },
            get 'data-crab-size'() { return config.size; },
            get 'data-crab-brand'() { return brand() === null ? undefined : scopeId; },
            get dir() { return config.direction; },
            get lang() { return config.locale; },
            get nonce() { return config.nonce; },
        },
        get className() { return densityStyles[config.density]; },
        brandStyle: bind(() => brand() === null ? null :
            <style nonce={bind(() => config.nonce)} data-crab-brand-style={scopeId}>{css}</style>,
        () => [brand() !== null]),
    };
}

/** Native dialog roots cannot use the ordinary provider's div container. */
export function useConfigStyleBoundary(): ConfigStyleBoundary {
    const config = useConfig();
    return useStyleBoundary(config, useBrand(() => config.brandColor));
}
