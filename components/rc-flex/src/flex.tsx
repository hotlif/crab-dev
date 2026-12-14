import { css, cx } from '@crab-dev/css';
import type { FlexProps, FlexLayoutProps } from './types.js';
import VirtualFlex from './virtual-flex.js';

const layoutStyle = css`
    display: flex;
`;

/** 弹性布局；提供 virtual 时按可视行渲染内容。 */
export default function Flex(props: FlexProps) {
    return props.virtual ? <VirtualFlex {...props} /> : <Layout {...props} />;
}

function Layout({ direction, wrap, align, justify, gap, children, className, style, virtual: _virtual, ...rest }: FlexLayoutProps) {
    return (
        <div
            {...rest}
            className={cx(layoutStyle, className)}
            style={{ flexDirection: direction, flexWrap: wrap, alignItems: align, justifyContent: justify, gap: typeof gap === "number" ? gap + "px" : gap, ...style }}
        >
            {children}
        </div>
    );
}
