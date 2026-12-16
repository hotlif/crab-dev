import { css } from '@crab-dev/css';
import { density, densityGeometry, vars } from '@crab-dev/rc-token-semantic/provider';
import { useConfig } from './context.js';
import type { ConfigSize, ConfigDensity } from './types.js';

/** Explicit component sizes win; omitted sizes follow the nearest provider. */
export function useComponentSize<T extends string | number>(size: T | undefined): T | ConfigSize {
    const config = useConfig();
    return size ?? config.size;
}

/** Density owns data rows and spacing independently of control size. */
export const densityStyles: Record<ConfigDensity, string> = {
    compact: css`
        ${vars['density.row']}: ${density.compact.row};
        ${vars['density.header']}: ${density.compact.header};
        ${vars['density.navigation']}: ${density.compact.navigation};
        ${vars['density.item']}: ${density.compact.item};
        ${vars['density.gap']}: ${density.compact.gap};
        ${vars['density.padding']}: ${density.compact.padding};
        ${vars['density.cell-padding']}: ${density.compact['cell-padding']};
    `,
    standard: css`
        ${vars['density.row']}: ${density.standard.row};
        ${vars['density.header']}: ${density.standard.header};
        ${vars['density.navigation']}: ${density.standard.navigation};
        ${vars['density.item']}: ${density.standard.item};
        ${vars['density.gap']}: ${density.standard.gap};
        ${vars['density.padding']}: ${density.standard.padding};
        ${vars['density.cell-padding']}: ${density.standard['cell-padding']};
    `,
    comfortable: css`
        ${vars['density.row']}: ${density.comfortable.row};
        ${vars['density.header']}: ${density.comfortable.header};
        ${vars['density.navigation']}: ${density.comfortable.navigation};
        ${vars['density.item']}: ${density.comfortable.item};
        ${vars['density.gap']}: ${density.comfortable.gap};
        ${vars['density.padding']}: ${density.comfortable.padding};
        ${vars['density.cell-padding']}: ${density.comfortable['cell-padding']};
    `,
};

/** Numeric virtualized geometry is generated from the same L2 density source. */
export const componentDensityMetrics = densityGeometry;
