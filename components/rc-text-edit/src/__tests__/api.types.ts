import type { TextEditProps } from '../textEdit.js';

export const readonlyText: TextEditProps = { value: '你好' };
// @ts-expect-error Controlled and default values cannot coexist.
export const conflictingText: TextEditProps = { value: 'live', defaultValue: 'initial' };

export const nativeEvents: TextEditProps = {
    onInput(event) {
        const input: HTMLTextAreaElement = event.currentTarget;
        if (!event.isComposing) input.select();
        // @ts-expect-error DOM events expose currentTarget directly.
        void event.nativeEvent;
    },
    onChange(event) { event.currentTarget.select(); },
    ref(node) { node?.focus(); },
};
