import type { ConfigValue } from '@crab-dev/rc-config-provider';
import { createBuiltinRealmError } from './errorMessages.js';
import type { RealmData } from './types.js';

export type RealmConfig = Omit<ConfigValue, 'nonce'> & { nonce: string | null };
export type Slots = Readonly<Record<string, Node>>;

export interface Bridge {
    mount(host: HTMLElement, props: RealmData, options: { slots: Slots; config: RealmConfig }): Promise<unknown>;
    update(props: RealmData, options: { config: RealmConfig }): Promise<unknown>;
    unmount(): Promise<void>;
}

interface ComponentRuntime {
    createBridge(src: string, options: {
        signal: AbortSignal;
        emit(type: string, detail: unknown): boolean;
        onRemount(): void;
    }): Bridge | Promise<Bridge>;
    preload(src: string): Promise<void>;
}

// Wake owns trust policy, code and style loading, dependency selection and module factories.
export function runtime(src: string): ComponentRuntime {
    const api: ComponentRuntime | undefined = Reflect.get(globalThis, Symbol.for('wake.federation.components.v2'));
    if (typeof api?.createBridge !== 'function') {
        throw createBuiltinRealmError(src, '', { id: 'runtime' }, { phase: 'resolve' });
    }
    return api;
}

export async function preload(src: string): Promise<void> {
    await runtime(src).preload(src);
}
