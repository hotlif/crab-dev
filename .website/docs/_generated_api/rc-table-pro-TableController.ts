// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Error = DocsTypePlaceholder;
type Errors = DocsTypePlaceholder;
type Key = DocsTypePlaceholder;
type Patch = DocsTypePlaceholder;
type Promise<T0 = unknown> = DocsTypePlaceholder & { readonly __docsTypeArguments__?: readonly [T0] };
type TableChange = DocsTypePlaceholder;

export interface TableController {
    /**
     * 当前是否有待保存的行。
     */
    "dirty": boolean;

    /**
     * 正在执行保存前校验或批量提交。
     */
    "saving": boolean;

    /**
     * 最近一次表格操作异常，字段校验错误通过 getErrors 读取。
     */
    "error": Error | null;

    /**
     * 读取列配置中的新行初值。
     */
    "getDefaults": () => Patch;

    /**
     * 根据行 ID 和列名读取当前值，包含草稿和计算结果。
     */
    "getValue": (id: Key, name: string) => unknown;

    /**
     * 修改一项，返回是否接受写入。校验结果需另行读取。
     */
    "setValue": (id: Key, name: string, value: unknown) => boolean;

    /**
     * 一次写入同一行的多个字段，支持整步撤销。
     */
    "setValues": (id: Key, values: Patch) => boolean;

    /**
     * 获取所有已修改行的主键和变更字段。
     */
    "getChanges": () => TableChange[];

    /**
     * 按行 ID 读取以列名为键的错误消息。
     */
    "getErrors": (id: Key) => Errors;

    /**
     * 校验指定行，省略 ID 时校验全部修改行。
     */
    "validate": (id?: Key) => Promise<boolean>;

    /**
     * 校验并批量保存，失败返回 false 并保留草稿。
     */
    "save": () => Promise<boolean>;

    /**
     * 撤销上一步，返回是否成功。
     */
    "undo": () => boolean;

    /**
     * 重做上一步，返回是否成功。
     */
    "redo": () => boolean;

    /**
     * 放弃未保存修改并清空错误和历史。
     */
    "reset": () => void;
}
