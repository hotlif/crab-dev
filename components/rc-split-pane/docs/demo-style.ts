import { useRef } from '@crab-dev/aot-dom';
import { useSize } from '@crab-dev/rc-hooks';
import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';

export const frameStyle = css`
    box-sizing: border-box;
    width: calc(${token.size[40]} * 16);
    max-width: 100%;
    min-width: 0;
    height: calc(${token.size[40]} * 4);
    border: 1px solid ${token.color.border.default};
    border-radius: ${token.shape.card}; overflow: hidden;
    background: ${token.color.workspace.content};
`;
export const tallFrameStyle = css`height: calc(${token.size[40]} * 5.5);`;
export const paneStyle = css`
    display: flex; align-items: center; justify-content: center;
    height: 100%; padding: ${token.space['component-gap']}; box-sizing: border-box;
    font-size: ${token.typography.body.medium['font-size']}; color: ${token.color.text.secondary};
    text-align: center;
`;
export const sidebarStyle = css`background: ${token.color.workspace.sidebar};`;
export const consoleStyle = css`background: ${token.color.background.inverse}; color: ${token.color.text.inverse};`;

// Keep space for the touch separator and a readable secondary pane.
export function useDemoBounds(min: number, max: number) {
    const frame = useRef<HTMLDivElement>(null);
    const size = useSize(frame);
    const upper = () => Math.min(max, Math.max(0, (size()?.width ?? 640) - 120));
    return { frame, get min() { return Math.min(min, Math.round(upper() * 0.6)); }, get max() { return upper(); } };
}
