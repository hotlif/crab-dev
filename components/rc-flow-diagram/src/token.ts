/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'palette.grid.color': '--flow-diagram-palette-grid-color',
    'palette.node.background-color': '--flow-diagram-palette-node-background-color',
    'palette.node.border-color': '--flow-diagram-palette-node-border-color',
    'palette.node.label.color': '--flow-diagram-palette-node-label-color',
    'palette.edge.color': '--flow-diagram-palette-edge-color'
});

const token = defineTokens({
    'palette': {
        'grid': {
            'color': `var(${vars['palette.grid.color']}, var(--token-semantic-color-border-subtle, var(--token-global-ink-90, oklch(0.92 0.009 208))))`
        },
        'node': {
            'background-color': `var(${vars['palette.node.background-color']}, var(--token-semantic-color-brand-primary, var(--token-global-tide-40, oklch(0.488 0.081 177))))`,
            'border-color': `var(${vars['palette.node.border-color']}, var(--token-semantic-color-border-default, var(--token-global-ink-50, oklch(0.57 0.016 208))))`,
            'label': {
                'color': `var(${vars['palette.node.label.color']}, var(--token-semantic-color-text-on-brand, var(--token-global-white, oklch(1.000 0 0))))`
            }
        },
        'edge': {
            'color': `var(${vars['palette.edge.color']}, var(--token-semantic-color-text-secondary, var(--token-global-ink-30, oklch(0.435 0.016 208))))`
        }
    }
});

export default token;
