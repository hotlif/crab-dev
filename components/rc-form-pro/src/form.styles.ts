import { css } from '@crab-dev/css';

export const fieldStyle = css`
    position: absolute;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 4px 10px;
    min-width: 0;
    & > label, & > small {
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
        flex-shrink: 0;
    }
    & > small {
        font-size: 12px;
        color: var(--token-semantic-color-feedback-error-text, inherit);
    }
`;

export const hostStyle = css`
    min-width: 0;
    margin: 0;
    overflow-anchor: none;
`;
