import type { NumberEditProps } from '../types.js';
export const readonlyNumber: NumberEditProps = { value: null };
// @ts-expect-error Controlled and default values cannot coexist.
export const conflictingNumber: NumberEditProps = { value: 1, defaultValue: 2 };

export const nativeEvents: NumberEditProps = {
    onInput(event) {
        const input: HTMLInputElement = event.currentTarget;
        if (!event.isComposing) input.select();
        // @ts-expect-error DOM events expose currentTarget directly.
        void event.nativeEvent;
    },
    onChange(event) { event.currentTarget.select(); },
    ref(node) { node?.focus(); },
};
