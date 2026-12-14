/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'root.background-color': '--notification-root-background-color',
    'root.padding': '--notification-root-padding',
    'root.border-radius': '--notification-root-border-radius',
    'root.box-shadow': '--notification-root-box-shadow',
    'root.width': '--notification-root-width',
    'root.border-color': '--notification-root-border-color',
    'text.color': '--notification-text-color',
    'title.margin-bottom': '--notification-title-margin-bottom',
    'title.font-size': '--notification-title-font-size',
    'title.line-height': '--notification-title-line-height',
    'content.font-size': '--notification-content-font-size',
    'content.line-height': '--notification-content-line-height',
    'progress.start.color': '--notification-progress-start-color',
    'progress.end.color': '--notification-progress-end-color',
    'progress.height': '--notification-progress-height',
    'progress.animation-duration': '--notification-progress-animation-duration',
    'progress.animation-delay': '--notification-progress-animation-delay',
    'close.opacity': '--notification-close-opacity',
    'close.color': '--notification-close-color',
    'close.background-color-hover': '--notification-close-background-color-hover',
    'close.background-color-focus': '--notification-close-background-color-focus',
    'close.background-color-active': '--notification-close-background-color-active',
    'motion.interaction.transition': '--notification-motion-interaction-transition',
    'motion.spatial.transition': '--notification-motion-spatial-transition',
    'motion.exit.transition': '--notification-motion-exit-transition',
    'motion.offset.translate': '--notification-motion-offset-translate',
    'stack.translate': '--notification-stack-translate',
    'stack.gap': '--notification-stack-gap',
    'stack.front.z-index': '--notification-stack-front-z-index',
    'stack.second.z-index': '--notification-stack-second-z-index',
    'stack.second.scale': '--notification-stack-second-scale',
    'stack.second.background-color': '--notification-stack-second-background-color',
    'stack.third.z-index': '--notification-stack-third-z-index',
    'stack.third.scale': '--notification-stack-third-scale',
    'stack.third.background-color': '--notification-stack-third-background-color',
    'stack.box-shadow': '--notification-stack-box-shadow',
    'material.backdrop-filter': '--notification-material-backdrop-filter',
    'material.background-image': '--notification-material-background-image'
});

const token = defineTokens({
    'root': {
        'background-color': `var(${vars['root.background-color']}, var(--token-semantic-feedback-notice-background, var(--token-semantic-color-surface-overlay, var(--token-global-ink-94, oklch(0.96 0.004 208)))))`,
        'padding': `var(${vars['root.padding']}, var(--token-semantic-space-card-padding, var(--token-global-space-4, 16px)) var(--token-semantic-space-dialog-padding, var(--token-global-space-5, 20px)))`,
        'border-radius': `var(${vars['root.border-radius']}, var(--token-semantic-feedback-notice-shape, var(--token-global-radius-6, 12px)))`,
        'box-shadow': `var(${vars['root.box-shadow']}, var(--token-semantic-shadow-overlay, var(--token-global-shadow-lg, 0 0 0 1px oklch(0 0 0 / 0.03), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 12px 20px -4px oklch(0 0 0 / 0.08))))`,
        'width': `var(${vars['root.width']}, 360px)`,
        'border-color': `var(${vars['root.border-color']}, var(--token-semantic-color-border-subtle, var(--token-global-ink-90, oklch(0.92 0.009 208))))`
    },
    'text': {
        'color': `var(${vars['text.color']}, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))))`
    },
    'title': {
        'margin-bottom': `var(${vars['title.margin-bottom']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
        'font-size': `var(${vars['title.font-size']}, var(--token-semantic-typography-title-medium-font-size, var(--token-global-font-size-md, 16px)))`,
        'line-height': `var(${vars['title.line-height']}, var(--token-semantic-typography-title-medium-line-height, var(--token-global-line-height-16-24, 1.5)))`
    },
    'content': {
        'font-size': `var(${vars['content.font-size']}, var(--token-semantic-typography-body-font-size, var(--token-global-font-size-sm, 14px)))`,
        'line-height': `var(${vars['content.line-height']}, var(--token-semantic-typography-body-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`
    },
    'progress': {
        'start': {
            'color': `var(${vars['progress.start.color']}, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177))))`
        },
        'end': {
            'color': `var(${vars['progress.end.color']}, var(--token-semantic-color-brand-primary-hover, var(--token-global-tide-30, oklch(0.400 0.064 177))))`
        },
        'height': `var(${vars['progress.height']}, 3px)`,
        'animation-duration': `var(${vars['progress.animation-duration']}, 0ms)`,
        'animation-delay': `var(${vars['progress.animation-delay']}, 0ms)`
    },
    'close': {
        'opacity': `var(${vars['close.opacity']}, 1)`,
        'color': `var(${vars['close.color']}, var(--token-semantic-color-text-secondary, var(--token-global-ink-30, oklch(0.435 0.016 208))))`,
        'background-color-hover': `var(${vars['close.background-color-hover']}, var(--token-semantic-color-background-hover-subtle, color-mix(in oklch, var(--token-global-ink-10, oklch(0.232 0.016 208)) calc(var(--token-semantic-state-opacity-hover, var(--token-global-opacity-8, 0.08)) * 100%), var(--token-global-ink-98, oklch(0.994 0.001 208)))))`,
        'background-color-focus': `var(${vars['close.background-color-focus']}, var(--token-semantic-color-background-active-subtle, color-mix(in oklch, var(--token-global-ink-10, oklch(0.232 0.016 208)) calc(var(--token-semantic-state-opacity-pressed, var(--token-global-opacity-12, 0.12)) * 100%), var(--token-global-ink-98, oklch(0.994 0.001 208)))))`,
        'background-color-active': `var(${vars['close.background-color-active']}, var(--token-semantic-color-background-active-subtle, color-mix(in oklch, var(--token-global-ink-10, oklch(0.232 0.016 208)) calc(var(--token-semantic-state-opacity-pressed, var(--token-global-opacity-12, 0.12)) * 100%), var(--token-global-ink-98, oklch(0.994 0.001 208)))))`
    },
    'motion': {
        'interaction': {
            'transition': `var(${vars['motion.interaction.transition']}, var(--token-semantic-motion-interaction, var(--token-global-duration-fast, 100ms) var(--token-global-easing-expressive-effects-fast, cubic-bezier(0.31, 0.94, 0.34, 1.00))))`
        },
        'spatial': {
            'transition': `var(${vars['motion.spatial.transition']}, var(--token-semantic-motion-spatial-fast, var(--token-global-duration-150, 150ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))))`
        },
        'exit': {
            'transition': `var(${vars['motion.exit.transition']}, var(--token-semantic-motion-layout, var(--token-global-duration-normal, 200ms) var(--token-global-easing-out, cubic-bezier(0, 0, 0.2, 1))))`
        },
        'offset': {
            'translate': `var(${vars['motion.offset.translate']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`
        }
    },
    'stack': {
        'translate': `var(${vars['stack.translate']}, var(--token-semantic-space-group-gap, var(--token-global-space-6, 24px)))`,
        'gap': `var(${vars['stack.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
        'front': {
            'z-index': `var(${vars['stack.front.z-index']}, 3)`
        },
        'second': {
            'z-index': `var(${vars['stack.second.z-index']}, 2)`,
            'scale': `var(${vars['stack.second.scale']}, 0.96)`,
            'background-color': `var(${vars['stack.second.background-color']}, color-mix(in oklch, var(--token-semantic-color-surface-overlay, var(--token-global-ink-92, oklch(0.94 0.009 208))) 94%, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208)))))`
        },
        'third': {
            'z-index': `var(${vars['stack.third.z-index']}, 1)`,
            'scale': `var(${vars['stack.third.scale']}, 0.92)`,
            'background-color': `var(${vars['stack.third.background-color']}, color-mix(in oklch, var(--token-semantic-color-surface-overlay, var(--token-global-ink-92, oklch(0.94 0.009 208))) 88%, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208)))))`
        },
        'box-shadow': `var(${vars['stack.box-shadow']}, var(--token-semantic-shadow-float, var(--token-global-shadow-md, 0 4px 6px -1px oklch(0 0 0 / 0.1), 0 2px 4px -2px oklch(0 0 0 / 0.1))))`
    },
    'material': {
        'backdrop-filter': `var(${vars['material.backdrop-filter']}, var(--token-semantic-material-filter, none))`,
        'background-image': `var(${vars['material.background-image']}, var(--token-semantic-material-sheen, none))`
    }
});

export default token;
