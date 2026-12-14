import { useState } from '@crab-dev/aot-dom';
import Flex from '@crab-dev/rc-flex';
import Radio, { RadioGroup } from '@crab-dev/rc-radio';
import Slider from '@crab-dev/rc-slider';
import Tag from '@crab-dev/rc-tag';
import token from '@crab-dev/rc-token-semantic';

export const meta = {
    title: '间距',
    description: '切换三个常用间距，或用滑块逐像素调整文件类型标签之间的留白。',
};

const spacingOptions = [
    { label: '小', value: 8 },
    { label: '中', value: 16 },
    { label: '大', value: 24 },
    { label: '自定义', value: 'custom' },
];
const fileTypes = ['文档', '表格', '演示', '图像'];

export default function GapDemo() {
    const [preset, setPreset] = useState<string | number>(16);
    const [customGap, setCustomGap] = useState(32);
    const gap = typeof preset === 'number' ? preset : customGap;

    return (
        <Flex direction="column" gap={16}>
            <Flex wrap="wrap" align="center" gap={12}>
                <RadioGroup aria-label="间距档位" size="small" value={preset} onValueChange={setPreset}>
                    {spacingOptions.map(option => <Radio key={option.value} value={option.value}>{option.label}</Radio>)}
                </RadioGroup>
                <code>{`gap={${gap}}`}</code>
            </Flex>
            {preset === 'custom' && (
                <Slider
                    aria-label="自定义间距"
                    aria-valuetext={`${gap} 像素`}
                    min={0} max={40} step={1}
                    value={customGap}
                    onValueChange={setCustomGap}
                    style={{ inlineSize: 'min(100%, 240px)' }}
                />
            )}
            <Flex
                role="group" aria-label="文件类型" wrap="wrap" align="center" gap={gap}
                style={{
                    padding: '16px',
                    minBlockSize: '80px',
                    boxSizing: 'border-box',
                    border: `1px solid ${token.color.border.default}`,
                    borderRadius: token.shape.control,
                }}
            >
                {fileTypes.map(label => <Tag key={label} color="primary">{label}</Tag>)}
            </Flex>
        </Flex>
    );
}
