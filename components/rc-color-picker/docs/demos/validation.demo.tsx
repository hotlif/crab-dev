import { css } from '@crab-dev/css';
import { useState } from '@crab-dev/aot-dom';
import Button from '@crab-dev/rc-button';
import ColorPicker, { formatColor, type OKLCHValue } from '../../src/index.js';

export const meta = {
    title: '颜色草稿与校验',
    description: '打开颜色面板，输入无效的颜色。改正或选择预设后，再应用到巡检标记。',
};

const scene = css`
    display: grid;
    gap: 0.75rem;
    inline-size: min(100%, 20rem);
`;
const initial: OKLCHValue = { lightness: 0.62, chroma: 0.19, hue: 255, alpha: 1 };
const presets = [{ lightness: 0.7, chroma: 0.16, hue: 145, alpha: 1 }];

export default function ColorValidation() {
    const [value, setValue] = useState(initial);
    const [preview, setPreview] = useState(initial);
    return (
        <section className={scene} aria-label="巡检标记">
            <ColorPicker
                aria-label="标记颜色"
                value={value}
                onPreviewChange={setPreview}
                onValueChange={(next) => {
                    setValue(next);
                    setPreview(next);
                }}
                presets={presets}
                allowReset
                clearValue={{ ...initial, alpha: 0 }}
                showEyeDropper={false}
            />
            <output aria-label="预览颜色">预览 {formatColor(preview, 'hex')}</output>
            <output aria-label="已应用颜色">已应用 {formatColor(value, 'hex')}</output>
            <Button
                appearance="text"
                onClick={() => {
                    setValue(initial);
                    setPreview(initial);
                }}
            >
                恢复标记颜色
            </Button>
        </section>
    );
}
