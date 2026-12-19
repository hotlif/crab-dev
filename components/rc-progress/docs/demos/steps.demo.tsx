import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import Progress from '@crab-dev/rc-progress';

export const meta = {
    title: '分段与自定义单位',
    description: '每段代表一份大小相同的工作，文字和读屏说明使用真实单位。',
    order: 30,
};

const tasks = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.space['section-gap']};
    inline-size: 100%;
    max-inline-size: calc(${token.size[96]} * 5);
`;

export default function StepsDemo() {
    return (
        <div className={tasks}>
            <Progress label="报表导出" value={5} max={8} steps={8} size="large"
                format={(value, max) => `${value} / ${max} 份`} />
            <Progress label="文件校对" value={9} max={12} steps={12} variant="circle"
                format={(value, max) => `${value} / ${max} 页`} />
        </div>
    );
}
