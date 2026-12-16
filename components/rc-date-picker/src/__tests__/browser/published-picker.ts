import type { ConfigDesignSystem } from '@crab-dev/rc-config-provider';

export function testPublishedPicker(suite: (designSystem: ConfigDesignSystem) => void) {
    suite('crab');
}
