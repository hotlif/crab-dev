// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。

type DocsTypePlaceholder = ((...args: never[]) => unknown) & {
    readonly [key: string]: DocsTypePlaceholder;
    readonly [key: number]: DocsTypePlaceholder;
};
type Condition = DocsTypePlaceholder;
type FieldRef = DocsTypePlaceholder;

export interface ColumnRule {
    /**
     * 当前行满足条件时才执行这条规则。
     */
    "when"?: Condition;

    /**
     * 拒绝空值和空白文本，允许数字 0。
     */
    "required"?: boolean;

    /**
     * 含边界的数值下限，也可引用同一行字段。
     */
    "min"?: number | FieldRef;

    /**
     * 含边界的数值上限，也可引用同一行字段。
     */
    "max"?: number | FieldRef;

    /**
     * 发送给 validate 接口的校验器名称。
     */
    "validator"?: string;

    /**
     * 远程校验的触发时机，提交时会重新检查。
     * @default submit
     */
    "trigger"?: 'change' | 'blur' | 'submit';

    /**
     * 规则未通过时显示的提示，服务端消息优先。
     */
    "message"?: string;
}
