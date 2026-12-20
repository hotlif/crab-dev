import { css, cx } from '@crab-dev/css';
import token from './token.js';
import type { IconProps } from './types.js';

const iconStyle = css`
    display: inline-block;
    flex: none;
    vertical-align: ${token.root['vertical-align']};
`;

/** 在 SVG 上直接声明颜色与尺寸，样式加载前也能正确显示轮廓。 */
export default function Icon(props: IconProps) {
    const name = () => props.label?.trim() || undefined;
    return (
        <svg
            ref={props.ref}
            className={cx(iconStyle, props.className)}
            viewBox={props.viewBox ?? '0 0 24 24'}
            width={props.size ?? '1em'}
            height={props.size ?? '1em'}
            color={props.color}
            fill={props.filled ? 'currentColor' : 'none'}
            stroke={props.filled ? 'none' : 'currentColor'}
            strokeWidth={props.filled ? undefined : props.strokeWidth ?? 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
            role={name() ? 'img' : undefined}
            aria-label={name()}
            aria-hidden={name() ? undefined : 'true'}
        >
            <path fillRule="evenodd" d={props.path} />
        </svg>
    );
}
