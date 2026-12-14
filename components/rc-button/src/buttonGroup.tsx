import { bind } from '@crab-dev/aot-dom';
import { css, cx } from '@crab-dev/css';
import { useConfig } from '@crab-dev/rc-config-provider';
import token from './token.js';
import ButtonGroupContext from './buttonGroupContext.js';
import type { ButtonGroupProps } from './types.js';

const groupLargeStyle  = css`gap: ${token.size.large.gap};`;
const groupMiddleStyle = css`gap: ${token.size.medium.gap};`;
const groupSmallStyle  = css`gap: ${token.size.small.gap};`;

const groupBaseStyle = css`
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
`;

const connectedStyle = css`
    gap: ${token.group.gap};
    > :is(button, a) { border-radius: ${token.root['border-radius-active']}; }
    > :first-child { border-start-start-radius: calc(${token.root.height} / 2); border-end-start-radius: calc(${token.root.height} / 2); }
    > :last-child { border-start-end-radius: calc(${token.root.height} / 2); border-end-end-radius: calc(${token.root.height} / 2); }
`;


const sizeGapMap = {
    large:  groupLargeStyle,
    medium: groupMiddleStyle,
    small:  groupSmallStyle,
    xs: groupSmallStyle,
    s: groupMiddleStyle,
    m: groupLargeStyle,
    l: groupLargeStyle,
    xl: groupLargeStyle,
} as const;

function ButtonGroup(props: ButtonGroupProps) {
    const config = useConfig();
    const group = {
        get size() { return props.size; },
        get appearance() { return props.appearance; },
        get danger() { return props.danger; },
        get variant() { return props.variant ?? 'standard'; },
    };
    return (
        <ButtonGroupContext.Provider value={group}>
            <div data-variant={bind(() => group.variant)} className={bind(() => cx(
                groupBaseStyle, sizeGapMap[group.size ?? config.size],
                group.variant === 'connected' ? connectedStyle : null, props.className,
            ))}>
                {props.children}
            </div>
        </ButtonGroupContext.Provider>
    );
}

export default ButtonGroup;
