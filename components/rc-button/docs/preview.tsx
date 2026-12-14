import type { Child } from '@crab-dev/aot-dom';
import WorkbenchPreview from '../../../.website/docs/site/workbenchPreview.js';

export default function Preview({ children }: { children: Child }) {
    return <WorkbenchPreview className="rc-button-console-preview">{children}</WorkbenchPreview>;
}
