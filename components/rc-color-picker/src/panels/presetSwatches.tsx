import Button from '@crab-dev/rc-button';
import { css } from '@crab-dev/css';
import token from '../token.js';
import type { ColorPreset, ColorSwatch, OKLCHValue } from '../types.js';
import { contrastRatio, cssColor, oklchToHex, sameColor } from '../utils/color.js';

interface PresetSwatchesProps {
    presets: ColorPreset[];
    value: OKLCHValue;
    title: string;
    allowAlpha: boolean;
    onSelect: (value: OKLCHValue, event: Event) => void;
}

function normalize(presets: ColorPreset[], title: string) {
    const groups: { label: string; colors: ColorSwatch[] }[] = [];
    const loose: ColorSwatch[] = [];
    for (const preset of presets) {
        if ('colors' in preset) groups.push(preset);
        else loose.push(preset);
    }
    if (loose.length) groups.unshift({ label: title, colors: loose });
    return groups;
}

const swatchStyle = css`
    width: ${token.swatch.width};
    height: ${token.swatch.width};
    border-radius: ${token.swatch['border-radius']};
    stroke: ${token.swatch['border-color']};
    stroke-width: ${token.swatch['border-width']};
    forced-color-adjust: none;
`;
const actionStyle = css`
    && {
        width: 100%;
        padding: 0;
        height: ${token.swatch.cell.width};
        min-width: 0;
    }
    && svg {
        vertical-align: middle;
    }
    @media (pointer: coarse) {
        && {
            height: ${token.swatch.touch.width};
        }
    }
`;
const groupStyle = css`
    font-size: ${token.swatch.group.label['font-size']};
    color: ${token.swatch.group.label.color};
    overflow-wrap: anywhere;
    > div {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(${token.swatch.cell.width}, 1fr));
        @media (pointer: coarse) {
            grid-template-columns: repeat(auto-fill, minmax(${token.swatch.touch.width}, 1fr));
        }
    }
`;

function Swatch({
    color,
    value,
    onSelect,
    allowAlpha,
}: {
    color: ColorSwatch;
    value: OKLCHValue;
    onSelect: PresetSwatchesProps['onSelect'];
    allowAlpha: boolean;
}) {
    const { name, description, ...channels } = color;
    const sample = allowAlpha ? channels : { ...channels, alpha: 1 };
    const label = [name, oklchToHex(sample), description].filter(Boolean).join(' · ');
    const selected = sameColor(sample, value);
    return (
        <Button
            type="button"
            appearance="text"
            aria-label={label}
            title={label}
            aria-pressed={selected}
            className={actionStyle}
            onClick={(e) => onSelect(sample, e)}
        >
            <svg className={swatchStyle} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <rect x="0.5" y="0.5" width="19" height="19" rx="4" fill={cssColor(sample)} />
                {selected && (
                    <path
                        d="m5 10 3 3 7-7"
                        fill="none"
                        stroke={
                            contrastRatio(sample) < 3
                                ? token.panel.plane.marker['outline-color']
                                : token.panel.plane.marker['border-color']
                        }
                        strokeWidth="2"
                    />
                )}
            </svg>
        </Button>
    );
}

export default function PresetSwatches({
    presets,
    title,
    value,
    allowAlpha,
    onSelect,
}: PresetSwatchesProps) {
    const groups = normalize(presets, title);
    return (
        <div>
            {groups.map((group, index) => (
                <div key={index} className={groupStyle} role="group" aria-label={group.label}>
                    <span>{group.label}</span>
                    <div>
                        {group.colors.map((color, i) => (
                            <Swatch
                                key={i}
                                color={color}
                                value={value}
                                allowAlpha={allowAlpha}
                                onSelect={onSelect}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
