import { createContext, useContext, type Context } from '@crab-dev/aot-dom';
import { defaultDesignSystem } from '@crab-dev/rc-token-semantic/provider';
import type { ConfigValue } from './types.js';

const defaultConfig: ConfigValue = {
    designSystem: defaultDesignSystem,
    colorMode: 'light',
    brandColor: null,
    locale: 'zh-CN',
    size: 'medium',
    density: 'standard',
    direction: 'ltr',
    nonce: undefined,
};

const ConfigContext: Context<ConfigValue | null> = createContext<ConfigValue | null>(null);

/** 读取最近的 ConfigProvider；未提供时返回组件库默认配置。 */
export function useConfig(): ConfigValue {
    return useContext(ConfigContext) ?? defaultConfig;
}

/** Stable object identity lets each binding read only its current configuration fields. */
export function inheritConfig(parent: ConfigValue, overrides: Partial<ConfigValue>, brand?: () => string | null): ConfigValue {
    return {
        designSystem: defaultDesignSystem,
        get colorMode() { return overrides.colorMode ?? parent.colorMode; },
        get brandColor() { return brand ? brand() : parent.brandColor; },
        get locale() { return overrides.locale ?? parent.locale; },
        get size() { return overrides.size ?? parent.size; },
        get density() { return overrides.density ?? parent.density; },
        get direction() { return overrides.direction ?? parent.direction; },
        get nonce() { return overrides.nonce ?? parent.nonce; },
    };
}

export default ConfigContext;
