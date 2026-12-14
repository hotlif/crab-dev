import type { Child } from '@crab-dev/aot-dom';
import ConfigContext, { inheritConfig, useConfig } from './context.js';
import type { ConfigDirection } from './types.js';

/** Components owning the DOM boundary supply the dir attribute themselves. */
export default function RuntimeDirectionProvider(props: { direction: ConfigDirection; children: Child }) {
    const config = inheritConfig(useConfig(), props);
    return <ConfigContext.Provider value={config}>{props.children}</ConfigContext.Provider>;
}
