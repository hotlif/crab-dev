import { cx } from "@crab-dev/css";
import * as feedbackStyles from "../styles/feedback.js";
import type { Child } from "@crab-dev/aot-dom";
import Alert from "@crab-dev/rc-alert";
import Empty from "@crab-dev/rc-empty";
import { ErrorDetails } from "./error-details.js";

export function ErrorFeedback({ title, children, detail, actions, tone = "error" }: {
    readonly title: string;
    readonly children: Child;
    readonly detail?: string | null;
    readonly actions?: Child;
    readonly tone?: "error" | "info";
}) {
    return <div className={feedbackStyles.feedback} data-tone={tone}>
        <Alert type={tone} role={tone === "error" ? "alert" : "status"} title={title}>{children}</Alert>
        {actions && <div className={cx(feedbackStyles.feedbackActions, "crab-docs-feedback-actions")}>{actions}</div>}
        <ErrorDetails detail={detail} />
    </div>;
}

export function EmptyFeedback({ title, description, actions, search = false, announce = true }: {
    readonly title: string;
    readonly description: string;
    readonly actions?: Child;
    readonly search?: boolean;
    readonly announce?: boolean;
}) {
    return <div className={cx(feedbackStyles.emptyFeedback, "crab-docs-empty-feedback")}>
        <Empty preset={search ? "search" : "default"} imageSize={40} title={title} description={description}
            role={announce ? "status" : "presentation"} aria-live={announce ? "polite" : "off"}
            action={actions && <div className={cx(feedbackStyles.feedbackActions, "crab-docs-feedback-actions")}>{actions}</div>} />
    </div>;
}
