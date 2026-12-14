/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import { defineTokens } from '@crab-dev/css';

export const vars = defineTokens({
    'root.padding': '--code-highlight-root-padding',
    'root.border-radius': '--code-highlight-root-border-radius',
    'root.font-size': '--code-highlight-root-font-size',
    'root.line-height': '--code-highlight-root-line-height',
    'root.font-family': '--code-highlight-root-font-family',
    'light.foreground.color': '--code-highlight-light-foreground-color',
    'light.surface.color': '--code-highlight-light-surface-color',
    'light.comment.color': '--code-highlight-light-comment-color',
    'light.keyword.color': '--code-highlight-light-keyword-color',
    'light.string.color': '--code-highlight-light-string-color',
    'light.number.color': '--code-highlight-light-number-color',
    'light.function.color': '--code-highlight-light-function-color',
    'light.tag.color': '--code-highlight-light-tag-color',
    'light.control.color': '--code-highlight-light-control-color',
    'light.variable.color': '--code-highlight-light-variable-color',
    'light.type.color': '--code-highlight-light-type-color',
    'light.attribute.color': '--code-highlight-light-attribute-color',
    'dark.foreground.color': '--code-highlight-dark-foreground-color',
    'dark.surface.color': '--code-highlight-dark-surface-color',
    'dark.comment.color': '--code-highlight-dark-comment-color',
    'dark.keyword.color': '--code-highlight-dark-keyword-color',
    'dark.string.color': '--code-highlight-dark-string-color',
    'dark.number.color': '--code-highlight-dark-number-color',
    'dark.function.color': '--code-highlight-dark-function-color',
    'dark.tag.color': '--code-highlight-dark-tag-color',
    'dark.control.color': '--code-highlight-dark-control-color',
    'dark.variable.color': '--code-highlight-dark-variable-color',
    'dark.type.color': '--code-highlight-dark-type-color',
    'dark.attribute.color': '--code-highlight-dark-attribute-color'
});

const token = defineTokens({
    'root': {
        'padding': `var(${vars['root.padding']}, var(--token-semantic-space-section-gap, var(--token-global-space-4, 16px)))`,
        'border-radius': `var(${vars['root.border-radius']}, var(--token-semantic-radius-md, var(--token-global-radius-2, 4px)))`,
        'font-size': `var(${vars['root.font-size']}, var(--token-semantic-typography-body-font-size, var(--token-global-font-size-sm, 14px)))`,
        'line-height': `var(${vars['root.line-height']}, var(--token-semantic-typography-body-line-height, var(--token-global-line-height-14-20, 1.4285714285714286)))`,
        'font-family': `var(${vars['root.font-family']}, ui-monospace, 'Cascadia Code', Consolas, monospace)`
    },
    'light': {
        'foreground': {
            'color': `var(${vars['light.foreground.color']}, var(--token-semantic-color-code-light-foreground, var(--token-global-black, oklch(0.000 0 0))))`
        },
        'surface': {
            'color': `var(${vars['light.surface.color']}, var(--token-semantic-color-code-light-background, var(--token-global-white, oklch(1.000 0 0))))`
        },
        'comment': {
            'color': `var(${vars['light.comment.color']}, var(--token-semantic-color-code-light-comment, var(--token-global-vscode-green, oklch(0.51975183 0.17685825 142.495339))))`
        },
        'keyword': {
            'color': `var(${vars['light.keyword.color']}, var(--token-semantic-color-code-light-keyword, var(--token-global-vscode-blue, oklch(0.45201372 0.31321437 264.052021))))`
        },
        'string': {
            'color': `var(${vars['light.string.color']}, var(--token-semantic-color-code-light-string, var(--token-global-vscode-brick, oklch(0.45866327 0.17496375 27.738076))))`
        },
        'number': {
            'color': `var(${vars['light.number.color']}, var(--token-semantic-color-code-light-number, var(--token-global-vscode-jade, oklch(0.54813402 0.12150001 160.166172))))`
        },
        'function': {
            'color': `var(${vars['light.function.color']}, var(--token-semantic-color-code-light-function, var(--token-global-vscode-ochre, oklch(0.49776499 0.08115691 83.014404))))`
        },
        'tag': {
            'color': `var(${vars['light.tag.color']}, var(--token-semantic-color-code-light-tag, var(--token-global-vscode-maroon, oklch(0.37669209 0.15457669 29.233885))))`
        },
        'control': {
            'color': `var(${vars['light.control.color']}, var(--token-semantic-color-code-light-control, var(--token-global-vscode-violet, oklch(0.55948350 0.27353247 316.435735))))`
        },
        'variable': {
            'color': `var(${vars['light.variable.color']}, var(--token-semantic-color-code-light-variable, var(--token-global-vscode-navy, oklch(0.28571004 0.17803676 264.193780))))`
        },
        'type': {
            'color': `var(${vars['light.type.color']}, var(--token-semantic-color-code-light-type, var(--token-global-vscode-teal, oklch(0.55659446 0.09006045 221.729823))))`
        },
        'attribute': {
            'color': `var(${vars['light.attribute.color']}, var(--token-semantic-color-code-light-attribute, var(--token-global-vscode-red, oklch(0.57891583 0.23755979 29.233885))))`
        }
    },
    'dark': {
        'foreground': {
            'color': `var(${vars['dark.foreground.color']}, var(--token-semantic-color-code-dark-foreground, var(--token-global-vscode-silver, oklch(0.86994354 0 0))))`
        },
        'surface': {
            'color': `var(${vars['dark.surface.color']}, var(--token-semantic-color-code-dark-background, var(--token-global-vscode-charcoal, oklch(0.23503112 0 0))))`
        },
        'comment': {
            'color': `var(${vars['dark.comment.color']}, var(--token-semantic-color-code-dark-comment, var(--token-global-vscode-moss, oklch(0.63230751 0.10919414 136.614281))))`
        },
        'keyword': {
            'color': `var(${vars['dark.keyword.color']}, var(--token-semantic-color-code-dark-keyword, var(--token-global-vscode-azure, oklch(0.67134269 0.11184646 245.539545))))`
        },
        'string': {
            'color': `var(${vars['dark.string.color']}, var(--token-semantic-color-code-dark-string, var(--token-global-vscode-peach, oklch(0.71043372 0.08252425 43.169976))))`
        },
        'number': {
            'color': `var(${vars['dark.number.color']}, var(--token-semantic-color-code-dark-number, var(--token-global-vscode-sage, oklch(0.82259083 0.05858106 134.905752))))`
        },
        'function': {
            'color': `var(${vars['dark.function.color']}, var(--token-semantic-color-code-dark-function, var(--token-global-vscode-sand, oklch(0.88211750 0.06562744 107.672789))))`
        },
        'tag': {
            'color': `var(${vars['dark.tag.color']}, var(--token-semantic-color-code-dark-tag, var(--token-global-vscode-azure, oklch(0.67134269 0.11184646 245.539545))))`
        },
        'control': {
            'color': `var(${vars['dark.control.color']}, var(--token-semantic-color-code-dark-control, var(--token-global-vscode-mauve, oklch(0.70238666 0.10878941 329.423055))))`
        },
        'variable': {
            'color': `var(${vars['dark.variable.color']}, var(--token-semantic-color-code-dark-variable, var(--token-global-vscode-sky, oklch(0.86320592 0.08013275 232.079832))))`
        },
        'type': {
            'color': `var(${vars['dark.type.color']}, var(--token-semantic-color-code-dark-type, var(--token-global-vscode-mint, oklch(0.76035381 0.11523324 177.181609))))`
        },
        'attribute': {
            'color': `var(${vars['dark.attribute.color']}, var(--token-semantic-color-code-dark-attribute, var(--token-global-vscode-sky, oklch(0.86320592 0.08013275 232.079832))))`
        }
    }
});

export default token;
