import LiveExample from "./liveExample.js";
import type { TutorialRecord } from "./tutorial.js";

export function LineEditExample({ tutorial, index }: { tutorial: TutorialRecord; index: number }) {
    const step = tutorial.steps[index];
    if (!step || step.preview.kind !== "inline") return null;
    return <LiveExample title={step.title} sourceCode={step.sourceCode} load={step.preview.load} heading="none" />;
}
