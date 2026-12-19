/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'root.font-size': '--upload-root-font-size',
    'root.line-height': '--upload-root-line-height',
    'root.color': '--upload-root-color',
    'root.gap': '--upload-root-gap',
    'hint.font-size': '--upload-hint-font-size',
    'hint.color': '--upload-hint-color',
    'drop.border-color': '--upload-drop-border-color',
    'drop.border-color-focus': '--upload-drop-border-color-focus',
    'drop.background-color': '--upload-drop-background-color',
    'drop.background-color-active': '--upload-drop-background-color-active',
    'drop.transition': '--upload-drop-transition',
    'drop.padding': '--upload-drop-padding',
    'drop.border-radius': '--upload-drop-border-radius',
    'row.padding': '--upload-row-padding',
    'row.border-color': '--upload-row-border-color',
    'row.color-error': '--upload-row-color-error',
    'success.color': '--upload-success-color',
    'preview.width': '--upload-preview-width',
    'preview.border-radius': '--upload-preview-border-radius'
});

const token = defineTokens({
    'root': {
        'font-size': `var(${vars['root.font-size']}, var(--token-semantic-typography-body-font-size, var(--token-global-font-size-sm, 14px)))`,
        'line-height': `var(${vars['root.line-height']}, var(--token-semantic-typography-body-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`,
        'color': `var(${vars['root.color']}, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))))`,
        'gap': `var(${vars['root.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`
    },
    'hint': {
        'font-size': `var(${vars['hint.font-size']}, var(--token-semantic-typography-caption-font-size, var(--token-global-font-size-xs, 12px)))`,
        'color': `var(${vars['hint.color']}, var(--token-semantic-color-text-secondary, var(--token-global-ink-30, oklch(0.435 0.016 208))))`
    },
    'drop': {
        'border-color': `var(${vars['drop.border-color']}, var(--token-semantic-color-border-default, var(--token-global-ink-50, oklch(0.57 0.016 208))))`,
        'border-color-focus': `var(${vars['drop.border-color-focus']}, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177))))`,
        'background-color': `var(${vars['drop.background-color']}, var(--token-semantic-color-background-sunken, color-mix(in oklab, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177))) 2%, var(--token-global-ink-98, oklch(0.994 0.001 208)))))`,
        'background-color-active': `var(${vars['drop.background-color-active']}, var(--token-semantic-color-state-dragged, color-mix(in oklch, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177))) calc(var(--token-semantic-state-opacity-dragged, var(--token-global-opacity-16, 0.16)) * 100%), transparent)))`,
        'transition': `var(${vars['drop.transition']}, var(--token-semantic-motion-interaction, var(--token-global-duration-fast, 100ms) var(--token-global-easing-expressive-effects-fast, cubic-bezier(0.31, 0.94, 0.34, 1.00))))`,
        'padding': `var(${vars['drop.padding']}, var(--token-semantic-space-card-padding, var(--token-global-space-4, 16px)))`,
        'border-radius': `var(${vars['drop.border-radius']}, var(--token-semantic-shape-card, var(--token-global-radius-6, 12px)))`
    },
    'row': {
        'padding': `var(${vars['row.padding']}, var(--token-semantic-space-control-padding-y, var(--token-global-space-1-5, 6px)))`,
        'border-color': `var(${vars['row.border-color']}, var(--token-semantic-color-border-subtle, var(--token-global-ink-90, oklch(0.92 0.009 208))))`,
        'color-error': `var(${vars['row.color-error']}, var(--token-semantic-color-feedback-error-icon, var(--token-global-material-error-40, oklch(0.50128208 0.17831791 28.704727))))`
    },
    'success': {
        'color': `var(${vars['success.color']}, var(--token-semantic-color-feedback-success-icon, var(--token-global-green-700, oklch(0.527 0.154 154))))`
    },
    'preview': {
        'width': `var(${vars['preview.width']}, 2.5rem)`,
        'border-radius': `var(${vars['preview.border-radius']}, var(--token-semantic-shape-control, var(--token-global-radius-4, 8px)))`
    }
});

export default token;
