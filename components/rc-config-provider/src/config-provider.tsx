import { bind, mergeProps } from '@crab-dev/aot-dom';
import { cx } from '@crab-dev/css';
import ConfigContext, { inheritConfig, useConfig } from './context.js';
import { useBrand, useStyleBoundary } from './style-boundary.js';
import type { ConfigProviderProps } from './types.js';

function nativeAttributes(props: ConfigProviderProps) {
    const {
        designSystem: _design, colorMode: _mode, brandColor: _brand, locale: _locale,
        size: _size, density: _density, direction: _direction, children: _children,
        nonce: _nonce, className: _className, ...native
    } = props;
    return native;
}

/** 为后代提供配置，并通过现有 L2 主题选择器建立独立的 CSS 边界。 */
export default function ConfigProvider(props: ConfigProviderProps) {
    const parent = useConfig();
    const brand = useBrand(() => props.brandColor === undefined ? parent.brandColor : props.brandColor);
    const config = inheritConfig(parent, props, () => brand()?.seed ?? null);
    const boundary = useStyleBoundary(config, brand);
    const native = mergeProps(() => nativeAttributes(props), boundary.attributes);
    return (
        <ConfigContext.Provider value={config}>
            <div {...native} className={bind(() => cx(boundary.className, props.className))}>
                {boundary.brandStyle}
                {props.children}
            </div>
        </ConfigContext.Provider>
    );
}
