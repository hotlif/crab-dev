import { defineTokens } from '@crab-dev/css';
import palette from '@crab-dev/rc-token-global';
import type { DesignSystem } from './design-system.js';

interface TypographyStyle {
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
}

interface TypescaleStyle extends TypographyStyle {
    emphasizedWeight: string;
}

export interface DesignTypography {
    fontFamily: string;
    font: {
        lineHeight: string;
        bodySize: string;
        headingSize: string;
        subheadSize: string;
        captionSize: string;
        bodyWeight: string;
        labelWeight: string;
        headingWeight: string;
        strongWeight: string;
    };
    legacy: Record<'display' | 'headline' | 'title' | 'body' | 'label' | 'caption', TypographyStyle>;
    typescale: Record<'displayLarge' | 'displayMedium' | 'displaySmall' | 'headlineLarge' | 'headlineMedium' | 'headlineSmall' | 'titleLarge' | 'titleMedium' | 'titleSmall' | 'bodyLarge' | 'bodyMedium' | 'bodySmall' | 'labelLarge' | 'labelMedium' | 'labelSmall', TypescaleStyle>;
}

export const designTypographyContract: Record<DesignSystem, DesignTypography> = defineTokens({
    crab: {
        fontFamily: palette.font.family.material,
        font: {
            lineHeight: palette.line.height.normal,
            bodySize: palette.font.size.sm,
            headingSize: palette.font.size["22"],
            subheadSize: palette.font.size["md"],
            captionSize: palette.font.size.xs,
            bodyWeight: palette.font.weight.regular,
            labelWeight: palette.font.weight.medium,
            headingWeight: palette.font.weight.regular,
            strongWeight: palette.font.weight.bold,
        },
        legacy: {
            display: { fontSize: palette.font.size["36"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["36-44"] },
            headline: { fontSize: palette.font.size["3xl"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["28-36"] },
            title: { fontSize: palette.font.size["22"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["22-28"] },
            body: { fontSize: palette.font.size["sm"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["14-20"] },
            label: { fontSize: palette.font.size["sm"], fontWeight: palette.font.weight.medium, lineHeight: palette.line.height["14-20"] },
            caption: { fontSize: palette.font.size["xs"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["12-16"] },
        },
        typescale: {
            displayLarge: { fontSize: palette.font.size["57"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["57-64"], emphasizedWeight: palette.font.weight.medium },
            displayMedium: { fontSize: palette.font.size["45"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["45-52"], emphasizedWeight: palette.font.weight.medium },
            displaySmall: { fontSize: palette.font.size["36"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["36-44"], emphasizedWeight: palette.font.weight.medium },
            headlineLarge: { fontSize: palette.font.size["4xl"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["32-40"], emphasizedWeight: palette.font.weight.medium },
            headlineMedium: { fontSize: palette.font.size["3xl"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["28-36"], emphasizedWeight: palette.font.weight.medium },
            headlineSmall: { fontSize: palette.font.size["2xl"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["24-32"], emphasizedWeight: palette.font.weight.medium },
            titleLarge: { fontSize: palette.font.size["22"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["22-28"], emphasizedWeight: palette.font.weight.medium },
            titleMedium: { fontSize: palette.font.size["md"], fontWeight: palette.font.weight.medium, lineHeight: palette.line.height["16-24"], emphasizedWeight: palette.font.weight.bold },
            titleSmall: { fontSize: palette.font.size["sm"], fontWeight: palette.font.weight.medium, lineHeight: palette.line.height["14-20"], emphasizedWeight: palette.font.weight.bold },
            bodyLarge: { fontSize: palette.font.size["md"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["16-24"], emphasizedWeight: palette.font.weight.medium },
            bodyMedium: { fontSize: palette.font.size["sm"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["14-20"], emphasizedWeight: palette.font.weight.medium },
            bodySmall: { fontSize: palette.font.size["xs"], fontWeight: palette.font.weight.regular, lineHeight: palette.line.height["12-16"], emphasizedWeight: palette.font.weight.medium },
            labelLarge: { fontSize: palette.font.size["sm"], fontWeight: palette.font.weight.medium, lineHeight: palette.line.height["14-20"], emphasizedWeight: palette.font.weight.bold },
            labelMedium: { fontSize: palette.font.size["xs"], fontWeight: palette.font.weight.medium, lineHeight: palette.line.height["12-16"], emphasizedWeight: palette.font.weight.bold },
            labelSmall: { fontSize: palette.font.size["11"], fontWeight: palette.font.weight.medium, lineHeight: palette.line.height["11-16"], emphasizedWeight: palette.font.weight.bold },
        },
    },
} satisfies Record<DesignSystem, DesignTypography>);

export interface DesignMotion {
    interaction: string;
    fade: string;
    expand: string;
    slideEnter: string;
    slideExit: string;
    sheetEnterDuration: string;
    sheetExitDuration: string;
    sheetEasing: string;
    layout: string;
    easingSpatialDefault: string;
    spatialFast: string;
    spatialDefault: string;
    spatialSlow: string;
    effectsFast: string;
    effectsDefault: string;
    effectsSlow: string;
}

export const designMotionContract: Record<DesignSystem, DesignMotion> = defineTokens({
    crab: {
        interaction: `${palette.duration.fast} ${palette.easing["expressive-effects-fast"]}`,
        fade: `${palette.duration["normal"]} ${palette.easing["expressive-effects-default"]}`,
        expand: `${palette.duration.normal} ${palette.easing.out}`,
        slideEnter: `${palette.duration.normal} ${palette.easing.out}`,
        slideExit: `${palette.duration.normal} ${palette.easing.out}`,
        sheetEnterDuration: palette.duration.slow,
        sheetExitDuration: palette.duration.normal,
        sheetEasing: palette.easing.material,
        layout: `${palette.duration["normal"]} ${palette.easing["out"]}`,
        easingSpatialDefault: palette.easing.out,
        spatialFast: `${palette.duration["150"]} ${palette.easing.out}`,
        spatialDefault: `${palette.duration.normal} ${palette.easing.out}`,
        spatialSlow: `${palette.duration.slow} ${palette.easing.out}`,
        effectsFast: `${palette.duration.fast} ${palette.easing["expressive-effects-fast"]}`,
        effectsDefault: `${palette.duration["normal"]} ${palette.easing["expressive-effects-default"]}`,
        effectsSlow: `${palette.duration["slow"]} ${palette.easing["expressive-effects-slow"]}`,
    },
} satisfies Record<DesignSystem, DesignMotion>);
