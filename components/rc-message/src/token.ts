/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'root.padding': '--message-root-padding',
    'root.border-radius': '--message-root-border-radius',
    'root.border-color': '--message-root-border-color',
    'root.font-size': '--message-root-font-size',
    'root.line-height': '--message-root-line-height',
    'root.background-color': '--message-root-background-color',
    'root.box-shadow': '--message-root-box-shadow',
    'icon.width': '--message-icon-width',
    'icon.margin-right': '--message-icon-margin-right',
    'icon.color-error': '--message-icon-color-error',
    'success.icon.color': '--message-success-icon-color',
    'warning.icon.color': '--message-warning-icon-color',
    'info.icon.color': '--message-info-icon-color',
    'text.color': '--message-text-color',
    'progress.start.color': '--message-progress-start-color',
    'progress.end.color': '--message-progress-end-color',
    'progress.height': '--message-progress-height',
    'progress.animation-duration': '--message-progress-animation-duration',
    'progress.animation-delay': '--message-progress-animation-delay',
    'motion.interaction.transition': '--message-motion-interaction-transition',
    'motion.spatial.transition': '--message-motion-spatial-transition',
    'motion.exit.transition': '--message-motion-exit-transition',
    'motion.offset.translate': '--message-motion-offset-translate',
    'stack.translate': '--message-stack-translate',
    'material.backdrop-filter': '--message-material-backdrop-filter',
    'material.background-image': '--message-material-background-image'
});

const token = defineTokens({
    'root': {
        'padding': `var(${vars['root.padding']}, var(--token-semantic-space-section-gap, var(--token-global-space-4, 16px)))`,
        'border-radius': `var(${vars['root.border-radius']}, var(--token-semantic-feedback-toast-shape, var(--token-global-radius-2, 4px)))`,
        'border-color': `var(${vars['root.border-color']}, var(--token-semantic-feedback-toast-border, transparent))`,
        'font-size': `var(${vars['root.font-size']}, var(--token-semantic-typography-body-medium-font-size, var(--token-global-font-size-sm, 14px)))`,
        'line-height': `var(${vars['root.line-height']}, var(--token-semantic-typography-body-medium-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`,
        'background-color': `var(${vars['root.background-color']}, var(--token-semantic-feedback-toast-background, var(--token-semantic-color-background-inverse, var(--token-global-ink-20, oklch(0.303 0.016 208)))))`,
        'box-shadow': `var(${vars['root.box-shadow']}, var(--token-semantic-shadow-overlay, var(--token-global-shadow-lg, 0 0 0 1px oklch(0 0 0 / 0.03), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 12px 20px -4px oklch(0 0 0 / 0.08))))`
    },
    'icon': {
        'width': `var(${vars['icon.width']}, 18px)`,
        'margin-right': `var(${vars['icon.margin-right']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
        'color-error': `var(${vars['icon.color-error']}, var(--token-semantic-feedback-toast-foreground, var(--token-semantic-color-text-inverse, var(--token-global-ink-95, oklch(0.968 0.004 208)))))`
    },
    'success': {
        'icon': {
            'color': `var(${vars['success.icon.color']}, var(--token-semantic-feedback-toast-foreground, var(--token-semantic-color-text-inverse, var(--token-global-ink-95, oklch(0.968 0.004 208)))))`
        }
    },
    'warning': {
        'icon': {
            'color': `var(${vars['warning.icon.color']}, var(--token-semantic-feedback-toast-foreground, var(--token-semantic-color-text-inverse, var(--token-global-ink-95, oklch(0.968 0.004 208)))))`
        }
    },
    'info': {
        'icon': {
            'color': `var(${vars['info.icon.color']}, var(--token-semantic-feedback-toast-foreground, var(--token-semantic-color-text-inverse, var(--token-global-ink-95, oklch(0.968 0.004 208)))))`
        }
    },
    'text': {
        'color': `var(${vars['text.color']}, var(--token-semantic-feedback-toast-foreground, var(--token-semantic-color-text-inverse, var(--token-global-ink-95, oklch(0.968 0.004 208)))))`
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
        'translate': `var(${vars['stack.translate']}, var(--token-semantic-space-group-gap, var(--token-global-space-6, 24px)))`
    },
    'material': {
        'backdrop-filter': `var(${vars['material.backdrop-filter']}, var(--token-semantic-material-filter, none))`,
        'background-image': `var(${vars['material.background-image']}, var(--token-semantic-material-sheen, none))`
    }
});

export default token;
