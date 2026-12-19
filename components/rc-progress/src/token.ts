/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'track.color': '--progress-track-color',
    'track.border-radius': '--progress-track-border-radius',
    'indicator.color': '--progress-indicator-color',
    'indicator.success.color': '--progress-indicator-success-color',
    'indicator.color-warning': '--progress-indicator-color-warning',
    'indicator.color-error': '--progress-indicator-color-error',
    'indicator.transition': '--progress-indicator-transition',
    'indicator.animation-duration': '--progress-indicator-animation-duration',
    'indicator.gap': '--progress-indicator-gap',
    'text.color': '--progress-text-color',
    'text.font-family': '--progress-text-font-family',
    'text.font-weight': '--progress-text-font-weight',
    'text.line-height': '--progress-text-line-height',
    'text.gap': '--progress-text-gap',
    'size.small.height': '--progress-size-small-height',
    'size.small.width': '--progress-size-small-width',
    'size.small.font-size': '--progress-size-small-font-size',
    'size.medium.height': '--progress-size-medium-height',
    'size.medium.width': '--progress-size-medium-width',
    'size.medium.font-size': '--progress-size-medium-font-size',
    'size.large.height': '--progress-size-large-height',
    'size.large.width': '--progress-size-large-width',
    'size.large.font-size': '--progress-size-large-font-size'
});

const token = defineTokens({
    'track': {
        'color': `var(${vars['track.color']}, var(--token-semantic-color-border-subtle, var(--token-global-ink-90, oklch(0.92 0.009 208))))`,
        'border-radius': `var(${vars['track.border-radius']}, var(--token-semantic-shape-full, var(--token-global-radius-full, 9999px)))`
    },
    'indicator': {
        'color': `var(${vars['indicator.color']}, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177))))`,
        'success': {
            'color': `var(${vars['indicator.success.color']}, var(--token-semantic-color-feedback-success-solid, var(--token-global-green-700, oklch(0.527 0.154 154))))`
        },
        'color-warning': `var(${vars['indicator.color-warning']}, var(--token-semantic-color-feedback-warning-solid, var(--token-global-amber-700, oklch(0.555 0.163 71))))`,
        'color-error': `var(${vars['indicator.color-error']}, var(--token-semantic-color-feedback-error-solid, var(--token-global-material-error-40, oklch(0.50128208 0.17831791 28.704727))))`,
        'transition': `var(${vars['indicator.transition']}, var(--token-semantic-motion-spatial-default, var(--token-global-duration-normal, 200ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))))`,
        'animation-duration': `var(${vars['indicator.animation-duration']}, 1.4s)`,
        'gap': `var(${vars['indicator.gap']}, 2px)`
    },
    'text': {
        'color': `var(${vars['text.color']}, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))))`,
        'font-family': `var(${vars['text.font-family']}, var(--token-semantic-typography-label-font-family, var(--token-global-font-family-material, 'Roboto', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif)))`,
        'font-weight': `var(${vars['text.font-weight']}, var(--token-semantic-typography-label-font-weight, var(--token-global-font-weight-medium, 500)))`,
        'line-height': `var(${vars['text.line-height']}, var(--token-semantic-typography-label-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`,
        'gap': `var(${vars['text.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`
    },
    'size': {
        'small': {
            'height': `var(${vars['size.small.height']}, 4px)`,
            'width': `var(${vars['size.small.width']}, var(--token-semantic-size-64, var(--token-global-size-64, 64px)))`,
            'font-size': `var(${vars['size.small.font-size']}, var(--token-semantic-typography-caption-font-size, var(--token-global-font-size-xs, 12px)))`
        },
        'medium': {
            'height': `var(${vars['size.medium.height']}, 6px)`,
            'width': `var(${vars['size.medium.width']}, var(--token-semantic-size-96, var(--token-global-size-96, 96px)))`,
            'font-size': `var(${vars['size.medium.font-size']}, var(--token-semantic-typography-body-font-size, var(--token-global-font-size-sm, 14px)))`
        },
        'large': {
            'height': `var(${vars['size.large.height']}, 8px)`,
            'width': `var(${vars['size.large.width']}, var(--token-semantic-size-136, var(--token-global-size-136, 136px)))`,
            'font-size': `var(${vars['size.large.font-size']}, var(--token-semantic-font-size-subhead, var(--token-global-font-size-md, 16px)))`
        }
    }
});

export default token;
