import { afterAll, beforeAll } from '@crab-dev/wake/test';
import type { ConfigDesignSystem } from '@crab-dev/rc-config-provider';
import { Temporal as TemporalPolyfill } from '@js-temporal/polyfill';

// Wake shards files. Each entry registers one suite with the same browser setup.
export function testPublishedPicker(suite: (designSystem: ConfigDesignSystem) => void) {
    const temporalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'Temporal');
    beforeAll(() => {
        if (!temporalDescriptor) Object.defineProperty(globalThis, 'Temporal', { value: TemporalPolyfill, configurable: true });
    });
    afterAll(() => {
        if (!temporalDescriptor) Reflect.deleteProperty(globalThis, 'Temporal');
    });

    suite('crab');
}
