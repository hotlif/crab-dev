import type { ProgressProps } from '../index.js';

export const bytes: ProgressProps = {
    label: '上传', value: 1024, max: 4096,
    format: (value, max) => value === undefined ? '准备中' : `${value} / ${max} B`,
};
export const busy: ProgressProps = { 'aria-label': '读取', variant: 'circle' };
export const linked: ProgressProps = { 'aria-labelledby': 'task-title', steps: 8 };

// @ts-expect-error 进度条需要说明任务名称。
export const unnamed: ProgressProps = { value: 12 };
// @ts-expect-error 文案需要能作为 aria-valuetext 读取。
export const invalidFormat: ProgressProps = { label: '归档', format: () => 42 };
// @ts-expect-error 完成量使用数值，百分号交给格式化函数。
export const invalidValue: ProgressProps = { label: '导出', value: '12%' };
// @ts-expect-error 任务状态与任务完成量分开表示。
export const invalidStatus: ProgressProps = { label: '备份', status: 'complete' };
