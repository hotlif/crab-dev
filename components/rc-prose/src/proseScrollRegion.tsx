import { bind } from '@crab-dev/aot-dom';
import { cx } from '@crab-dev/css';
import { scrollRegionStyle } from './prose.styles.js';
import type { ProseScrollRegionProps } from './types.js';

export default function ProseScrollRegion(props: ProseScrollRegionProps) {
    return <div {...props} className={bind(() => cx(scrollRegionStyle, props.className))} role="region" tabIndex={0} />;
}
