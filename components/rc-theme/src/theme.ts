import { globalStyle } from "@crab-dev/css";
import { crabColorContract as color, designShapeContract as shape, designFieldContract as field, designFieldSizeContract as fieldSizes, designMetricsContract as metrics } from "./theme-values.js";

// Derived surface and tonal aliases resolve at each consumer, so a descendant
// overriding a legacy L2 variable is not frozen to the root computed value.
// globalStyle is intentionally a compile-time side-effect expression.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
globalStyle`
    :root,
    [data-theme="light"],
    [data-crab-design="crab"][data-theme="light"] {
        color-scheme: light;
        --token-semantic-color-workspace-frame: ${color.light.workspace.frame};
        --token-semantic-color-workspace-toolbar: ${color.light.workspace.toolbar};
        --token-semantic-color-workspace-sidebar: ${color.light.workspace.sidebar};
        --token-semantic-color-workspace-content: ${color.light.workspace.content};
        --token-semantic-color-surface-container: ${color.light.surface.container};
        --token-semantic-color-surface-overlay: ${color.light.surface.overlay};
        --token-semantic-color-surface-lowest: ${color.light.surface.lowest};
        --token-semantic-color-surface-low: ${color.light.surface.low};
        --token-semantic-color-surface-high: ${color.light.surface.high};
        --token-semantic-color-surface-highest: ${color.light.surface.highest};
        --token-semantic-color-surface-dim: ${color.light.surface.dim};
        --token-semantic-color-surface-bright: ${color.light.surface.bright};
        --token-semantic-color-secondary-primary: ${color.light.secondary.primary};
        --token-semantic-color-secondary-on-primary: ${color.light.secondary.onPrimary};
        --token-semantic-color-secondary-container: ${color.light.secondary.container};
        --token-semantic-color-secondary-on-container: ${color.light.secondary.onContainer};
        --token-semantic-color-tertiary-primary: ${color.light.tertiary.primary};
        --token-semantic-color-tertiary-on-primary: ${color.light.tertiary.onPrimary};
        --token-semantic-color-tertiary-container: ${color.light.tertiary.container};
        --token-semantic-color-tertiary-on-container: ${color.light.tertiary.onContainer};
        --token-semantic-color-control-thumb: ${color.light.control.thumb};
        --token-semantic-color-control-toggle-thumb: ${color.light.control.toggleThumb};
        --token-semantic-color-control-track: ${color.light.control.track};
        --token-semantic-color-control-track-hover: ${color.light.control.trackHover};
        --token-semantic-color-brand-primary: ${color.light.brand.primary};
        --token-semantic-color-brand-primary-hover: ${color.light.brand.hover};
        --token-semantic-color-brand-primary-active: ${color.light.brand.active};
        --token-semantic-color-brand-primary-subtle: ${color.light.brand.subtle};

        --token-semantic-color-background-surface: ${color.light.background.surface};
        --token-semantic-color-background-elevated: ${color.light.background.elevated};
        --token-semantic-color-background-sunken: ${color.light.background.sunken};
        --token-semantic-color-background-inverse: ${color.light.background.inverse};
        --token-semantic-color-background-overlay: ${color.light.background.overlay};
        --token-semantic-color-background-disabled: ${color.light.background.disabled};
        --token-semantic-color-background-hover-subtle: ${color.light.background.hoverSubtle};
        --token-semantic-color-background-active-subtle: ${color.light.background.activeSubtle};
        --token-semantic-color-background-selected: ${color.light.background.selected};

        --token-semantic-color-text-primary: ${color.light.text.primary};
        --token-semantic-color-text-secondary: ${color.light.text.secondary};
        --token-semantic-color-text-tertiary: ${color.light.text.tertiary};
        --token-semantic-color-text-on-brand: ${color.light.text.onBrand};
        --token-semantic-color-text-inverse: ${color.light.text.inverse};
        --token-semantic-color-text-disabled: ${color.light.text.disabled};
        --token-semantic-color-text-link: ${color.light.text.link};
        --token-semantic-color-text-link-hover: ${color.light.text.linkHover};

        --token-semantic-color-border-subtle: ${color.light.border.subtle};
        --token-semantic-color-border-default: ${color.light.border.default};
        --token-semantic-color-border-hover: ${color.light.border.hover};
        --token-semantic-color-border-strong: ${color.light.border.strong};
        --token-semantic-color-border-focus: ${color.light.border.focus};
        --token-semantic-color-border-error: ${color.light.border.error};
        --token-semantic-color-focus-ring: ${color.light.focusRing};

        --token-semantic-color-selection-background: ${color.light.selection.background};
        --token-semantic-color-selection-border: ${color.light.selection.border};
        --token-semantic-color-selection-foreground: ${color.light.selection.foreground};
        --token-semantic-color-highlight-background: ${color.light.highlight.background};
        --token-semantic-color-highlight-background-active: ${color.light.highlight.backgroundActive};
        --token-semantic-color-highlight-foreground: ${color.light.highlight.foreground};

        --token-semantic-color-feedback-error-text: ${color.light.feedback.error.text};
        --token-semantic-color-feedback-error-icon: ${color.light.feedback.error.icon};
        --token-semantic-color-feedback-error-border: ${color.light.feedback.error.border};
        --token-semantic-color-feedback-error-background: ${color.light.feedback.error.background};
        --token-semantic-color-feedback-error-background-hover: ${color.light.feedback.error.backgroundHover};
        --token-semantic-color-feedback-error-solid: ${color.light.feedback.error.solid};
        --token-semantic-color-feedback-error-solid-hover: ${color.light.feedback.error.solidHover};
        --token-semantic-color-feedback-error-solid-active: ${color.light.feedback.error.solidActive};
        --token-semantic-color-feedback-error-on-solid: ${color.light.feedback.error.onSolid};

        --token-semantic-color-feedback-success-text: ${color.light.feedback.success.text};
        --token-semantic-color-feedback-success-icon: ${color.light.feedback.success.icon};
        --token-semantic-color-feedback-success-border: ${color.light.feedback.success.border};
        --token-semantic-color-feedback-success-background: ${color.light.feedback.success.background};
        --token-semantic-color-feedback-success-background-hover: ${color.light.feedback.success.backgroundHover};
        --token-semantic-color-feedback-success-solid: ${color.light.feedback.success.solid};
        --token-semantic-color-feedback-success-solid-hover: ${color.light.feedback.success.solidHover};
        --token-semantic-color-feedback-success-solid-active: ${color.light.feedback.success.solidActive};
        --token-semantic-color-feedback-success-on-solid: ${color.light.feedback.success.onSolid};

        --token-semantic-color-feedback-warning-text: ${color.light.feedback.warning.text};
        --token-semantic-color-feedback-warning-icon: ${color.light.feedback.warning.icon};
        --token-semantic-color-feedback-warning-border: ${color.light.feedback.warning.border};
        --token-semantic-color-feedback-warning-background: ${color.light.feedback.warning.background};
        --token-semantic-color-feedback-warning-background-hover: ${color.light.feedback.warning.backgroundHover};
        --token-semantic-color-feedback-warning-solid: ${color.light.feedback.warning.solid};
        --token-semantic-color-feedback-warning-solid-hover: ${color.light.feedback.warning.solidHover};
        --token-semantic-color-feedback-warning-solid-active: ${color.light.feedback.warning.solidActive};
        --token-semantic-color-feedback-warning-on-solid: ${color.light.feedback.warning.onSolid};

        --token-semantic-color-feedback-info-text: ${color.light.feedback.info.text};
        --token-semantic-color-feedback-info-icon: ${color.light.feedback.info.icon};
        --token-semantic-color-feedback-info-border: ${color.light.feedback.info.border};
        --token-semantic-color-feedback-info-background: ${color.light.feedback.info.background};
        --token-semantic-color-feedback-info-background-hover: ${color.light.feedback.info.backgroundHover};
        --token-semantic-color-feedback-info-solid: ${color.light.feedback.info.solid};
        --token-semantic-color-feedback-info-solid-hover: ${color.light.feedback.info.solidHover};
        --token-semantic-color-feedback-info-solid-active: ${color.light.feedback.info.solidActive};
        --token-semantic-color-feedback-info-on-solid: ${color.light.feedback.info.onSolid};

        --token-semantic-color-fill-subtle: ${color.light.fill.subtle};
        --token-semantic-color-fill-default: ${color.light.fill.default};
        --token-semantic-color-fill-strong: ${color.light.fill.strong};
        --token-semantic-color-fill-translucent: ${color.light.fill.translucent};
        --token-semantic-color-fill-inactive: ${color.light.fill.inactive};
        --token-semantic-color-fill-active: ${color.light.fill.active};
        --token-semantic-shadow-focus-ring: ${color.light.focusShadow};
    }

    [data-theme="dark"],
    [data-crab-design="crab"][data-theme="dark"] {
        color-scheme: dark;
        --token-semantic-color-workspace-frame: ${color.dark.workspace.frame};
        --token-semantic-color-workspace-toolbar: ${color.dark.workspace.toolbar};
        --token-semantic-color-workspace-sidebar: ${color.dark.workspace.sidebar};
        --token-semantic-color-workspace-content: ${color.dark.workspace.content};
        --token-semantic-color-surface-container: ${color.dark.surface.container};
        --token-semantic-color-surface-overlay: ${color.dark.surface.overlay};
        --token-semantic-color-surface-lowest: ${color.dark.surface.lowest};
        --token-semantic-color-surface-low: ${color.dark.surface.low};
        --token-semantic-color-surface-high: ${color.dark.surface.high};
        --token-semantic-color-surface-highest: ${color.dark.surface.highest};
        --token-semantic-color-surface-dim: ${color.dark.surface.dim};
        --token-semantic-color-surface-bright: ${color.dark.surface.bright};
        --token-semantic-color-secondary-primary: ${color.dark.secondary.primary};
        --token-semantic-color-secondary-on-primary: ${color.dark.secondary.onPrimary};
        --token-semantic-color-secondary-container: ${color.dark.secondary.container};
        --token-semantic-color-secondary-on-container: ${color.dark.secondary.onContainer};
        --token-semantic-color-tertiary-primary: ${color.dark.tertiary.primary};
        --token-semantic-color-tertiary-on-primary: ${color.dark.tertiary.onPrimary};
        --token-semantic-color-tertiary-container: ${color.dark.tertiary.container};
        --token-semantic-color-tertiary-on-container: ${color.dark.tertiary.onContainer};
        --token-semantic-color-control-thumb: ${color.dark.control.thumb};
        --token-semantic-color-control-toggle-thumb: ${color.dark.control.toggleThumb};
        --token-semantic-color-control-track: ${color.dark.control.track};
        --token-semantic-color-control-track-hover: ${color.dark.control.trackHover};
        --token-semantic-color-brand-primary: ${color.dark.brand.primary};
        --token-semantic-color-brand-primary-hover: ${color.dark.brand.hover};
        --token-semantic-color-brand-primary-active: ${color.dark.brand.active};
        --token-semantic-color-brand-primary-subtle: ${color.dark.brand.subtle};

        --token-semantic-color-background-surface: ${color.dark.background.surface};
        --token-semantic-color-background-elevated: ${color.dark.background.elevated};
        --token-semantic-color-background-sunken: ${color.dark.background.sunken};
        --token-semantic-color-background-inverse: ${color.dark.background.inverse};
        --token-semantic-color-background-overlay: ${color.dark.background.overlay};
        --token-semantic-color-background-disabled: ${color.dark.background.disabled};
        --token-semantic-color-background-hover-subtle: ${color.dark.background.hoverSubtle};
        --token-semantic-color-background-active-subtle: ${color.dark.background.activeSubtle};
        --token-semantic-color-background-selected: ${color.dark.background.selected};

        --token-semantic-color-text-primary: ${color.dark.text.primary};
        --token-semantic-color-text-secondary: ${color.dark.text.secondary};
        --token-semantic-color-text-tertiary: ${color.dark.text.tertiary};
        --token-semantic-color-text-on-brand: ${color.dark.text.onBrand};
        --token-semantic-color-text-inverse: ${color.dark.text.inverse};
        --token-semantic-color-text-disabled: ${color.dark.text.disabled};
        --token-semantic-color-text-link: ${color.dark.text.link};
        --token-semantic-color-text-link-hover: ${color.dark.text.linkHover};

        --token-semantic-color-border-subtle: ${color.dark.border.subtle};
        --token-semantic-color-border-default: ${color.dark.border.default};
        --token-semantic-color-border-hover: ${color.dark.border.hover};
        --token-semantic-color-border-strong: ${color.dark.border.strong};
        --token-semantic-color-border-focus: ${color.dark.border.focus};
        --token-semantic-color-border-error: ${color.dark.border.error};
        --token-semantic-color-focus-ring: ${color.dark.focusRing};

        --token-semantic-color-selection-background: ${color.dark.selection.background};
        --token-semantic-color-selection-border: ${color.dark.selection.border};
        --token-semantic-color-selection-foreground: ${color.dark.selection.foreground};
        --token-semantic-color-highlight-background: ${color.dark.highlight.background};
        --token-semantic-color-highlight-background-active: ${color.dark.highlight.backgroundActive};
        --token-semantic-color-highlight-foreground: ${color.dark.highlight.foreground};

        --token-semantic-color-feedback-error-text: ${color.dark.feedback.error.text};
        --token-semantic-color-feedback-error-icon: ${color.dark.feedback.error.icon};
        --token-semantic-color-feedback-error-border: ${color.dark.feedback.error.border};
        --token-semantic-color-feedback-error-background: ${color.dark.feedback.error.background};
        --token-semantic-color-feedback-error-background-hover: ${color.dark.feedback.error.backgroundHover};
        --token-semantic-color-feedback-error-solid: ${color.dark.feedback.error.solid};
        --token-semantic-color-feedback-error-solid-hover: ${color.dark.feedback.error.solidHover};
        --token-semantic-color-feedback-error-solid-active: ${color.dark.feedback.error.solidActive};
        --token-semantic-color-feedback-error-on-solid: ${color.dark.feedback.error.onSolid};

        --token-semantic-color-feedback-success-text: ${color.dark.feedback.success.text};
        --token-semantic-color-feedback-success-icon: ${color.dark.feedback.success.icon};
        --token-semantic-color-feedback-success-border: ${color.dark.feedback.success.border};
        --token-semantic-color-feedback-success-background: ${color.dark.feedback.success.background};
        --token-semantic-color-feedback-success-background-hover: ${color.dark.feedback.success.backgroundHover};
        --token-semantic-color-feedback-success-solid: ${color.dark.feedback.success.solid};
        --token-semantic-color-feedback-success-solid-hover: ${color.dark.feedback.success.solidHover};
        --token-semantic-color-feedback-success-solid-active: ${color.dark.feedback.success.solidActive};
        --token-semantic-color-feedback-success-on-solid: ${color.dark.feedback.success.onSolid};

        --token-semantic-color-feedback-warning-text: ${color.dark.feedback.warning.text};
        --token-semantic-color-feedback-warning-icon: ${color.dark.feedback.warning.icon};
        --token-semantic-color-feedback-warning-border: ${color.dark.feedback.warning.border};
        --token-semantic-color-feedback-warning-background: ${color.dark.feedback.warning.background};
        --token-semantic-color-feedback-warning-background-hover: ${color.dark.feedback.warning.backgroundHover};
        --token-semantic-color-feedback-warning-solid: ${color.dark.feedback.warning.solid};
        --token-semantic-color-feedback-warning-solid-hover: ${color.dark.feedback.warning.solidHover};
        --token-semantic-color-feedback-warning-solid-active: ${color.dark.feedback.warning.solidActive};
        --token-semantic-color-feedback-warning-on-solid: ${color.dark.feedback.warning.onSolid};

        --token-semantic-color-feedback-info-text: ${color.dark.feedback.info.text};
        --token-semantic-color-feedback-info-icon: ${color.dark.feedback.info.icon};
        --token-semantic-color-feedback-info-border: ${color.dark.feedback.info.border};
        --token-semantic-color-feedback-info-background: ${color.dark.feedback.info.background};
        --token-semantic-color-feedback-info-background-hover: ${color.dark.feedback.info.backgroundHover};
        --token-semantic-color-feedback-info-solid: ${color.dark.feedback.info.solid};
        --token-semantic-color-feedback-info-solid-hover: ${color.dark.feedback.info.solidHover};
        --token-semantic-color-feedback-info-solid-active: ${color.dark.feedback.info.solidActive};
        --token-semantic-color-feedback-info-on-solid: ${color.dark.feedback.info.onSolid};

        --token-semantic-color-fill-subtle: ${color.dark.fill.subtle};
        --token-semantic-color-fill-default: ${color.dark.fill.default};
        --token-semantic-color-fill-strong: ${color.dark.fill.strong};
        --token-semantic-color-fill-translucent: ${color.dark.fill.translucent};
        --token-semantic-color-fill-inactive: ${color.dark.fill.inactive};
        --token-semantic-color-fill-active: ${color.dark.fill.active};
        --token-semantic-shadow-focus-ring: ${color.dark.focusShadow};
    }

    /* Reset shared geometry at every mode boundary, including nested providers. */
    :root,
    [data-theme="light"],
    [data-theme="dark"],
    [data-crab-design="crab"][data-theme="light"],
    [data-crab-design="crab"][data-theme="dark"] {
        --token-semantic-radius-md: ${shape.crab.radius.md};
        --token-semantic-radius-xl: ${shape.crab.radius.xl};
        --token-semantic-shape-control: ${shape.crab.shape.control};
        --token-semantic-shape-card: ${shape.crab.shape.card};
        --token-semantic-shape-overlay: ${shape.crab.shape.overlay};
        --token-semantic-shadow-control: ${shape.crab.shadow.control};
        --token-semantic-shadow-float: ${shape.crab.shadow.float};
        --token-semantic-shadow-overlay: ${shape.crab.shadow.overlay};
        --token-semantic-shape-button: ${shape.crab.shape.button};
        --token-semantic-shape-button-selected: ${shape.crab.shape.buttonSelected};
        --token-semantic-shape-button-pressed: ${shape.crab.shape.buttonPressed};
        --token-semantic-shadow-card: ${shape.crab.shadow.card};
        --token-semantic-shadow-card-hover: ${shape.crab.shadow.cardHover};
        --token-semantic-color-border-card: transparent;
        --token-semantic-form-layout-columns: ${field.crab.formLayoutColumns};
        --token-semantic-form-field-columns: ${field.crab.formFieldColumns};
        --token-semantic-form-field-control-column: ${field.crab.formFieldControlColumn};
        --token-semantic-form-field-inline: ${field.crab.formFieldInline};
        --token-semantic-field-layout-control-row: ${field.crab.layoutControlRow};
        --token-semantic-field-layout-label-row: ${field.crab.layoutLabelRow};
        --token-semantic-field-layout-support-row: ${field.crab.layoutSupportRow};
        --token-semantic-field-layout-row-gap: ${field.crab.layoutRowGap};
        --token-semantic-sizing-small-field: ${fieldSizes.crab.small};
        --token-semantic-sizing-medium-field: ${fieldSizes.crab.medium};
        --token-semantic-sizing-large-field: ${fieldSizes.crab.large};
        --token-semantic-field-control-min-height: ${field.crab.controlMinHeight};
        --token-semantic-field-control-padding-inline: ${field.crab.controlPaddingInline};
        --token-semantic-field-control-icon-padding-inline: ${field.crab.controlIconPaddingInline};
        --token-semantic-field-icon-size: ${field.crab.iconSize};
        --token-semantic-field-icon-gap: ${field.crab.iconGap};
        --token-semantic-field-input-font-size: ${field.crab.inputFontSize};
        --token-semantic-field-input-line-height: ${field.crab.inputLineHeight};
        --token-semantic-field-label-align: ${field.crab.labelAlign};
        --token-semantic-field-label-margin-inline: ${field.crab.labelMarginInline};
        --token-semantic-field-label-prefix-margin-inline: ${field.crab.labelPrefixMarginInline};
        --token-semantic-field-label-font-size: ${field.crab.labelFontSize};
        --token-semantic-field-label-line-height: ${field.crab.labelLineHeight};
        --token-semantic-field-label-empty-placeholder-color: ${field.crab.labelEmptyPlaceholderColor};
        --token-semantic-field-label-empty-placeholder-color-disabled: ${field.crab.labelEmptyPlaceholderColorDisabled};
        --token-semantic-field-required-color: ${field.crab.requiredColor};
        --token-semantic-field-required-order: ${field.crab.requiredOrder};
        --token-semantic-field-required-gap: ${field.crab.requiredGap};
        --token-semantic-field-outlined-border-color: ${field.crab.outlinedBorderColor};
        --token-semantic-field-outlined-border-color-hover: ${field.crab.outlinedBorderColorHover};
        --token-semantic-field-outlined-border-color-focus: ${field.crab.outlinedBorderColorFocus};
        --token-semantic-field-outlined-shadow-focus: ${field.crab.outlinedShadowFocus};
        --token-semantic-field-outlined-border-color-error: ${field.crab.outlinedBorderColorError};
        --token-semantic-field-outlined-border-color-warning: ${field.crab.outlinedBorderColorWarning};
        --token-semantic-field-outlined-shadow-error: ${field.crab.outlinedShadowError};
        --token-semantic-field-outlined-shadow-warning: ${field.crab.outlinedShadowWarning};
        --token-semantic-field-filled-border-radius: ${field.crab.filledBorderRadius};
        --token-semantic-field-filled-border-width: ${field.crab.filledBorderWidth};
        --token-semantic-field-filled-background-color: ${field.crab.filledBackgroundColor};
        --token-semantic-field-filled-background-color-hover: ${field.crab.filledBackgroundColorHover};
        --token-semantic-field-filled-border-color: ${field.crab.filledBorderColor};
        --token-semantic-field-filled-border-color-hover: ${field.crab.filledBorderColorHover};
        --token-semantic-field-filled-border-color-focus: ${field.crab.filledBorderColorFocus};
        --token-semantic-field-filled-shadow-focus: ${field.crab.filledShadowFocus};
        --token-semantic-field-filled-shadow-error: ${field.crab.filledShadowError};
        --token-semantic-field-filled-shadow-warning: ${field.crab.filledShadowWarning};
        --token-semantic-field-support-padding-inline: ${field.crab.supportPaddingInline};
        --token-semantic-field-disabled-color: ${field.crab.disabledColor};
        --token-semantic-field-disabled-border-color: ${field.crab.disabledBorderColor};
        --token-semantic-field-disabled-filled-border-color: ${field.crab.disabledFilledBorderColor};
        --token-semantic-field-disabled-filled-background: ${field.crab.disabledFilledBackground};
        --token-semantic-field-input-multiline-padding-block: ${field.crab.inputMultilinePaddingBlock};
        --token-semantic-field-input-multiline-filled-padding-top: ${field.crab.inputMultilineFilledPaddingTop};
        --token-semantic-field-input-multiline-filled-padding-bottom: ${field.crab.inputMultilineFilledPaddingBottom};
        --token-semantic-field-multiline-small-min-height: ${field.crab.multiline.small.minHeight};
        --token-semantic-field-multiline-small-padding-inline: ${field.crab.multiline.small.paddingInline};
        --token-semantic-field-multiline-small-padding-block: ${field.crab.multiline.small.paddingBlock};
        --token-semantic-field-multiline-small-filled-padding-top: ${field.crab.multiline.small.filledPaddingTop};
        --token-semantic-field-multiline-small-filled-padding-bottom: ${field.crab.multiline.small.filledPaddingBottom};
        --token-semantic-field-multiline-medium-min-height: ${field.crab.multiline.medium.minHeight};
        --token-semantic-field-multiline-medium-padding-inline: ${field.crab.multiline.medium.paddingInline};
        --token-semantic-field-multiline-medium-padding-block: ${field.crab.multiline.medium.paddingBlock};
        --token-semantic-field-multiline-medium-filled-padding-top: ${field.crab.multiline.medium.filledPaddingTop};
        --token-semantic-field-multiline-medium-filled-padding-bottom: ${field.crab.multiline.medium.filledPaddingBottom};
        --token-semantic-field-multiline-large-min-height: ${field.crab.multiline.large.minHeight};
        --token-semantic-field-multiline-large-padding-inline: ${field.crab.multiline.large.paddingInline};
        --token-semantic-field-multiline-large-padding-block: ${field.crab.multiline.large.paddingBlock};
        --token-semantic-field-multiline-large-filled-padding-top: ${field.crab.multiline.large.filledPaddingTop};
        --token-semantic-field-multiline-large-filled-padding-bottom: ${field.crab.multiline.large.filledPaddingBottom};
    }

    :root, [data-crab-design="crab"] {
        --token-semantic-sizing-small-tab: ${metrics.crab.tab.small};
        --token-semantic-sizing-medium-tab: ${metrics.crab.tab.medium};
        --token-semantic-sizing-large-tab: ${metrics.crab.tab.large};
        --token-semantic-size-tab-icon: ${metrics.crab.tab.icon};
        --token-semantic-space-tab-icon-gap: ${metrics.crab.tab.gap};
        --token-semantic-overlay-dialog-padding: ${metrics.crab.dialog.padding};
        --token-semantic-overlay-dialog-headline-font-size: ${metrics.crab.dialog.fontSize};
        --token-semantic-overlay-dialog-headline-line-height: ${metrics.crab.dialog.lineHeight};
        --token-semantic-overlay-dialog-headline-font-weight: ${metrics.crab.dialog.fontWeight};
        --token-semantic-sizing-small-toggle-track-width: ${metrics.crab.toggle.small.width};
        --token-semantic-sizing-small-toggle-track-height: ${metrics.crab.toggle.small.height};
        --token-semantic-sizing-small-toggle-handle-width: ${metrics.crab.toggle.small.handle};
        --token-semantic-sizing-small-toggle-handle-inset: ${metrics.crab.toggle.small.inset};
        --token-semantic-sizing-medium-toggle-track-width: ${metrics.crab.toggle.medium.width};
        --token-semantic-sizing-medium-toggle-track-height: ${metrics.crab.toggle.medium.height};
        --token-semantic-sizing-medium-toggle-handle-width: ${metrics.crab.toggle.medium.handle};
        --token-semantic-sizing-medium-toggle-handle-inset: ${metrics.crab.toggle.medium.inset};
        --token-semantic-sizing-large-toggle-track-width: ${metrics.crab.toggle.large.width};
        --token-semantic-sizing-large-toggle-track-height: ${metrics.crab.toggle.large.height};
        --token-semantic-sizing-large-toggle-handle-width: ${metrics.crab.toggle.large.handle};
        --token-semantic-sizing-large-toggle-handle-inset: ${metrics.crab.toggle.large.inset};
        --token-semantic-size-toggle-layout-block: ${metrics.crab.toggle.layoutBlock};
        --token-semantic-size-toggle-layout-inline: ${metrics.crab.toggle.layoutInline};
        --token-semantic-size-toggle-state-layer: ${metrics.crab.toggle.stateLayer};
        --token-semantic-border-toggle-width: ${metrics.crab.toggle.border};
    }

    @media (forced-colors: active) {
        :root,
        [data-theme="light"],
        [data-theme="dark"],
        [data-crab-design]:not([data-theme="dark"]),
        [data-crab-design][data-theme] {
            --token-semantic-color-surface-canvas: Canvas;
            --token-semantic-color-surface-content: Canvas;
            --token-semantic-color-surface-container: Canvas;
            --token-semantic-color-surface-raised: Canvas;
            --token-semantic-color-surface-overlay: Canvas;
            --token-semantic-color-surface-lowest: Canvas;
            --token-semantic-color-surface-low: Canvas;
            --token-semantic-color-surface-high: Canvas;
            --token-semantic-color-workspace-frame: Canvas;
            --token-semantic-color-workspace-toolbar: Canvas;
            --token-semantic-color-workspace-sidebar: Canvas;
            --token-semantic-color-workspace-content: Canvas;
            --token-semantic-color-surface-highest: Canvas;
            --token-semantic-color-surface-dim: Canvas;
            --token-semantic-color-surface-bright: Canvas;
            --token-semantic-color-secondary-primary: Highlight;
            --token-semantic-color-secondary-on-primary: HighlightText;
            --token-semantic-color-secondary-container: Highlight;
            --token-semantic-color-secondary-on-container: HighlightText;
            --token-semantic-color-tertiary-primary: Highlight;
            --token-semantic-color-tertiary-on-primary: HighlightText;
            --token-semantic-color-tertiary-container: Highlight;
            --token-semantic-color-tertiary-on-container: HighlightText;
            --token-semantic-color-brand-container: Highlight;
            --token-semantic-color-brand-on-container: HighlightText;
            --token-semantic-color-control-thumb: CanvasText;
            --token-semantic-color-control-toggle-thumb: CanvasText;
            --token-semantic-color-control-track: Canvas;
            --token-semantic-color-control-track-hover: Canvas;
            --token-semantic-color-brand-primary: Highlight;
            --token-semantic-color-brand-primary-hover: Highlight;
            --token-semantic-color-brand-primary-active: Highlight;
            --token-semantic-color-brand-primary-subtle: Highlight;

            --token-semantic-color-background-surface: Canvas;
            --token-semantic-color-background-elevated: Canvas;
            --token-semantic-color-background-sunken: Canvas;
            --token-semantic-color-background-inverse: CanvasText;
            --token-semantic-color-background-overlay: Canvas;
            --token-semantic-color-background-disabled: Canvas;
            --token-semantic-color-background-hover-subtle: Canvas;
            --token-semantic-color-background-active-subtle: Highlight;
            --token-semantic-color-background-selected: Highlight;

            --token-semantic-color-text-primary: CanvasText;
            --token-semantic-color-text-secondary: CanvasText;
            --token-semantic-color-text-tertiary: CanvasText;
            --token-semantic-color-text-on-brand: HighlightText;
            --token-semantic-color-text-inverse: Canvas;
            --token-semantic-color-text-disabled: GrayText;
            --token-semantic-color-text-link: Highlight;
            --token-semantic-color-text-link-hover: Highlight;

            --token-semantic-color-border-subtle: GrayText;
            --token-semantic-color-border-default: CanvasText;
            --token-semantic-color-border-hover: CanvasText;
            --token-semantic-color-border-strong: CanvasText;
            --token-semantic-color-border-focus: Highlight;
            --token-semantic-color-border-error: Highlight;
            --token-semantic-color-focus-ring: Highlight;

            --token-semantic-color-selection-background: Highlight;
            --token-semantic-color-selection-border: Highlight;
            --token-semantic-color-selection-foreground: HighlightText;
            --token-semantic-color-highlight-background: Highlight;
            --token-semantic-color-highlight-background-active: Highlight;
            --token-semantic-color-highlight-foreground: HighlightText;

            --token-semantic-color-feedback-error-text: CanvasText;
            --token-semantic-color-feedback-error-icon: CanvasText;
            --token-semantic-color-feedback-error-border: CanvasText;
            --token-semantic-color-feedback-error-background: Canvas;
            --token-semantic-color-feedback-error-background-hover: Canvas;
            --token-semantic-color-feedback-error-solid: Highlight;
            --token-semantic-color-feedback-error-solid-hover: Highlight;
            --token-semantic-color-feedback-error-solid-active: Highlight;
            --token-semantic-color-feedback-error-on-solid: HighlightText;

            --token-semantic-color-feedback-success-text: CanvasText;
            --token-semantic-color-feedback-success-icon: CanvasText;
            --token-semantic-color-feedback-success-border: CanvasText;
            --token-semantic-color-feedback-success-background: Canvas;
            --token-semantic-color-feedback-success-background-hover: Canvas;
            --token-semantic-color-feedback-success-solid: Highlight;
            --token-semantic-color-feedback-success-solid-hover: Highlight;
            --token-semantic-color-feedback-success-solid-active: Highlight;
            --token-semantic-color-feedback-success-on-solid: HighlightText;

            --token-semantic-color-feedback-warning-text: CanvasText;
            --token-semantic-color-feedback-warning-icon: CanvasText;
            --token-semantic-color-feedback-warning-border: CanvasText;
            --token-semantic-color-feedback-warning-background: Canvas;
            --token-semantic-color-feedback-warning-background-hover: Canvas;
            --token-semantic-color-feedback-warning-solid: Highlight;
            --token-semantic-color-feedback-warning-solid-hover: Highlight;
            --token-semantic-color-feedback-warning-solid-active: Highlight;
            --token-semantic-color-feedback-warning-on-solid: HighlightText;

            --token-semantic-color-feedback-info-text: CanvasText;
            --token-semantic-color-feedback-info-icon: CanvasText;
            --token-semantic-color-feedback-info-border: CanvasText;
            --token-semantic-color-feedback-info-background: Canvas;
            --token-semantic-color-feedback-info-background-hover: Canvas;
            --token-semantic-color-feedback-info-solid: Highlight;
            --token-semantic-color-feedback-info-solid-hover: Highlight;
            --token-semantic-color-feedback-info-solid-active: Highlight;
            --token-semantic-color-feedback-info-on-solid: HighlightText;

            --token-semantic-color-fill-subtle: Canvas;
            --token-semantic-color-fill-default: CanvasText;
            --token-semantic-color-fill-strong: CanvasText;
            --token-semantic-color-fill-translucent: CanvasText;
            --token-semantic-color-fill-inactive: GrayText;
            --token-semantic-color-fill-active: Highlight;
            --token-semantic-color-border-card: CanvasText;
            --token-semantic-shadow-card: none;
            --token-semantic-shadow-card-hover: none;
            --token-semantic-shadow-control: none;
            --token-semantic-shadow-float: none;
            --token-semantic-shadow-overlay: none;
            --token-semantic-shadow-focus-ring: 0 0 0 3px Highlight;
        }
    }
`;
