import type { ChangeDetails } from './controlled.js';
import { useControllableValue } from './useControllableValue.js';

export interface ControllableOpenOptions<D = ChangeDetails<'trigger'>> {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, details: D) => void;
}

/** Default state initializes once; only an explicit request with metadata notifies. */
export function useControllableOpen<D = ChangeDetails<'trigger'>>(
    options: ControllableOpenOptions<D>,
): readonly [boolean, (open: boolean, details: D) => void] {
    return useControllableValue<boolean, [details: D]>({
        get value() { return options.open; },
        defaultValue: options.defaultOpen ?? false,
        get onValueChange() { return options.onOpenChange; },
    });
}
