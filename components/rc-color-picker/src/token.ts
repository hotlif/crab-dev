/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'panel.padding-block': '--color-picker-panel-padding-block',
    'panel.padding-inline': '--color-picker-panel-padding-inline',
    'panel.gap': '--color-picker-panel-gap',
    'panel.min-width': '--color-picker-panel-min-width',
    'panel.rail.height': '--color-picker-panel-rail-height',
    'panel.preview.height': '--color-picker-panel-preview-height',
    'panel.preview.width': '--color-picker-panel-preview-width',
    'panel.preview.border-radius': '--color-picker-panel-preview-border-radius',
    'panel.preview.border-color': '--color-picker-panel-preview-border-color',
    'panel.preview.margin-top': '--color-picker-panel-preview-margin-top',
    'panel.slider.container.gap': '--color-picker-panel-slider-container-gap',
    'panel.slider.label.width': '--color-picker-panel-slider-label-width',
    'panel.slider.label.font-size': '--color-picker-panel-slider-label-font-size',
    'panel.slider.label.font-weight': '--color-picker-panel-slider-label-font-weight',
    'panel.slider.label.line-height': '--color-picker-panel-slider-label-line-height',
    'panel.plane.height': '--color-picker-panel-plane-height',
    'panel.plane.marker.width': '--color-picker-panel-plane-marker-width',
    'panel.plane.marker.border-color': '--color-picker-panel-plane-marker-border-color',
    'panel.plane.marker.outline-color': '--color-picker-panel-plane-marker-outline-color',
    'panel.checker.color': '--color-picker-panel-checker-color',
    'panel.surface.background-color': '--color-picker-panel-surface-background-color',
    'panel.text.color': '--color-picker-panel-text-color',
    'panel.muted.color': '--color-picker-panel-muted-color',
    'panel.divider.border-color': '--color-picker-panel-divider-border-color',
    'footer.gap': '--color-picker-footer-gap',
    'footer.margin-top': '--color-picker-footer-margin-top',
    'slider.thumb.stroke-color': '--color-picker-slider-thumb-stroke-color',
    'slider.alpha.checker.color': '--color-picker-slider-alpha-checker-color',
    'trigger.border-color': '--color-picker-trigger-border-color',
    'trigger.border-color-hover': '--color-picker-trigger-border-color-hover',
    'trigger.background-color-hover': '--color-picker-trigger-background-color-hover',
    'trigger.background-color-active': '--color-picker-trigger-background-color-active',
    'trigger.border-radius': '--color-picker-trigger-border-radius',
    'trigger.small.height': '--color-picker-trigger-small-height',
    'trigger.small.padding-inline': '--color-picker-trigger-small-padding-inline',
    'trigger.medium.height': '--color-picker-trigger-medium-height',
    'trigger.medium.padding-inline': '--color-picker-trigger-medium-padding-inline',
    'trigger.large.height': '--color-picker-trigger-large-height',
    'trigger.large.padding-inline': '--color-picker-trigger-large-padding-inline',
    'trigger.padding': '--color-picker-trigger-padding',
    'trigger.gap': '--color-picker-trigger-gap',
    'trigger.touch.min-width': '--color-picker-trigger-touch-min-width',
    'trigger.touch.min-height': '--color-picker-trigger-touch-min-height',
    'trigger.opacity-disabled': '--color-picker-trigger-opacity-disabled',
    'trigger.ring.color-focus': '--color-picker-trigger-ring-color-focus',
    'trigger.ring.width-focus': '--color-picker-trigger-ring-width-focus',
    'trigger.ring.outline-offset-focus': '--color-picker-trigger-ring-outline-offset-focus',
    'trigger.background-color-disabled': '--color-picker-trigger-background-color-disabled',
    'trigger.border-color-disabled': '--color-picker-trigger-border-color-disabled',
    'trigger.swatch.small.width': '--color-picker-trigger-swatch-small-width',
    'trigger.swatch.medium.width': '--color-picker-trigger-swatch-medium-width',
    'trigger.swatch.large.width': '--color-picker-trigger-swatch-large-width',
    'input.gap': '--color-picker-input-gap',
    'input.touch.gap': '--color-picker-input-touch-gap',
    'input.format.width': '--color-picker-input-format-width',
    'input.value.min-width': '--color-picker-input-value-min-width',
    'swatch.width': '--color-picker-swatch-width',
    'swatch.touch.width': '--color-picker-swatch-touch-width',
    'swatch.border-width': '--color-picker-swatch-border-width',
    'swatch.gap': '--color-picker-swatch-gap',
    'swatch.border-color': '--color-picker-swatch-border-color',
    'swatch.border-radius': '--color-picker-swatch-border-radius',
    'swatch.group.label.color': '--color-picker-swatch-group-label-color',
    'swatch.group.label.font-size': '--color-picker-swatch-group-label-font-size',
    'swatch.cell.width': '--color-picker-swatch-cell-width'
});

const token = defineTokens({
    'panel': {
        'padding-block': `var(${vars['panel.padding-block']}, var(--token-semantic-space-stack-gap, var(--token-global-space-3, 12px)))`,
        'padding-inline': `var(${vars['panel.padding-inline']}, var(--token-semantic-space-section-gap, var(--token-global-space-4, 16px)))`,
        'gap': `var(${vars['panel.gap']}, var(--token-semantic-space-inline-gap, var(--token-global-space-1, 4px)))`,
        'min-width': `var(${vars['panel.min-width']}, 20rem)`,
        'rail': {
            'height': `var(${vars['panel.rail.height']}, 12px)`
        },
        'preview': {
            'height': `var(${vars['panel.preview.height']}, 1.75rem)`,
            'width': `var(${vars['panel.preview.width']}, 100%)`,
            'border-radius': `var(${vars['panel.preview.border-radius']}, var(--token-semantic-radius-lg, var(--token-global-radius-6, 12px)))`,
            'border-color': `var(${vars['panel.preview.border-color']}, var(--token-semantic-color-border-default, var(--token-global-ink-50, oklch(0.57 0.016 208))))`,
            'margin-top': `var(${vars['panel.preview.margin-top']}, 0px)`
        },
        'slider': {
            'container': {
                'gap': `var(${vars['panel.slider.container.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`
            },
            'label': {
                'width': `var(${vars['panel.slider.label.width']}, 6em)`,
                'font-size': `var(${vars['panel.slider.label.font-size']}, var(--token-semantic-typography-label-font-size, var(--token-global-font-size-sm, 14px)))`,
                'font-weight': `var(${vars['panel.slider.label.font-weight']}, var(--token-semantic-typography-label-font-weight, var(--token-global-font-weight-medium, 500)))`,
                'line-height': `var(${vars['panel.slider.label.line-height']}, var(--token-semantic-typography-label-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`
            }
        },
        'plane': {
            'height': `var(${vars['panel.plane.height']}, 8rem)`,
            'marker': {
                'width': `var(${vars['panel.plane.marker.width']}, 14px)`,
                'border-color': `var(${vars['panel.plane.marker.border-color']}, var(--token-semantic-color-text-on-brand, var(--token-global-white, oklch(1.000 0 0))))`,
                'outline-color': `var(${vars['panel.plane.marker.outline-color']}, var(--token-semantic-color-background-inverse, var(--token-global-ink-20, oklch(0.303 0.016 208))))`
            }
        },
        'checker': {
            'color': `var(${vars['panel.checker.color']}, var(--token-semantic-color-border-subtle, var(--token-global-ink-90, oklch(0.92 0.009 208))))`
        },
        'surface': {
            'background-color': `var(${vars['panel.surface.background-color']}, var(--token-semantic-overlay-popover-background, var(--token-semantic-color-surface-container, var(--token-global-ink-94, oklch(0.96 0.004 208)))))`
        },
        'text': {
            'color': `var(${vars['panel.text.color']}, var(--token-semantic-color-text-primary, var(--token-global-ink-10, oklch(0.232 0.016 208))))`
        },
        'muted': {
            'color': `var(${vars['panel.muted.color']}, var(--token-semantic-color-text-secondary, var(--token-global-ink-30, oklch(0.435 0.016 208))))`
        },
        'divider': {
            'border-color': `var(${vars['panel.divider.border-color']}, var(--token-semantic-color-border-subtle, var(--token-global-ink-90, oklch(0.92 0.009 208))))`
        }
    },
    'footer': {
        'gap': `var(${vars['footer.gap']}, var(--token-semantic-space-component-gap, var(--token-global-space-2, 8px)))`,
        'margin-top': `var(${vars['footer.margin-top']}, var(--token-semantic-space-stack-gap, var(--token-global-space-3, 12px)))`
    },
    'slider': {
        'thumb': {
            'stroke-color': `var(${vars['slider.thumb.stroke-color']}, var(--token-semantic-color-surface-content, var(--token-semantic-color-background-surface, var(--token-global-ink-98, oklch(0.994 0.001 208)))))`
        },
        'alpha': {
            'checker': {
                'color': `var(${vars['slider.alpha.checker.color']}, var(--token-semantic-color-border-hover, var(--token-global-ink-10, oklch(0.232 0.016 208))))`
            }
        }
    },
    'trigger': {
        'border-color': `var(${vars['trigger.border-color']}, var(--token-semantic-color-border-default, var(--token-global-ink-50, oklch(0.57 0.016 208))))`,
        'border-color-hover': `var(${vars['trigger.border-color-hover']}, var(--token-semantic-color-border-hover, var(--token-global-ink-10, oklch(0.232 0.016 208))))`,
        'background-color-hover': `var(${vars['trigger.background-color-hover']}, var(--token-semantic-color-background-hover-subtle, color-mix(in oklch, var(--token-global-ink-10, oklch(0.232 0.016 208)) calc(var(--token-semantic-state-opacity-hover, var(--token-global-opacity-8, 0.08)) * 100%), var(--token-global-ink-98, oklch(0.994 0.001 208)))))`,
        'background-color-active': `var(${vars['trigger.background-color-active']}, var(--token-semantic-color-background-active-subtle, color-mix(in oklch, var(--token-global-ink-10, oklch(0.232 0.016 208)) calc(var(--token-semantic-state-opacity-pressed, var(--token-global-opacity-12, 0.12)) * 100%), var(--token-global-ink-98, oklch(0.994 0.001 208)))))`,
        'border-radius': `var(${vars['trigger.border-radius']}, var(--token-semantic-shape-control, var(--token-global-radius-4, 8px)))`,
        'small': {
            'height': `var(${vars['trigger.small.height']}, var(--token-semantic-sizing-small-field, var(--token-global-size-32, 32px)))`,
            'padding-inline': `var(${vars['trigger.small.padding-inline']}, var(--token-semantic-sizing-small-padding, var(--token-global-space-2, 8px)))`
        },
        'medium': {
            'height': `var(${vars['trigger.medium.height']}, var(--token-semantic-sizing-medium-field, var(--token-global-size-40, 40px)))`,
            'padding-inline': `var(${vars['trigger.medium.padding-inline']}, var(--token-semantic-sizing-medium-padding, var(--token-global-space-3, 12px)))`
        },
        'large': {
            'height': `var(${vars['trigger.large.height']}, var(--token-semantic-sizing-large-field, var(--token-global-size-48, 48px)))`,
            'padding-inline': `var(${vars['trigger.large.padding-inline']}, var(--token-semantic-sizing-large-padding, var(--token-global-space-4, 16px)))`
        },
        'padding': `var(${vars['trigger.padding']}, 0.25rem)`,
        'gap': `var(${vars['trigger.gap']}, var(--token-semantic-space-inline-gap, var(--token-global-space-1, 4px)))`,
        'touch': {
            'min-width': `var(${vars['trigger.touch.min-width']}, var(--token-semantic-size-touch-target, var(--token-global-size-48, 48px)))`,
            'min-height': `var(${vars['trigger.touch.min-height']}, var(--token-semantic-size-touch-target, var(--token-global-size-48, 48px)))`
        },
        'opacity-disabled': `var(${vars['trigger.opacity-disabled']}, var(--token-semantic-opacity-disabled, var(--token-global-opacity-38, 0.38)))`,
        'ring': {
            'color-focus': `var(${vars['trigger.ring.color-focus']}, var(--token-semantic-color-focus-ring, var(--token-semantic-color-border-focus, var(--token-global-tide-40, oklch(0.488 0.081 177)))))`,
            'width-focus': `var(${vars['trigger.ring.width-focus']}, 2px)`,
            'outline-offset-focus': `var(${vars['trigger.ring.outline-offset-focus']}, 2px)`
        },
        'background-color-disabled': `var(${vars['trigger.background-color-disabled']}, var(--token-semantic-color-background-disabled, var(--token-global-ink-90, oklch(0.92 0.009 208))))`,
        'border-color-disabled': `var(${vars['trigger.border-color-disabled']}, var(--token-semantic-color-border-default, var(--token-global-ink-50, oklch(0.57 0.016 208))))`,
        'swatch': {
            'small': {
                'width': `var(${vars['trigger.swatch.small.width']}, 16px)`
            },
            'medium': {
                'width': `var(${vars['trigger.swatch.medium.width']}, var(--token-semantic-size-icon-large, var(--token-global-space-5, 20px)))`
            },
            'large': {
                'width': `var(${vars['trigger.swatch.large.width']}, var(--token-semantic-size-24, var(--token-global-space-6, 24px)))`
            }
        }
    },
    'input': {
        'gap': `var(${vars['input.gap']}, var(--token-semantic-space-inline-gap, var(--token-global-space-1, 4px)))`,
        'touch': {
            'gap': `var(${vars['input.touch.gap']}, var(--token-semantic-space-group-gap, var(--token-global-space-6, 24px)))`
        },
        'format': {
            'width': `var(${vars['input.format.width']}, calc(var(--token-semantic-field-input-font-size, var(--token-global-font-size-md, 16px)) * 4 + var(--token-semantic-field-control-padding-inline, var(--token-global-space-3, 12px)) * 2 + var(--token-semantic-sizing-small-action, var(--token-global-space-6, 24px)) + var(--token-semantic-space-inline-gap, var(--token-global-space-1, 4px))))`
        },
        'value': {
            'min-width': `var(${vars['input.value.min-width']}, calc(var(--token-semantic-field-input-font-size, var(--token-global-font-size-md, 16px)) * 7 + var(--token-semantic-field-control-padding-inline, var(--token-global-space-3, 12px)) * 2))`
        }
    },
    'swatch': {
        'width': `var(${vars['swatch.width']}, 20px)`,
        'touch': {
            'width': `var(${vars['swatch.touch.width']}, var(--token-semantic-size-touch-target, var(--token-global-size-48, 48px)))`
        },
        'border-width': `var(${vars['swatch.border-width']}, 1px)`,
        'gap': `var(${vars['swatch.gap']}, var(--token-semantic-space-inline-gap, var(--token-global-space-1, 4px)))`,
        'border-color': `var(${vars['swatch.border-color']}, var(--token-semantic-color-border-default, var(--token-global-ink-50, oklch(0.57 0.016 208))))`,
        'border-radius': `var(${vars['swatch.border-radius']}, var(--token-semantic-radius-sm, var(--token-global-radius-2, 4px)))`,
        'group': {
            'label': {
                'color': `var(${vars['swatch.group.label.color']}, var(--token-semantic-color-text-secondary, var(--token-global-ink-30, oklch(0.435 0.016 208))))`,
                'font-size': `var(${vars['swatch.group.label.font-size']}, var(--token-semantic-typography-body-small-font-size, var(--token-global-font-size-xs, 12px)))`
            }
        },
        'cell': {
            'width': `var(${vars['swatch.cell.width']}, 2.25rem)`
        }
    }
});

export default token;
