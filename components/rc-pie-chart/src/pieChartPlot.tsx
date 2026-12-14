import { bind, useLayoutEffect, useRef, useState } from '@crab-dev/aot-dom';
import type { DOMEvent } from '@crab-dev/aot-dom';
import { Canvas, Circle } from '@crab-dev/rc-canvas';
import type { PieGeometry, PieSlice } from './layout.js';
import type { PieChartPalette } from './palette.js';
import type { PieChartProps } from './types.js';
import { keyboardLayerStyle, plotStyle, sliceButtonStyle, tooltipStyle, tooltipValueStyle } from './pieChartPlot.styles.js';

interface PlotProps {
    width: number;
    height: number;
    geometry: PieGeometry;
    slices: readonly PieSlice[];
    sliceKeys: readonly string[];
    colors: readonly string[];
    palette: PieChartPalette;
    caption: string;
    formatValue: (value: number) => string;
    formatPercentage: (percentage: number) => string;
    onSliceClick?: PieChartProps['onSliceClick'];
}

function sliceAnchor(slice: PieSlice, geometry: PieGeometry) {
    const angle = (slice.startAngle + slice.endAngle) / 2;
    const radius = (geometry.innerRadius + geometry.outerRadius) / 2;
    return {
        left: geometry.centerX + radius * Math.cos(angle),
        top: geometry.centerY + radius * Math.sin(angle),
    };
}

function anchorStyle(slice: PieSlice, geometry: PieGeometry) {
    const { left, top } = sliceAnchor(slice, geometry);
    return { left: left + 'px', top: top + 'px' };
}

const TOOLTIP_OFFSET = 12;

export default function PieChartPlot({
    width, height, slices, sliceKeys, geometry, colors, palette, caption, formatValue, formatPercentage, onSliceClick,
}: PlotProps) {
    const plotRef = useRef<HTMLDivElement>(null);
    const [focusKey, setFocusKey] = useState<string | null>(null);
    const [pinnedKey, setPinnedKey] = useState<string | null>(null);
    const [hoveredKey, setHoveredKey] = useState<string | null>(null);
    const focusPosition = Math.max(0, slices.findIndex(slice => sliceKeys[slice.index] === focusKey));
    const selected = slices.find(slice => sliceKeys[slice.index] === (hoveredKey ?? pinnedKey));

    function dismiss() {
        setHoveredKey(null);
        setPinnedKey(null);
    }

    useLayoutEffect(() => {
        const doc = plotRef.current?.ownerDocument;
        if (!selected || !doc) return;
        // 悬停时焦点可能仍在图表外，Escape 也要能关闭提示。
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') dismiss();
        };
        doc.addEventListener('keydown', handleEscape);
        return () => doc.removeEventListener('keydown', handleEscape);
    }, () => [Boolean(selected)]);

    function pin(key: string) {
        setHoveredKey(null);
        setPinnedKey(key);
    }

    function activate({ index, name, value, percentage }: PieSlice) {
        pin(sliceKeys[index]);
        onSliceClick?.({ index, name, value, percentage });
    }

    function navigate(event: DOMEvent<HTMLDivElement, KeyboardEvent>) {
        let next: number;
        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowDown': next = Math.min(focusPosition + 1, slices.length - 1); break;
            case 'ArrowLeft':
            case 'ArrowUp': next = Math.max(focusPosition - 1, 0); break;
            case 'Home': next = 0; break;
            case 'End': next = slices.length - 1; break;
            default: return;
        }
        event.preventDefault();
        event.currentTarget.querySelectorAll('button')[next]?.focus();
    }

    return (
        <div ref={plotRef} className={plotStyle} style={{ width: width + 'px', height: height + 'px', backgroundColor: palette.canvasBackground }}
            onFocusOut={event => {
                if (!event.currentTarget.contains(event.relatedTarget instanceof Node ? event.relatedTarget : null)) dismiss();
            }}
            onKeyDown={event => {
                if (event.key === 'Escape' && selected) {
                    event.stopPropagation();
                    dismiss();
                }
            }}
        >
            <div aria-hidden="true">
                <Canvas width={width} height={height} tabIndex={-1} onEmptyClick={dismiss}>
                    {slices.map(slice => (
                        <Circle key={sliceKeys[slice.index]} cx={geometry.centerX} cy={geometry.centerY}
                            r={geometry.outerRadius} innerRadius={geometry.innerRadius}
                            startAngle={slice.startAngle} endAngle={slice.endAngle}
                            fill={colors[slice.index]} stroke={palette.canvasBackground}
                            strokeWidth={Math.min(
                                slice.index === selected?.index ? 3 : 1,
                                (slice.endAngle - slice.startAngle) * geometry.outerRadius / 4,
                                (geometry.outerRadius - geometry.innerRadius) / 4,
                            )}
                            cursor={onSliceClick ? 'pointer' : undefined}
                            onMouseEnter={() => setHoveredKey(sliceKeys[slice.index])}
                            onMouseLeave={() => setHoveredKey(null)}
                            onClick={event => {
                                if (event.nativeEvent.button === 0) activate(slice);
                            }}
                        />
                    ))}
                </Canvas>
            </div>
            <div role="group" aria-label={caption} className={keyboardLayerStyle} onKeyDown={navigate}>
                {slices.map((slice, position) => (
                    <button key={sliceKeys[slice.index]} type="button" className={sliceButtonStyle}
                        style={anchorStyle(slice, geometry)}
                        aria-label={`${slice.name} ${formatValue(slice.value)} ${formatPercentage(slice.percentage)}`}
                        tabIndex={position === focusPosition ? 0 : -1}
                        onFocus={() => {
                            setFocusKey(sliceKeys[slice.index]);
                            pin(sliceKeys[slice.index]);
                        }}
                        onClick={() => activate(slice)}
                    />
                ))}
            </div>
            {bind(() => {
                const activeSlice = selected;
                if (!activeSlice) return null;
                const anchor = sliceAnchor(activeSlice, geometry);
                return (
                    <div aria-hidden="true" className={tooltipStyle} style={{
                        ...(anchor.left > width / 2
                            ? { right: width - anchor.left + TOOLTIP_OFFSET + 'px', maxWidth: Math.max(0, anchor.left - TOOLTIP_OFFSET) + 'px' }
                            : { left: anchor.left + TOOLTIP_OFFSET + 'px', maxWidth: Math.max(0, width - anchor.left - TOOLTIP_OFFSET) + 'px' }),
                        ...(anchor.top > height / 2 ? { bottom: height - anchor.top + 'px' } : { top: anchor.top + 'px' }),
                    }}>
                        <span>{activeSlice.name}</span>
                        <span className={tooltipValueStyle}>{formatValue(activeSlice.value)} · {formatPercentage(activeSlice.percentage)}</span>
                    </div>
                );
            })}
        </div>
    );
}
