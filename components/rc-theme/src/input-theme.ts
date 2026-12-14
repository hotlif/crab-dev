import { globalStyle } from "@crab-dev/css";
import palette from "@crab-dev/rc-token-global";
import token from "@crab-dev/rc-token-semantic";

// Field boundaries share one semantic contract, including fields without labels.
// Keep focus and validation within the field bounds.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
globalStyle`
    @media (forced-colors: none) {
    :root,
    [data-crab-design="crab"] {
        --token-semantic-field-control-shadow: none;
        --token-semantic-field-control-shadow-focus: inset 0 0 0 1px ${token.color.border.focus};
        --token-semantic-field-control-shadow-error: inset 0 0 0 1px ${token.color.feedback.error.border};
        --token-semantic-field-control-shadow-warning: inset 0 0 0 1px ${token.color.feedback.warning.border};
        --token-semantic-field-label-color-focus: ${token.color.brand.primary};
        --token-semantic-field-option-radius: ${palette.radius[3]};
        --token-semantic-field-option-color-selected: ${token.color.brand['on-container']};
        --token-semantic-field-option-background-selected: ${token.color.brand.container};
        --token-semantic-picker-calendar-cell-radius: ${token.shape.control};
        --token-semantic-picker-panel-radius: ${token.shape.card};
        --token-semantic-picker-panel-background: ${token.color.surface.content};
    }

    }
`;
