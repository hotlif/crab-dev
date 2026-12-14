import type { DrawerProps } from '../drawer.js';

export const nativeDrawerAction: DrawerProps = {
    onClose(event) {
        const target: EventTarget | null = event.currentTarget;
        // @ts-expect-error Close callbacks receive the browser event itself.
        event.nativeEvent;
        return Boolean(target);
    },
};
// @ts-expect-error An externally controlled drawer has no default open state.
export const conflictingDrawer: DrawerProps = { open: true, defaultOpen: false };
