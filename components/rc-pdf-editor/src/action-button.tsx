import { createContext, useContextReader, type ComponentProps } from '@crab-dev/aot-dom';
import { BUILTIN_ACTIONS, type PdfEditorActionId } from './actions.js';
import type { PdfEditorActionVisibility } from './types.js';
import ToolbarButton from './toolbar-button.js';
import { usePdfLocale } from './locale.js';

export const ActionVisibilityContext = createContext<PdfEditorActionVisibility>({});

export default function ActionButton({ action, ...props }: Omit<ComponentProps<typeof ToolbarButton>, 'label' | 'icon'> & { action: PdfEditorActionId }) {
    const visibility = useContextReader(ActionVisibilityContext);
    const { actionLabel } = usePdfLocale();
    const definition = BUILTIN_ACTIONS[action];
    return () => visibility()[action] !== false && <ToolbarButton key="action" {...props} label={actionLabel(action)} icon={definition.icon} />;
}
