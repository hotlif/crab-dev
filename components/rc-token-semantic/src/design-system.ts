// Generated from library.manifest.json by generate:architecture. Do not edit.
export const designSystemRegistry = {
    "crab": {
        "label": "Crab UI",
        "fullName": "Crab UI",
        "source": "https://github.com/hotlif/crab-dev/blob/main/.website/docs/guides/design-styles.mdx"
    }
} as const;

export type DesignSystem = keyof typeof designSystemRegistry;

export const defaultDesignSystem: DesignSystem = "crab";

export const themeSelectors = { light: ':root, [data-theme="light"]', dark: '[data-theme="dark"]', forcedColors: '@media (forced-colors: active)' } as const;

export const designThemeSelectors = {
    "crab": {
        "light": "[data-crab-design=\"crab\"][data-theme=\"light\"]",
        "dark": "[data-crab-design=\"crab\"][data-theme=\"dark\"]"
    }
} as const;
