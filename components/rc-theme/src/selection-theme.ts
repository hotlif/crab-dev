import { globalStyle } from '@crab-dev/css';
import token from '@crab-dev/rc-token-global';
import semantic from '@crab-dev/rc-token-semantic';

// Selection geometry is a semantic contract, restored at every design boundary.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
globalStyle`
    :root, [data-crab-design='crab'] {
        --token-semantic-selection-control-size: ${token.size[48]};
        --token-semantic-selection-state-layer-size: ${token.size[40]};
        --token-semantic-selection-border-width: ${token.space['0-5']};
        --token-semantic-selection-surface: transparent;
        --token-semantic-selection-shadow: ${token.shadow.none};
        --token-semantic-selection-focus-radius: ${token.radius.full};
        --token-semantic-selection-checkbox-radius: ${token.radius[2]};
        --token-semantic-selection-checkbox-small: ${token.space[4]};
        --token-semantic-selection-checkbox-medium: calc(${token.space[4]} + ${token.space['0-5']});
        --token-semantic-selection-checkbox-large: ${token.space[5]};
        --token-semantic-selection-radio-small: ${token.space[4]};
        --token-semantic-selection-radio-medium: ${token.space[5]};
        --token-semantic-selection-radio-large: ${token.space[6]};
        --token-semantic-selection-radio-dot-small: ${token.space[2]};
        --token-semantic-selection-radio-dot-medium: ${token.space['2-5']};
        --token-semantic-selection-radio-dot-large: ${token.space[3]};
        --token-semantic-selection-radio-selected-surface: transparent;
        --token-semantic-selection-radio-selected-dot: var(--token-semantic-color-brand-primary);
        --token-semantic-selection-radio-error-surface: transparent;
        --token-semantic-selection-radio-error-dot: var(--token-semantic-color-feedback-error-solid);
        --token-semantic-selection-radio-disabled-selected-surface: transparent;
        --token-semantic-selection-radio-disabled-selected-dot: var(--token-semantic-color-text-primary);
        --token-semantic-toggle-handle-unchecked-scale: 0.666667;
        --token-semantic-toggle-handle-unchecked-border-width: initial;
        --token-semantic-toggle-handle-pressed-scale: 1.166667;
        --token-semantic-toggle-handle-shadow: ${token.shadow.none};
        --token-semantic-toggle-handle-selected-color: var(--token-semantic-color-text-on-brand);
        --token-semantic-toggle-handle-interactive-color: var(--token-semantic-color-text-secondary);
        --token-semantic-toggle-handle-selected-interactive-color: ${semantic.color.brand.container};
        --token-semantic-toggle-disabled-track-opacity: ${token.opacity[12]};
        --token-semantic-toggle-disabled-handle-color: color-mix(in oklch, var(--token-semantic-color-text-primary) 38%, transparent);
        --token-semantic-toggle-disabled-selected-handle-color: ${semantic.color.surface.content};
        --token-semantic-range-thumb-width: ${token.space[1]};
        --token-semantic-range-thumb-pressed-width: ${token.space['0-5']};
        --token-semantic-range-thumb-fill: var(--token-semantic-color-brand-primary);
        --token-semantic-range-thumb-error-fill: ${semantic.color.feedback.error.solid};
        --token-semantic-range-disabled-opacity: ${token.opacity[100]};
        --token-semantic-range-disabled-track-fill: color-mix(in oklch, ${semantic.color.text.primary} 38%, transparent);
        --token-semantic-range-disabled-rail-fill: color-mix(in oklch, ${semantic.color.text.primary} 12%, transparent);
        --token-semantic-range-disabled-thumb-fill: color-mix(in oklch, ${semantic.color.text.primary} 38%, transparent);
        --token-semantic-range-thumb-stroke-width: ${token.space[0]};
        --token-semantic-range-thumb-stroke-color: var(--token-semantic-color-brand-primary);
        --token-semantic-range-thumb-shadow: ${token.shadow.none};
        --token-semantic-range-thumb-halo-size: ${token.space[7]};
        --token-semantic-range-track-gap: ${token.space[1]};
        --token-semantic-range-track-inner-radius: ${token.radius[1]};
        --token-semantic-range-track-inactive: var(--token-semantic-color-secondary-container);
        --token-semantic-range-stop-size: ${token.space[1]};
        --token-semantic-range-xs-track-height: ${token.space[1]};
        --token-semantic-range-xs-thumb-height: ${token.space[5]};
        --token-semantic-range-s-track-height: ${token.space['1-5']};
        --token-semantic-range-s-thumb-height: ${token.space[6]};
        --token-semantic-range-m-track-height: ${token.space[2]};
        --token-semantic-range-m-thumb-height: ${token.space[7]};
        --token-semantic-range-l-track-height: ${token.space[3]};
        --token-semantic-range-l-thumb-height: ${token.size[32]};
        --token-semantic-range-xl-track-height: ${token.space[4]};
        --token-semantic-range-xl-thumb-height: ${token.size[40]};
    }

`;
