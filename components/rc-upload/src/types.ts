import type { ComponentProps } from '@crab-dev/aot-dom';

export type UploadStatus = 'ready' | 'uploading' | 'paused' | 'error' | 'success' | 'canceled';

export interface UploadFile {
    /** 列表中稳定且唯一的标识 */
    id: string;
    /** 原始文件，目录相对路径由 webkitRelativePath 提供 */
    file: File;
    /** 当前传输状态 */
    status: UploadStatus;
    /** 上传百分比，服务器确认前最多为 99 */
    percent: number;
    /** 失败原因 */
    error?: string;
    /** 服务器返回值 */
    response?: unknown;
}

export interface UploadRequestOptions {
    /** 本次传输的文件 */
    file: File;
    /** 当暂停、取消、替换、移除或卸载时中止 */
    signal: AbortSignal;
    /** 上报 0 至 100 的传输百分比 */
    onProgress: (percent: number) => void;
}

/** 成功时返回服务器响应，失败时抛出 Error。 */
export type UploadRequest = (options: UploadRequestOptions) => Promise<unknown>;

export interface UploadRejection {
    file: File;
    reason: 'type' | 'size' | 'count';
}

export interface UploadChangeDetails {
    reason: 'select' | 'remove' | 'start' | 'pause' | 'cancel' | 'retry' | 'progress' | 'success' | 'error';
    /** 发生变化的文件，批量选择时指首个新增文件 */
    file: UploadFile;
}

type TriggerAttributes = Pick<ComponentProps<'button'>, 'id' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'onBlur' | 'onFocus'>;

interface UploadBaseProps extends TriggerAttributes {
    'aria-label'?: string;
    /** 受控列表。设为空数组会移除所有文件并中止请求 */
    value?: readonly UploadFile[];
    /** 非受控初始列表 */
    defaultValue?: readonly UploadFile[];
    /** 选择、移除、进度或状态变化 */
    onValueChange?: (value: UploadFile[], details: UploadChangeDetails) => void;
    /** 含类型、大小或数量不合规的文件时通知 */
    onReject?: (rejected: UploadRejection[]) => void;
    /** 接受的文件扩展名或 MIME 类型，逗号分隔 */
    accept?: string;
    /** 单文件上限，单位字节 */
    maxSize?: number;
    /** 文件总数上限 */
    maxCount?: number;
    /** 允许多选，单选时新文件替换旧文件 */
    multiple?: boolean;
    /** 通过系统选择器选择整个目录，自动启用多选 */
    directory?: boolean;
    /** 上传地址。默认以 multipart/form-data 逐个 POST，不提供地址及 request 时仅选择 */
    action?: string;
    /** 上传请求中的文件字段名，默认为 file */
    name?: string;
    /** 自定义传输，优先于 action */
    request?: UploadRequest;
    /** 选取后自动上传，默认开启 */
    autoUpload?: boolean;
    /** 最大并行上传数，默认为 3 */
    concurrency?: number;
    /** 显示本地图片缩略图 */
    preview?: boolean;
    /** 禁用用户操作，已开始的请求继续执行 */
    disabled?: boolean;
    /** 选择按钮文案 */
    label?: string;
    /** 选择区提示文字 */
    description?: string;
    /** 根节点类名 */
    className?: string;
}

export type UploadProps = UploadBaseProps & ({ value?: never } | { defaultValue?: never });
