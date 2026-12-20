import type { HTMLAttributes, RefTarget } from '@crab-dev/aot-dom';

export type ProgressSize = 'small' | 'medium' | 'large';
export type ProgressVariant = 'line' | 'circle';
export type ProgressStatus = 'normal' | 'success' | 'warning' | 'error';

export interface ProgressOwnProps extends Omit<HTMLAttributes<HTMLDivElement>,
    'children' | 'role' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow' | 'aria-valuetext'
> {
    /** 任务的无障碍名称。与 aria-label、aria-labelledby 至少提供一个。 */
    label?: string;
    /** 任务的无障碍名称，可替代 label。 */
    'aria-label'?: string;
    /** 指向外部标题的 ID，优先于 label 与 aria-label。 */
    'aria-labelledby'?: string;
    /** 已完成的工作量，限于 0 到 max。省略或非有限值时表示进度未知。 */
    value?: number;
    /** 工作总量，使用有限正数，默认 100。 */
    max?: number;
    /** 线形 line 或环形 circle，默认 line。 */
    variant?: ProgressVariant;
    /** 进度条尺寸。默认跟随 ConfigProvider。 */
    size?: ProgressSize;
    /** 任务状态配色，默认 normal。异常原因应同时通过文字说明。 */
    status?: ProgressStatus;
    /** 分段数。大于 1 的整数启用均匀分段，不改变真实进度。 */
    steps?: number;
    /** 是否显示进度文案，默认 true。 */
    showText?: boolean;
    /** 将工作量格式化为可阅读的文字，同时提供给读屏软件。进度未知时 value 为 undefined。 */
    format?: (value: number | undefined, max: number) => string;
    /** 根节点引用。 */
    ref?: RefTarget<HTMLDivElement>;
}

export type ProgressProps = ProgressOwnProps & (
    | { label: string }
    | { 'aria-label': string }
    | { 'aria-labelledby': string }
);
