import { globalStyle } from "@crab-dev/css";
import token from "@crab-dev/rc-token-semantic";

globalStyle`
.crab-design-workspace {
    --crab-prototype-paper: ${token.color.surface.content};
    --crab-prototype-panel: ${token.color.surface.low};
    --crab-prototype-rule: ${token.color.border.subtle};
}
.crab-design-form-footer { display: grid; gap: 1rem; }
.crab-design-form-footer > .crab-design-feedback { min-block-size: 2lh; }
.crab-design-form-field { min-width: 0; }
.crab-design-panel-art { width: min(70%, 12rem); padding: .65rem .85rem; border: 1px solid ${token.color.border.default}; border-radius: ${token.shape.card}; background: ${token.color.surface.content}; }
.crab-design-panel-heading, .crab-design-panel-actions { display: flex; gap: 4px; align-items: center; }
.crab-design-panel-heading i { width: .45rem; height: .45rem; border-radius: 50%; background: ${token.color.border.default}; }
.crab-design-panel-field { margin-block: .7rem; height: 1.1rem; border: 1px solid ${token.color.border.subtle}; border-radius: ${token.shape.control}; }
.crab-design-panel-actions { justify-content: flex-end; }
.crab-design-panel-actions i { height: .7rem; width: 1.9rem; border-radius: ${token.shape.control}; background: ${token.color.surface.high}; }
.crab-design-panel-actions i:last-child { background: ${token.color.brand.primary}; }
.crab-design-button-art span.crab-design-art-secondary { background: ${token.color.surface.content}; color: ${token.color.text.primary}; border-color: ${token.color.border.subtle}; }
.crab-design-scene-sample { width: min(80%, 17rem); padding: .7rem 1rem; display: grid; gap: .55rem; background: ${token.color.surface.content}; border: 1px solid ${token.color.border.subtle}; border-radius: ${token.shape.card}; font-size: .75rem; }
.crab-design-scene-sample div { display: flex; justify-content: space-between; align-items: center; gap: .4rem; }
.crab-design-scene-sample kbd { justify-self: end; color: ${token.color.text.secondary}; }
@media (max-width: 720px) {
}
`;
