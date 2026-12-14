interface FieldMessageProps {
    id: string;
    text?: string;
    status?: "error" | "warning";
}

/** One description target per editor. The count is a separate, neutral sibling. */
export function FieldMessage({ id, text, status }: FieldMessageProps) {
    return <span data-field-message="" id={text ? id : undefined}
        role={status === "error" ? "alert" : undefined}
        aria-live={status === "error" ? undefined : "polite"}>
        {text && status && <svg aria-hidden="true" width="1.15em" height="1lh" viewBox="0 0 20 20"
            fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            {status === "warning" ? <path d="M8.7 3.3a1.5 1.5 0 0 1 2.6 0l7 12A1.5 1.5 0 0 1 17 17.5H3a1.5 1.5 0 0 1-1.3-2.2Z" /> : <circle cx="10" cy="10" r="8" />}
            <path d="M10 7v4m0 2.8v.1" />
        </svg>}
        {text}
    </span>;
}
