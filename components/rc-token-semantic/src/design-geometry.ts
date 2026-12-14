import type { DesignSystem } from "./design-system.js";
import palette from "@crab-dev/rc-token-global";
import { defineTokens } from "@crab-dev/css";

/** Component geometry stays in L2 so nested design boundaries restore every role. */
export const designMetricsContract: Record<DesignSystem, DesignMetrics> = defineTokens({
    crab: {
        tab: { small: palette.size[32], medium: palette.size[36], large: palette.size[40], icon: palette.space[5], gap: palette.space[2] },
        dialog: { padding: palette.space[5], fontSize: palette.font.size.xl, lineHeight: palette.line.height["20-28"], fontWeight: palette.font.weight.regular },
        toggle: {
            small: { width: palette.space[7], height: palette.space[4], handle: palette.space[3], inset: palette.space["0-5"] },
            medium: { width: palette.size[40], height: palette.space[6], handle: palette.space[5], inset: palette.space["0-5"] },
            large: { width: palette.size[52], height: palette.size[32], handle: palette.space[6], inset: palette.space[1] },
            layoutBlock: palette.size[36], layoutInline: palette.space[0],
            stateLayer: palette.size[32], border: palette.space["0-5"],
        },
    },
});

/** Single-line sizes are independent of density and multiline content height. */
export const designFieldSizeContract: Record<DesignSystem, Record<"small" | "medium" | "large", string>> = defineTokens({
    crab: { small: palette.size[32], medium: palette.size[40], large: palette.size[48] },
});

/** Complete text-field layout roles; nested design boundaries reset each role. */
export const designFieldContract: Record<DesignSystem, DesignField> = defineTokens({
    crab: {
        formLayoutColumns: `auto minmax(0, 1fr) auto`,
        formFieldColumns: `minmax(0, 1fr)`,
        formFieldControlColumn: `1 / -1`,
        formFieldInline: `0`,
        layoutControlRow: `2`,
        layoutLabelRow: `1`,
        layoutSupportRow: `3`,
        layoutRowGap: `${palette.space["1"]}`,
        controlMinHeight: `0px`,
        controlPaddingInline: `${palette.space["3"]}`,
        controlIconPaddingInline: `${palette.space["3"]}`,
        iconSize: `${palette.space["5"]}`,
        iconGap: `${palette.space["2"]}`,
        inputFontSize: `${palette.font.size.md}`,
        inputLineHeight: `${palette.space["6"]}`,
        labelAlign: `center`,
        labelMarginInline: `0px`,
        labelPrefixMarginInline: `0px`,
        labelFontSize: `${palette.font.size.sm}`,
        labelLineHeight: `${palette.space["5"]}`,
        labelEmptyPlaceholderColor: `var(--token-semantic-color-text-secondary, ${palette.ink["30"]})`,
        labelEmptyPlaceholderColorDisabled: `var(--token-semantic-field-disabled-color)`,
        // Reset the custom property at this boundary so its consuming color uses
        // the token's `inherit` fallback, rather than an outer design's error color.
        requiredColor: `initial`,
        requiredOrder: `1`,
        requiredGap: `${palette.space["1"]}`,
        outlinedBorderColor: `var(--token-semantic-color-border-default)`,
        outlinedBorderColorHover: `var(--token-semantic-color-border-hover)`,
        outlinedBorderColorFocus: `var(--token-semantic-color-border-focus)`,
        outlinedShadowFocus: `var(--token-semantic-field-control-shadow-focus)`,
        outlinedBorderColorError: `var(--token-semantic-color-feedback-error-border)`,
        outlinedBorderColorWarning: `var(--token-semantic-color-feedback-warning-border)`,
        outlinedShadowError: `var(--token-semantic-field-control-shadow-error)`,
        outlinedShadowWarning: `var(--token-semantic-field-control-shadow-warning)`,
        filledBorderRadius: `${palette.radius["4"]}`,
        filledBorderWidth: `1px`,
        filledBackgroundColor: `var(--token-semantic-color-surface-low, ${palette.ink["96"]})`,
        filledBackgroundColorHover: `var(--token-semantic-color-surface-container, ${palette.ink["94"]})`,
        filledBorderColor: `var(--token-semantic-color-border-default)`,
        filledBorderColorHover: `var(--token-semantic-color-border-hover)`,
        filledBorderColorFocus: `var(--token-semantic-color-border-focus)`,
        filledShadowFocus: `var(--token-semantic-field-control-shadow-focus)`,
        filledShadowError: `var(--token-semantic-field-control-shadow-error)`,
        filledShadowWarning: `var(--token-semantic-field-control-shadow-warning)`,
        supportPaddingInline: `0px`,
        disabledColor: `color-mix(in oklch, var(--token-semantic-color-text-primary, ${palette.ink["10"]}) 38%, transparent)`,
        disabledBorderColor: `color-mix(in oklch, var(--token-semantic-color-text-primary, ${palette.ink["10"]}) 12%, transparent)`,
        disabledFilledBorderColor: `color-mix(in oklch, var(--token-semantic-color-text-primary, ${palette.ink["10"]}) 12%, transparent)`,
        disabledFilledBackground: `color-mix(in oklch, var(--token-semantic-color-text-primary, ${palette.ink["10"]}) 4%, transparent)`,
        inputMultilinePaddingBlock: `${palette.space["2"]}`,
        inputMultilineFilledPaddingTop: `${palette.space["2"]}`,
        inputMultilineFilledPaddingBottom: `${palette.space["2"]}`,
        // Crab desktop extension: content/rows can grow beyond these minima.
        multiline: {
            small: { minHeight: palette.size[32], paddingInline: palette.space[2], paddingBlock: palette.space[1], filledPaddingTop: palette.space[1], filledPaddingBottom: palette.space[1] },
            medium: { minHeight: palette.size[40], paddingInline: palette.space[3], paddingBlock: palette.space[2], filledPaddingTop: palette.space[2], filledPaddingBottom: palette.space[2] },
            large: { minHeight: palette.size[48], paddingInline: palette.space[4], paddingBlock: palette.space[3], filledPaddingTop: palette.space[3], filledPaddingBottom: palette.space[3] },
        },
    },
});

export const designShapeContract: Record<DesignSystem, DesignShape> = defineTokens({
    crab: {
        radius: { md: palette.radius[4], xl: palette.radius[8] },
        shape: {
            control: palette.radius[4], card: palette.radius[6], overlay: palette.radius[8],
            button: palette.radius[4], buttonSelected: palette.radius[4], buttonPressed: palette.radius[4],
        },
        shadow: {
            control: palette.shadow.xs, float: palette.shadow.md, overlay: palette.shadow.lg,
            card: palette.shadow.xs, cardHover: palette.shadow.md,
        },
    },
});

export interface DesignMetrics {
    "tab": {
        "small": string;
        "medium": string;
        "large": string;
        "icon": string;
        "gap": string;
    };
    "dialog": {
        "padding": string;
        "fontSize": string;
        "lineHeight": string;
        "fontWeight": string;
    };
    "toggle": {
        "layoutBlock": string;
        "layoutInline": string;
        "small": {
            "width": string;
            "height": string;
            "handle": string;
            "inset": string;
        };
        "medium": {
            "width": string;
            "height": string;
            "handle": string;
            "inset": string;
        };
        "large": {
            "width": string;
            "height": string;
            "handle": string;
            "inset": string;
        };
        "stateLayer": string;
        "border": string;
    };
}

export interface DesignField {
    "formLayoutColumns": string;
    "formFieldColumns": string;
    "formFieldControlColumn": string;
    "formFieldInline": string;
    "layoutControlRow": string;
    "layoutLabelRow": string;
    "layoutSupportRow": string;
    "layoutRowGap": string;
    "controlMinHeight": string;
    "controlPaddingInline": string;
    "controlIconPaddingInline": string;
    "iconSize": string;
    "iconGap": string;
    "inputFontSize": string;
    "inputLineHeight": string;
    "labelAlign": string;
    "labelMarginInline": string;
    "labelPrefixMarginInline": string;
    "labelFontSize": string;
    "labelLineHeight": string;
    "labelEmptyPlaceholderColor": string;
    "labelEmptyPlaceholderColorDisabled": string;
    "requiredColor": string;
    "requiredOrder": string;
    "requiredGap": string;
    "outlinedBorderColor": string;
    "outlinedBorderColorHover": string;
    "outlinedBorderColorFocus": string;
    "outlinedShadowFocus": string;
    "outlinedBorderColorError": string;
    "outlinedBorderColorWarning": string;
    "outlinedShadowError": string;
    "outlinedShadowWarning": string;
    "filledBorderRadius": string;
    "filledBorderWidth": string;
    "filledBackgroundColor": string;
    "filledBackgroundColorHover": string;
    "filledBorderColor": string;
    "filledBorderColorHover": string;
    "filledBorderColorFocus": string;
    "filledShadowFocus": string;
    "filledShadowError": string;
    "filledShadowWarning": string;
    "supportPaddingInline": string;
    "disabledColor": string;
    "disabledBorderColor": string;
    "disabledFilledBorderColor": string;
    "disabledFilledBackground": string;
    "inputMultilinePaddingBlock": string;
    "inputMultilineFilledPaddingTop": string;
    "inputMultilineFilledPaddingBottom": string;
    "multiline": {
        "small": {
            "minHeight": string;
            "paddingInline": string;
            "paddingBlock": string;
            "filledPaddingTop": string;
            "filledPaddingBottom": string;
        };
        "medium": {
            "minHeight": string;
            "paddingInline": string;
            "paddingBlock": string;
            "filledPaddingTop": string;
            "filledPaddingBottom": string;
        };
        "large": {
            "minHeight": string;
            "paddingInline": string;
            "paddingBlock": string;
            "filledPaddingTop": string;
            "filledPaddingBottom": string;
        };
    };
}

export interface DesignShape {
    "radius": {
        "md": string;
        "xl": string;
    };
    "shape": {
        "control": string;
        "card": string;
        "overlay": string;
        "button": string;
        "buttonSelected": string;
        "buttonPressed": string;
    };
    "shadow": {
        "control": string;
        "float": string;
        "overlay": string;
        "card": string;
        "cardHover": string;
    };
}
