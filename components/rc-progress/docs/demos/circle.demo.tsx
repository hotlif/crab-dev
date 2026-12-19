import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import Progress from '@crab-dev/rc-progress';

export const meta = {
    title: '环形进度',
    description: '不同尺寸的进度环可以并排展示任务完成比例。',
    order: 20,
};

const tasks = css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${token.space['group-gap']};
`;

export default function CircleDemo() {
    return (
        <div className={tasks}>
            <Progress label="压缩" variant="circle" size="small" value={25} />
            <Progress label="转码" variant="circle" size="medium" value={62} />
            <Progress label="校验完成" variant="circle" size="large" value={100} status="success" />
        </div>
    );
}
