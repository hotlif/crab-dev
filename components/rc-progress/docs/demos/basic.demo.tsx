import { bind, useCell } from '@crab-dev/aot-dom';
import { css } from '@crab-dev/css';
import Button from '@crab-dev/rc-button';
import token from '@crab-dev/rc-token-semantic';
import Progress from '@crab-dev/rc-progress';

export const meta = {
    title: '发布进度',
    description: '每次增加 10%，完成后可以重置。进度条与任务状态同步更新。',
    order: 10,
};

const task = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.space['stack-gap']};
    inline-size: 100%;
    max-inline-size: calc(${token.size[96]} * 5);
`;
const actions = css`
    display: flex;
    flex-wrap: wrap;
    gap: ${token.space['component-gap']};
`;

export default function BasicDemo() {
    const [value, setValue] = useCell(60);
    const complete = () => value() === 100;
    return (
        <div className={task}>
            <strong>{() => complete() ? '发布完成' : '正在发布新版本'}</strong>
            <Progress label="发布进度" value={bind(value)} status={bind(() => complete() ? 'success' : 'normal')} />
            <div className={actions}>
                <Button type="button" appearance="primary" disabled={bind(complete)}
                    onClick={() => setValue(Math.min(100, value() + 10))}>增加 10%</Button>
                <Button type="button" onClick={() => setValue(60)}>重置</Button>
            </div>
        </div>
    );
}
