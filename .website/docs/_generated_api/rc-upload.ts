// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type UploadChangeDetails = DocsTypePlaceholder;
type UploadFile = DocsTypePlaceholder;
type UploadRejection = DocsTypePlaceholder;
type UploadRequest = DocsTypePlaceholder;

export interface UploadProps {
    /**
     * 为缺少可见标签的控件提供无障碍名称。
     */
    "aria-label"?: string;

    /**
     * 受控列表。设为空数组会移除所有文件并中止请求
     */
    "value"?: (readonly UploadFile[]) & (never);

    /**
     * 非受控初始列表
     */
    "defaultValue"?: (readonly UploadFile[]) & (never);

    /**
     * 选择、移除、进度或状态变化
     */
    "onValueChange"?: (value: UploadFile[], details: UploadChangeDetails) => void;

    /**
     * 含类型、大小或数量不合规的文件时通知
     */
    "onReject"?: (rejected: UploadRejection[]) => void;

    /**
     * 接受的文件扩展名或 MIME 类型，逗号分隔
     */
    "accept"?: string;

    /**
     * 单文件上限，单位字节
     */
    "maxSize"?: number;

    /**
     * 文件总数上限
     */
    "maxCount"?: number;

    /**
     * 允许多选，单选时新文件替换旧文件
     */
    "multiple"?: boolean;

    /**
     * 通过系统选择器选择整个目录，自动启用多选
     */
    "directory"?: boolean;

    /**
     * 上传地址。默认以 multipart/form-data 逐个 POST，不提供地址及 request 时仅选择
     */
    "action"?: string;

    /**
     * 上传请求中的文件字段名，默认为 file
     */
    "name"?: string;

    /**
     * 自定义传输，优先于 action
     */
    "request"?: UploadRequest;

    /**
     * 选取后自动上传，默认开启
     */
    "autoUpload"?: boolean;

    /**
     * 最大并行上传数，默认为 3
     */
    "concurrency"?: number;

    /**
     * 显示本地图片缩略图
     */
    "preview"?: boolean;

    /**
     * 禁用用户操作，已开始的请求继续执行
     */
    "disabled"?: boolean;

    /**
     * 选择按钮文案
     */
    "label"?: string;

    /**
     * 选择区提示文字
     */
    "description"?: string;

    /**
     * 根节点类名
     */
    "className"?: string;
}
