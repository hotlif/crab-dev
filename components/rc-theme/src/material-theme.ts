import { globalStyle } from '@crab-dev/css';

// The opaque base is intentional: unsupported filters and accessibility modes
// must not leave text over an uncontrolled transparent background.
globalStyle`
    :root, [data-crab-design] {
        --token-semantic-material-control-shadow: var(--token-semantic-shadow-control);
        --token-semantic-material-knob-background: var(--token-semantic-color-control-thumb);
        --token-semantic-material-filter: none;
        --token-semantic-material-sheen: none;
        --token-semantic-material-background: var(--token-semantic-color-surface-overlay);
        --token-semantic-material-border: var(--token-semantic-color-border-subtle);
        --token-semantic-material-shadow: var(--token-semantic-shadow-float);
        --token-semantic-material-navigation-background: initial;
        --token-semantic-feedback-notice-background: var(--token-semantic-color-surface-overlay);
    }

    @media (forced-colors: active) {
        :root, [data-crab-design][data-theme] {
            --token-semantic-material-control-shadow: none;
            --token-semantic-material-knob-background: var(--token-semantic-color-control-thumb);
            --token-semantic-material-filter: none;
            --token-semantic-material-sheen: none;
            --token-semantic-material-background: Canvas;
            --token-semantic-material-border: CanvasText;
            --token-semantic-material-shadow: none;
        }
    }
`;
