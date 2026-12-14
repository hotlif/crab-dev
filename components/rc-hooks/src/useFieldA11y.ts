import { useId } from "@crab-dev/aot-dom";

interface FieldA11yOptions {
    id?: string;
    supportingText?: string;
    errorText?: string;
    warningText?: string;
    status?: "error" | "warning";
    describedBy?: string;
    hasCount?: boolean;
}

export interface FieldA11y {
    inputId: string;
    description: string | undefined;
    descriptionId: string;
    countId: string;
    fieldStatus: "error" | "warning" | undefined;
    describedBy: string | undefined;
}

/** Shared associations only; each control owns its label layout and interaction. */
export function useFieldA11y(options: FieldA11yOptions): FieldA11y {
    const generatedId = useId();
    const descriptionId = generatedId + '-description';
    const countId = generatedId + '-count';
    const description = () => options.errorText
        || (options.status !== "error" && options.warningText)
        || options.supportingText;
    return {
        get inputId() { return options.id ?? generatedId; },
        get description() { return description(); },
        descriptionId,
        countId,
        get fieldStatus() { return options.errorText ? 'error' as const : options.status ?? (options.warningText ? 'warning' as const : undefined); },
        get describedBy() {
            const references = [
                options.describedBy, description() ? descriptionId : undefined, options.hasCount ? countId : undefined,
            ].flatMap(value => value?.split(/\s+/).filter(Boolean) ?? []);
            return [...new Set(references)].join(' ') || undefined;
        },
    };
}
