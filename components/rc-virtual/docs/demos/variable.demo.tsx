import { useRef } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import AutoSizer from '@crab-dev/rc-auto-sizer';
import Button from '@crab-dev/rc-button';
import token from '@crab-dev/rc-token-semantic';
import Virtual, { type VirtualHandle } from '../../src/virtual.js';

export const meta = {
    title: '配送中心 · 出库复核日志',
    description: '30 万条出库记录。复核异常多占一行，直接定位异常单后可上下滚动核对相邻出库单。',
    order: 30,
};

const viewport = css`position: relative; height: 288px;`;
const row = css`
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
    padding-inline: ${token.space["component-gap"]};
    border-bottom: 1px solid ${token.color.border.default};
    white-space: nowrap;
    overflow: hidden;
    font-variant-numeric: tabular-nums;
`;
const top = css`height: var(--crab-rc-virtual-top-padding-height, 0px);`;
const bottom = css`height: var(--crab-rc-virtual-bottom-padding-height, 0px);`;

export default function DispatchLog() {
    const grid = useRef<VirtualHandle>(null);
    const heights = Array.from({ length: 300000 }, (_, i) => i % 97 === 0 ? 68 : 40);
    return <section>
        <Button onClick={() => grid.current?.scrollToCell({ rowIndex: 0 })}>回到首单</Button>
        <Button onClick={() => grid.current?.scrollToCell({ rowIndex: 97 * 2400 })}>复核 CK-232801</Button>
        <div className={viewport}>
            <AutoSizer>{({ width, height }) => (
                <Virtual gridRef={grid} role="list" aria-label="出库复核记录" tabIndex={0}
                    viewportWidth={width} viewportHeight={height}
                    gridTemplateColumns={{ count: 1, itemSize: width }}
                    gridTemplateRows={heights} overscanRowCount={2} smoothWheel
                    renderRows={([start, end]) => <>
                        <div className={top} aria-hidden="true" />
                        {Array.from({ length: end - start + 1 }, (_, offset) => {
                            const i = start + offset;
                            return <div key={i} className={row} role="listitem" aria-posinset={i + 1}
                                aria-setsize={heights.length} style={{ height: heights[i] + 'px' }}>
                                <span>CK-{String(i + 1).padStart(6, '0')}　月台 {i % 8 + 1}　{heights[i] > 40 ? '待复核' : '已放行'}</span>
                                {heights[i] > 40 && <small>少扫 1 箱，请核对装车清单。</small>}
                            </div>;
                        })}
                        <div className={bottom} aria-hidden="true" />
                    </>} />
            )}</AutoSizer>
        </div>
    </section>;
}
