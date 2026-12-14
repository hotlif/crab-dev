/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'scrollbar.opacity': '--virtual-scrollbar-opacity',
    'scrollbar.transition': '--virtual-scrollbar-transition',
    'scrollbar.thumb.background-color': '--virtual-scrollbar-thumb-background-color',
    'scrollbar.thumb.background-color-hover': '--virtual-scrollbar-thumb-background-color-hover',
    'scrollbar.border-radius': '--virtual-scrollbar-border-radius',
    'scrollbar.width': '--virtual-scrollbar-width'
});

const token = defineTokens({
    'scrollbar': {
        'opacity': `var(${vars['scrollbar.opacity']}, 0)`,
        'transition': `var(${vars['scrollbar.transition']}, var(--token-semantic-motion-interaction, var(--token-global-duration-fast, 100ms) var(--token-global-easing-expressive-effects-fast, cubic-bezier(0.31, 0.94, 0.34, 1.00))))`,
        'thumb': {
            'background-color': `var(${vars['scrollbar.thumb.background-color']}, color-mix(in oklch, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))) 50%, transparent))`,
            'background-color-hover': `var(${vars['scrollbar.thumb.background-color-hover']}, var(--token-semantic-color-text-secondary, var(--token-global-ink-30, oklch(0.435 0.016 208))))`
        },
        'border-radius': `var(${vars['scrollbar.border-radius']}, var(--token-semantic-shape-full, var(--token-global-radius-full, 9999px)))`,
        'width': `var(${vars['scrollbar.width']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`
    }
});

export default token;
