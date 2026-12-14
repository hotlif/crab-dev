import { createContext } from '@crab-dev/aot-dom';
import { SEMANTIC_FLOW_DIAGRAM_PALETTE, type FlowDiagramPalette } from './palette.js';

export const FlowDiagramPaletteContext = createContext<FlowDiagramPalette>(
    SEMANTIC_FLOW_DIAGRAM_PALETTE,
);
