import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import Progress from '@crab-dev/rc-progress';

export const meta = {
    title: '任务状态与未知进度',
    description: '未知总量时省略 value。暂停和失败保留已完成的进度，同时说明原因。',
    order: 40,
};

const tasks = css`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: ${token.space['section-gap']};
    inline-size: 100%;
    max-inline-size: calc(${token.size[96]} * 5);
`;

export default function StatusDemo() {
    return (
        <div className={tasks}>
            <Progress label="读取文件" format={() => '正在读取'} />
            <Progress label="文件备份" status="warning" value={40} format={value => `已暂停 · ${value}%`} />
            <Progress label="文件上传" status="error" value={68} format={value => `网络中断 · ${value}%`} />
            <Progress label="报告生成" status="success" value={100} format={() => '已完成'} />
        </div>
    );
}
