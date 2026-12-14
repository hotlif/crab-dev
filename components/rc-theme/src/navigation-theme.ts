import { globalStyle } from '@crab-dev/css';
import palette from '@crab-dev/rc-token-global';
import token from '@crab-dev/rc-token-semantic';

// Navigation roles reset at every design boundary, including nested providers.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
globalStyle`
    :root, [data-crab-design="crab"] {
        --token-semantic-navigation-drawer-radius: ${palette.radius[8]};
        --token-semantic-navigation-item-radius: ${palette.radius.full};
        --token-semantic-navigation-item-selected-background: ${token.color.secondary.container};
        --token-semantic-navigation-item-selected-color: ${token.color.secondary['on-container']};
        --token-semantic-navigation-item-icon-size: ${palette.space[6]};
        --token-semantic-navigation-item-icon-color: ${token.color.text.secondary};
        --token-semantic-navigation-segment-track-background: color-mix(in srgb, ${token.color.text.primary} 7%, ${token.color.surface.content});
        --token-semantic-navigation-segment-track-border: transparent;
        --token-semantic-navigation-segment-track-radius: ${palette.radius[5]};
        --token-semantic-navigation-segment-track-padding: calc(${palette.space['0-5']} + ${palette.space.px});
        --token-semantic-navigation-segment-small-height: ${palette.size[32]};
        --token-semantic-navigation-segment-medium-height: ${palette.size[40]};
        --token-semantic-navigation-segment-large-height: ${palette.size[44]};
        --token-semantic-navigation-segment-item-radius: ${palette.radius[3]};
        --token-semantic-navigation-segment-divider: transparent;
        --token-semantic-navigation-segment-selected-background: ${token.color.surface.bright};
        --token-semantic-navigation-segment-selected-color: ${token.color.brand.primary};
        --token-semantic-navigation-segment-selected-shadow: 0 1px 3px color-mix(in srgb, ${palette.black} 12%, transparent), 0 0 0 1px color-mix(in srgb, ${token.color.text.primary} 6%, transparent);
        --token-semantic-navigation-segment-check-display: none;
        --token-semantic-navigation-segment-selected-icon-display: inline-flex;
        --token-semantic-navigation-tabs-track-background: transparent;
        --token-semantic-navigation-tabs-track-border: ${token.color.border.subtle};
        --token-semantic-navigation-tabs-track-padding: 0px;
        --token-semantic-navigation-tabs-track-radius: 0px;
        --token-semantic-navigation-tabs-item-radius: 0px;
        --token-semantic-navigation-tabs-selected-background: transparent;
        --token-semantic-navigation-tabs-selected-color: ${token.color.brand.primary};
        --token-semantic-navigation-tabs-selected-shadow: none;
        --token-semantic-navigation-tabs-indicator-height: 3px;
        --token-semantic-navigation-pagination-selected-border: transparent;
        --token-semantic-navigation-pagination-selected-background: ${token.color.secondary.container};
        --token-semantic-navigation-pagination-selected-color: ${token.color.secondary['on-container']};
        --token-semantic-navigation-breadcrumb-current-weight: ${palette.font.weight.medium};
        --token-semantic-navigation-sidebar-border: transparent;
        --token-semantic-navigation-toolbar-height: ${palette.size[48]};
        --token-semantic-navigation-button-outlined-background: transparent;
        --token-semantic-navigation-button-outlined-shadow: none;
        --token-semantic-navigation-button-primary-shadow: none;
    }
`;
