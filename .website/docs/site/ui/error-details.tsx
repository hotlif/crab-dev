import { cx } from "@crab-dev/css";
import * as feedbackStyles from "../styles/feedback.js";
export function ErrorDetails({ detail }: { readonly detail?: string | null }) {
    if (!detail) return null;
    return <details className={cx(feedbackStyles.errorDetails, "crab-docs-error-details")}>
        <summary><span className={cx(feedbackStyles.errorDetailsMarker, "crab-docs-error-details-marker")} aria-hidden="true" />查看错误详情</summary>
        <pre>{detail}</pre>
    </details>;
}
