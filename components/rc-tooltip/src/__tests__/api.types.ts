import type { TooltipProps } from '../types.js';
import type { Mountable } from '@crab-dev/aot-dom';
declare const children: Mountable;
export const readOnlyTooltip: TooltipProps = { open: true, title: 'Snapshot', children };
// @ts-expect-error Controlled and initial open values are mutually exclusive.
export const conflictingTooltip: TooltipProps = { open: true, defaultOpen: false, title: 'Snapshot', children };

export const explicitTrigger: TooltipProps = { title: 'Open', children: trigger => { trigger.ref(null); return children; } };
// @ts-expect-error A plain text node cannot receive a trigger ref.
export const textTrigger: TooltipProps = { title: 'Open', children: 'Save' };
