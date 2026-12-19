export const meta = {
    title: '颜色选择器',
    description: '拖动色板预览主题色，比较原色，确认后保存。',
};

import { css } from '@crab-dev/css';
import { useState } from '@crab-dev/aot-dom';
import token from '@crab-dev/rc-token-semantic';
import ColorPicker, { type ColorPreset, type OKLCHValue } from '@crab-dev/rc-color-picker';

const rowStyle = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${token.space['component-gap']};
    > span:first-child {
        width: 12rem;
        font-size: ${token.typography.body.medium['font-size']};
        color: ${token.color.text.secondary};
    }
`;

const sizesStyle = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${token.space['component-gap']};
`;

const presets: ColorPreset[] = [
    {
        label: '品牌色',
        colors: [
            { lightness: 0.62, chroma: 0.19, hue: 255, name: '海蓝', description: '主要操作' },
            { lightness: 0.7, chroma: 0.16, hue: 145 },
            { lightness: 0.68, chroma: 0.2, hue: 25 },
        ],
    },
    {
        label: '中性色',
        colors: [
            { lightness: 0.2, chroma: 0, hue: 0 },
            { lightness: 0.5, chroma: 0, hue: 0 },
            { lightness: 0.85, chroma: 0, hue: 0 },
        ],
    },
];

const ColorPickerDemo = () => {
    const [value, setValue] = useState<OKLCHValue>({
        lightness: 0.62,
        chroma: 0.19,
        hue: 255,
        alpha: 1,
    });

    return (
        <div
            className={css`
                display: flex;
                flex-direction: column;
                gap: ${token.space['group-gap']};
                margin-bottom: ${token.space['section-gap']};
            `}
        >
            <div className={rowStyle}>
                <span>主题色</span>
                <ColorPicker
                    aria-label="主题色"
                    triggerMode="dropdown"
                    value={value}
                    onValueChange={setValue}
                    allowReset
                    presets={presets}
                />
            </div>

            <div className={rowStyle}>
                <span>不同尺寸</span>
                <div className={sizesStyle}>
                    <ColorPicker
                        aria-label="小号色块"
                        defaultValue={{ lightness: 0.7, chroma: 0.16, hue: 145 }}
                        size="small"
                    />
                    <ColorPicker aria-label="中号色块" defaultValue={value} size="medium" />
                    <ColorPicker
                        aria-label="大号色块"
                        defaultValue={{ lightness: 0.68, chroma: 0.2, hue: 25 }}
                        size="large"
                    />
                </div>
            </div>

            <div className={rowStyle}>
                <span>无透明度 + RGB 格式</span>
                <ColorPicker
                    defaultValue={{ lightness: 0.7, chroma: 0.1, hue: 200 }}
                    aria-label="不透明背景色"
                    allowAlpha={false}
                    triggerMode="text"
                    defaultFormat="rgb"
                />
            </div>

            <div className={rowStyle}>
                <span>禁用</span>
                <ColorPicker aria-label="禁用的主题色" value={value} disabled />
            </div>
        </div>
    );
};

export default ColorPickerDemo;
