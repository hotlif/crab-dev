/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'track.background-color': '--segmented-track-background-color',
    'track.border-radius': '--segmented-track-border-radius',
    'track.border-color': '--segmented-track-border-color',
    'track.border-color-disabled': '--segmented-track-border-color-disabled',
    'root.font-weight': '--segmented-root-font-weight',
    'root.font-family': '--segmented-root-font-family',
    'root.line-height': '--segmented-root-line-height',
    'root.opacity-disabled': '--segmented-root-opacity-disabled',
    'size.large.height': '--segmented-size-large-height',
    'size.large.font-size': '--segmented-size-large-font-size',
    'size.large.padding-inline': '--segmented-size-large-padding-inline',
    'size.large.gap': '--segmented-size-large-gap',
    'size.large.track.padding': '--segmented-size-large-track-padding',
    'size.large.border-radius': '--segmented-size-large-border-radius',
    'size.medium.height': '--segmented-size-medium-height',
    'size.medium.font-size': '--segmented-size-medium-font-size',
    'size.medium.padding-inline': '--segmented-size-medium-padding-inline',
    'size.medium.gap': '--segmented-size-medium-gap',
    'size.medium.track.padding': '--segmented-size-medium-track-padding',
    'size.medium.border-radius': '--segmented-size-medium-border-radius',
    'size.small.height': '--segmented-size-small-height',
    'size.small.font-size': '--segmented-size-small-font-size',
    'size.small.padding-inline': '--segmented-size-small-padding-inline',
    'size.small.gap': '--segmented-size-small-gap',
    'size.small.track.padding': '--segmented-size-small-track-padding',
    'size.small.border-radius': '--segmented-size-small-border-radius',
    'item.color': '--segmented-item-color',
    'item.color-hover': '--segmented-item-color-hover',
    'item.color-selected': '--segmented-item-color-selected',
    'item.color-disabled': '--segmented-item-color-disabled',
    'item.background-color-disabled': '--segmented-item-background-color-disabled',
    'item.outline-color-focus': '--segmented-item-outline-color-focus',
    'item.outline-width-focus': '--segmented-item-outline-width-focus',
    'item.outline-offset-focus': '--segmented-item-outline-offset-focus',
    'item.transition': '--segmented-item-transition',
    'item.icon.transition': '--segmented-item-icon-transition',
    'item.icon.display-selected': '--segmented-item-icon-display-selected',
    'item.icon.width': '--segmented-item-icon-width',
    'item.label.transition': '--segmented-item-label-transition',
    'item.border-color': '--segmented-item-border-color',
    'item.check.display': '--segmented-item-check-display',
    'item.state-layer.opacity-hover': '--segmented-item-state-layer-opacity-hover',
    'item.state-layer.opacity-focus': '--segmented-item-state-layer-opacity-focus',
    'item.state-layer.opacity-active': '--segmented-item-state-layer-opacity-active',
    'thumb.background-color': '--segmented-thumb-background-color',
    'thumb.box-shadow': '--segmented-thumb-box-shadow',
    'thumb.transition': '--segmented-thumb-transition',
    'interaction.touch.min-width': '--segmented-interaction-touch-min-width',
    'interaction.touch.min-height': '--segmented-interaction-touch-min-height',
    'interaction.outline-color-focus': '--segmented-interaction-outline-color-focus',
    'interaction.outline-width-focus': '--segmented-interaction-outline-width-focus',
    'interaction.outline-offset-focus': '--segmented-interaction-outline-offset-focus',
    'interaction.transition': '--segmented-interaction-transition'
});

const token = defineTokens({
    'track': {
        'background-color': `var(${vars['track.background-color']}, var(--token-semantic-navigation-segment-track-background, color-mix(in srgb, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))) 7%, var(--token-semantic-color-background-surface, var(--token-global-ink-98, oklch(0.994 0.001 208))))))`,
        'border-radius': `var(${vars['track.border-radius']}, var(--token-semantic-navigation-segment-track-radius, var(--token-global-radius-5, 10px)))`,
        'border-color': `var(${vars['track.border-color']}, var(--token-semantic-navigation-segment-track-border, transparent))`,
        'border-color-disabled': `var(${vars['track.border-color-disabled']}, color-mix(in srgb, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))) 12%, transparent))`
    },
    'root': {
        'font-weight': `var(${vars['root.font-weight']}, var(--token-semantic-typography-label-font-weight, var(--token-global-font-weight-medium, 500)))`,
        'font-family': `var(${vars['root.font-family']}, var(--token-semantic-typography-label-large-font-family, var(--token-global-font-family-material, 'Roboto', 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', sans-serif)))`,
        'line-height': `var(${vars['root.line-height']}, var(--token-semantic-typography-label-large-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`,
        'opacity-disabled': `var(${vars['root.opacity-disabled']}, var(--token-semantic-opacity-disabled, var(--token-global-opacity-38, 0.38)))`
    },
    'size': {
        'large': {
            'height': `var(${vars['size.large.height']}, var(--token-semantic-navigation-segment-large-height, var(--token-global-size-44, 44px)))`,
            'font-size': `var(${vars['size.large.font-size']}, var(--token-semantic-typography-label-large-font-size, var(--token-global-font-size-sm, 14px)))`,
            'padding-inline': `var(${vars['size.large.padding-inline']}, var(--token-semantic-sizing-large-padding, var(--token-global-space-4, 16px)))`,
            'gap': `var(${vars['size.large.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
            'track': {
                'padding': `var(${vars['size.large.track.padding']}, var(--token-semantic-navigation-segment-track-padding, calc(var(--token-global-space-0-5, 2px) + var(--token-global-space-px, 1px))))`
            },
            'border-radius': `var(${vars['size.large.border-radius']}, var(--token-semantic-navigation-segment-item-radius, var(--token-global-radius-3, 6px)))`
        },
        'medium': {
            'height': `var(${vars['size.medium.height']}, var(--token-semantic-navigation-segment-medium-height, var(--token-global-size-40, 40px)))`,
            'font-size': `var(${vars['size.medium.font-size']}, var(--token-semantic-typography-label-large-font-size, var(--token-global-font-size-sm, 14px)))`,
            'padding-inline': `var(${vars['size.medium.padding-inline']}, var(--token-semantic-sizing-medium-padding, var(--token-global-space-3, 12px)))`,
            'gap': `var(${vars['size.medium.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
            'track': {
                'padding': `var(${vars['size.medium.track.padding']}, var(--token-semantic-navigation-segment-track-padding, calc(var(--token-global-space-0-5, 2px) + var(--token-global-space-px, 1px))))`
            },
            'border-radius': `var(${vars['size.medium.border-radius']}, var(--token-semantic-navigation-segment-item-radius, var(--token-global-radius-3, 6px)))`
        },
        'small': {
            'height': `var(${vars['size.small.height']}, var(--token-semantic-navigation-segment-small-height, var(--token-global-size-32, 32px)))`,
            'font-size': `var(${vars['size.small.font-size']}, var(--token-semantic-typography-label-large-font-size, var(--token-global-font-size-sm, 14px)))`,
            'padding-inline': `var(${vars['size.small.padding-inline']}, var(--token-semantic-sizing-small-padding, var(--token-global-space-2, 8px)))`,
            'gap': `var(${vars['size.small.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
            'track': {
                'padding': `var(${vars['size.small.track.padding']}, var(--token-semantic-navigation-segment-track-padding, calc(var(--token-global-space-0-5, 2px) + var(--token-global-space-px, 1px))))`
            },
            'border-radius': `var(${vars['size.small.border-radius']}, var(--token-semantic-navigation-segment-item-radius, var(--token-global-radius-3, 6px)))`
        }
    },
    'item': {
        'color': `var(${vars['item.color']}, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))))`,
        'color-hover': `var(${vars['item.color-hover']}, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))))`,
        'color-selected': `var(${vars['item.color-selected']}, var(--token-semantic-navigation-segment-selected-color, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177)))))`,
        'color-disabled': `var(${vars['item.color-disabled']}, color-mix(in srgb, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))) calc(var(--segmented-root-opacity-disabled, var(--token-semantic-opacity-disabled, var(--token-global-opacity-38, 0.38))) * 100%), transparent))`,
        'background-color-disabled': `var(${vars['item.background-color-disabled']}, color-mix(in srgb, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))) 12%, transparent))`,
        'outline-color-focus': `var(${vars['item.outline-color-focus']}, var(--token-semantic-color-focus-ring, var(--token-semantic-color-border-focus, var(--token-global-tide-40, oklch(0.488 0.081 177)))))`,
        'outline-width-focus': `var(${vars['item.outline-width-focus']}, 2px)`,
        'outline-offset-focus': `var(${vars['item.outline-offset-focus']}, -2px)`,
        'transition': `var(${vars['item.transition']}, var(--token-semantic-motion-interaction, var(--token-global-duration-fast, 100ms) var(--token-global-easing-expressive-effects-fast, cubic-bezier(0.31, 0.94, 0.34, 1.00))))`,
        'icon': {
            'transition': `var(${vars['item.icon.transition']}, opacity var(--token-semantic-motion-effects-fast, var(--token-global-duration-fast, 100ms) var(--token-global-easing-expressive-effects-fast, cubic-bezier(0.31, 0.94, 0.34, 1.00))), scale var(--token-semantic-motion-spatial-fast, var(--token-global-duration-150, 150ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))), width var(--token-semantic-motion-layout, var(--token-global-duration-normal, 200ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))))`,
            'display-selected': `var(${vars['item.icon.display-selected']}, var(--token-semantic-navigation-segment-selected-icon-display, inline-flex))`,
            'width': `var(${vars['item.icon.width']}, var(--token-semantic-size-icon, var(--token-global-space-4, 16px)))`
        },
        'label': {
            'transition': `var(${vars['item.label.transition']}, translate var(--token-semantic-motion-layout, var(--token-global-duration-normal, 200ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))))`
        },
        'border-color': `var(${vars['item.border-color']}, var(--token-semantic-navigation-segment-divider, transparent))`,
        'check': {
            'display': `var(${vars['item.check.display']}, var(--token-semantic-navigation-segment-check-display, none))`
        },
        'state-layer': {
            'opacity-hover': `var(${vars['item.state-layer.opacity-hover']}, var(--token-semantic-state-opacity-hover, var(--token-global-opacity-8, 0.08)))`,
            'opacity-focus': `var(${vars['item.state-layer.opacity-focus']}, var(--token-semantic-state-opacity-focus, var(--token-global-opacity-12, 0.12)))`,
            'opacity-active': `var(${vars['item.state-layer.opacity-active']}, var(--token-semantic-state-opacity-pressed, var(--token-global-opacity-12, 0.12)))`
        }
    },
    'thumb': {
        'background-color': `var(${vars['thumb.background-color']}, var(--token-semantic-navigation-segment-selected-background, var(--token-semantic-color-surface-bright, var(--token-global-ink-98, oklch(0.994 0.001 208)))))`,
        'box-shadow': `var(${vars['thumb.box-shadow']}, var(--token-semantic-navigation-segment-selected-shadow, 0 1px 3px color-mix(in srgb, var(--token-global-black, oklch(0.000 0 0)) 12%, transparent), 0 0 0 1px color-mix(in srgb, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))) 6%, transparent)))`,
        'transition': `var(${vars['thumb.transition']}, transform var(--token-semantic-motion-spatial-fast, var(--token-global-duration-150, 150ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))), width var(--token-semantic-motion-spatial-fast, var(--token-global-duration-150, 150ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))))`
    },
    'interaction': {
        'touch': {
            'min-width': `var(${vars['interaction.touch.min-width']}, var(--token-semantic-size-touch-target, var(--token-global-size-48, 48px)))`,
            'min-height': `var(${vars['interaction.touch.min-height']}, var(--token-semantic-size-touch-target, var(--token-global-size-48, 48px)))`
        },
        'outline-color-focus': `var(${vars['interaction.outline-color-focus']}, var(--token-semantic-color-focus-ring, var(--token-semantic-color-border-focus, var(--token-global-tide-40, oklch(0.488 0.081 177)))))`,
        'outline-width-focus': `var(${vars['interaction.outline-width-focus']}, 2px)`,
        'outline-offset-focus': `var(${vars['interaction.outline-offset-focus']}, 2px)`,
        'transition': `var(${vars['interaction.transition']}, var(--token-semantic-motion-interaction, var(--token-global-duration-fast, 100ms) var(--token-global-easing-expressive-effects-fast, cubic-bezier(0.31, 0.94, 0.34, 1.00))))`
    }
});

export default token;
