import type { LineEditProps } from '../lineEdit.js';

export function verifyStateContract(): { readOnly: LineEditProps; conflicting: LineEditProps } {
    const readOnly: LineEditProps = { value: 'snapshot' };
    // @ts-expect-error Controlled state and its initial default are mutually exclusive.
    const conflicting: LineEditProps = { value: 'live', defaultValue: 'initial' };
    return { readOnly, conflicting };
}

export const nativeEvents: LineEditProps = {
    onInput(event) {
        const input: HTMLInputElement = event.currentTarget;
        if (!event.isComposing) input.select();
        // @ts-expect-error DOM events expose currentTarget directly.
        void event.nativeEvent;
    },
    onChange(event) { event.currentTarget.select(); },
    ref(node) { node?.focus(); },
};
