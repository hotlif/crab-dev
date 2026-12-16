export function ErrorDetails({ detail }: { readonly detail?: string | null }) {
    if (!detail) return null;
    return <details className="crab-docs-error-details">
        <summary><span className="crab-docs-error-details-marker" aria-hidden="true" />查看错误详情</summary>
        <pre>{detail}</pre>
    </details>;
}
