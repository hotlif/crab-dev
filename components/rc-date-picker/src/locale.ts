import { localeMessages, useLocale } from '@crab-dev/rc-config-provider';

/** Local locale overrides formatting and built-in messages together. */
export function usePickerLocale(override: () => string | undefined) {
    const configured = useLocale();
    return {
        get locale() { return override() ?? configured.locale; },
        get messages() {
            const locale = override();
            return locale ? localeMessages[locale.startsWith('zh') ? 'zh-CN' : 'en-US'].datePicker : configured.messages.datePicker;
        },
    };
}
