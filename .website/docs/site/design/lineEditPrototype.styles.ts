import { globalStyle } from "@crab-dev/css";
import { TokenVars as field } from "@crab-dev/rc-line-edit";
import token from "@crab-dev/rc-token-semantic";

globalStyle`
[data-line-edit-prototype] .crab-design-body { container-type: inline-size; }
[data-line-edit-prototype] [data-field-control]:not([aria-disabled="true"]) { cursor: text; }
[data-line-edit-prototype] [data-field-control] > [data-field-suffix] > .crab-line-edit-clear {
    padding: 0;
    min-inline-size: var(${field["action.min-width"]});
    block-size: var(${field["action.height"]});
    color: ${token.color.text.secondary};
}
@media (pointer: coarse) {
    [data-line-edit-prototype] [data-field-control] > [data-field-suffix] > .crab-line-edit-clear {
        min-inline-size: ${token.size["touch-target"]};
        block-size: ${token.size["touch-target"]};
    }
}
#line-edit-placeholder { scroll-margin-block-start: 5rem; }

.crab-line-edit-board {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(13rem, 1fr);
    align-items: stretch;
    gap: 1rem;
}

.crab-line-edit-form, .crab-line-edit-controls, .crab-line-edit-samples > div, .crab-line-edit-rules {
    background: ${token.color.surface.content};
    border: 1px solid ${token.color.border.subtle};
    border-radius: ${token.shape.card};
    min-inline-size: 0;
    overflow-wrap: anywhere;
}

.crab-line-edit-form, .crab-line-edit-controls {
    display: grid;
    align-content: start;
    gap: 1rem;
    padding: clamp(.9rem, 2.2cqi, 1.5rem);
}

.crab-line-edit-fields { display: grid; align-items: start; gap: 1rem; min-inline-size: 0; }
.crab-line-edit-counted {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: .5rem;
    row-gap: ${token.field.layout['row-gap']};
    min-inline-size: 0;
}
.crab-line-edit-counted > [data-field-root] {
    grid-column: 1 / -1;
    grid-row: 1 / 4;
    grid-template-columns: subgrid;
    grid-template-rows: subgrid;
}
.crab-line-edit-counted > [data-field-root] > [data-field-control] { grid-column: 1 / -1; }
.crab-line-edit-field-support {
    grid-column: 2;
    grid-row: 3;
    font-size: ${token.typography.body.small["font-size"]};
    line-height: ${token.typography.body.small["line-height"]};
    color: ${token.color.text.secondary};
    font-variant-numeric: tabular-nums;
}
.crab-line-edit-count { white-space: nowrap; }
.crab-line-edit-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .75rem;
    border-block-start: 1px solid ${token.color.border.subtle};
    padding-block-start: .85rem;
}
.crab-line-edit-footer p { flex: 1 1 7rem; min-block-size: 1.3em; color: ${token.color.feedback.success.text}; font-size: .875rem; }
.crab-line-edit-footer > .crab-design-actions { margin-inline-start: auto; }

.crab-line-edit-controls { background: ${token.color.surface.low}; }
.crab-line-edit-controls .crab-design-actions { gap: .55rem; }
.crab-line-edit-readout {
    margin: 0;
    border-block-start: 1px solid ${token.color.border.subtle};
    padding-block-start: .8rem;
}
.crab-line-edit-readout dt, .crab-line-edit-affix { color: ${token.color.text.secondary}; font-size: .8125rem; }
.crab-line-edit-readout dd { margin: .25rem 0 0; font-weight: 600; }

.crab-line-edit-samples { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .8rem; }
.crab-line-edit-samples > div { display: grid; align-content: start; gap: .85rem; padding: 1rem; }
[data-line-edit-prototype] .crab-line-edit-samples h3 { font-size: .95rem; }
.crab-line-edit-rules { padding: clamp(.9rem, 2.2cqi, 1.5rem); }
.crab-line-edit-rules dl {
    display: grid;
    grid-template-columns: minmax(6rem, .18fr) minmax(0, 1fr);
    row-gap: .65rem;
    column-gap: 1rem;
    margin-block-end: 0;
    font-size: .875rem;
}
.crab-line-edit-rules dt { font-weight: 650; }
.crab-line-edit-rules dd { margin: 0; color: ${token.color.text.secondary}; }



@container (max-width: 48rem) {
    .crab-line-edit-samples { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (max-width: 40rem) {
    .crab-line-edit-board { grid-template-columns: minmax(0, 1fr); }
}
@container (max-width: 28rem) {
    .crab-line-edit-samples, .crab-line-edit-rules dl { grid-template-columns: minmax(0, 1fr); }
    .crab-line-edit-rules dl { row-gap: .3rem; }
    .crab-line-edit-rules dd + dt { margin-block-start: .45rem; }
}
`;
