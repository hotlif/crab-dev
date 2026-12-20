export const meta = {
    title: '操作与状态',
    description: '图标跟随相邻文字的大小和颜色。单独表达状态时用 label 描述含义。',
};

import { css } from '@crab-dev/css';
import token from '@crab-dev/rc-token-semantic';
import { SearchIcon, CalendarIcon, DownloadIcon, SuccessIcon, WarningIcon, ErrorIcon } from '../../src/index.js';

const row = css`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: ${token.space['section-gap']};
    & > span {
        display: inline-flex;
        align-items: center;
        gap: ${token.space['inline-gap']};
    }
`;

export default function Basic() {
    return (
        <div className={row}>
            <span><SearchIcon /> 查找</span>
            <span><CalendarIcon /> 日期</span>
            <span><DownloadIcon /> 下载</span>
            <span>
                <SuccessIcon size={20} color={token.color.feedback.success.icon} label="成功" />
                <WarningIcon size={20} color={token.color.feedback.warning.icon} label="警告" />
                <ErrorIcon size={20} color={token.color.feedback.error.icon} label="错误" />
            </span>
        </div>
    );
}
