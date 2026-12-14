import { bind, mergeProps, useContext } from '@crab-dev/aot-dom';
import ConfigContext, { inheritConfig, useConfig } from './context.js';
import ConfigProvider from './config-provider.js';
import type { ConfigBoundaryProps } from './types.js';

/** 浮层沿用已有配置；未设置 Provider 时保留原生 CSS 主题继承。 */
export default function ConfigBoundary(props: ConfigBoundaryProps) {
    const current = useContext(ConfigContext);
    if (current !== null) return <ConfigProvider {...props} />;
    const native = mergeProps(() => {
        const { size: _size, ...attributes } = props;
        return attributes;
    });
    const content = <div {...native} data-crab-size={bind(() => props.size)} />;
    if (!('size' in props)) return content;
    const config = inheritConfig(useConfig(), { get size() { return props.size; } });
    return <ConfigContext.Provider value={config}>{content}</ConfigContext.Provider>;
}
