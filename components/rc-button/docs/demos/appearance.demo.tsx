export const meta = { title: '五种按钮外观', description: '比较主操作、辅助操作和低强调入口。' };
import { useState } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import Button from '@crab-dev/rc-button';

const containerStyle = css`display: grid; gap: ${token.space['section-gap']}; min-width: 0; text-align: center;`;
const noteStyle = css`margin: 0; color: ${token.color.text.secondary}; font-size: ${token.typography.body.medium['font-size']}; line-height: ${token.typography.body.medium['line-height']};`;
const actionsStyle = css`display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: ${token.space['section-gap']};`;

export default function Example() {
    const [message, setMessage] = useState('点击按钮，了解各操作适用的场景。');
    return (
        <section className={containerStyle} aria-label="按钮操作层级">
            <div className={actionsStyle}>
                <Button appearance="primary" onClick={() => setMessage('主按钮 primary，用于提交当前表单，保持一个清晰的行动目标。')}>保存更改</Button>
                <Button appearance="outlined" onClick={() => setMessage('描边按钮 outlined，适合与保存相邻的取消操作。')}>取消</Button>
                <Button appearance="tonal" onClick={() => setMessage('浅色按钮 tonal，适合预览等可选操作。')}>预览</Button>
                <Button appearance="elevated" onClick={() => setMessage('悬浮按钮 elevated，适合叠放在图片或画布上。')}>打开画布</Button>
                <Button appearance="text" onClick={() => setMessage('文字按钮 text，提供帮助或展开补充信息。')}>查看说明</Button>
            </div>
            <output className={noteStyle} aria-live="polite">{message}</output>
        </section>
    );
}
