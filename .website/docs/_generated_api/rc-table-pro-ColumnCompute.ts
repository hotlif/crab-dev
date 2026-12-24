// THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
// Wake 通过该扁平接口构建属性搜索索引；真实 API 仍以组件源码为准。



export interface ColumnCompute {
    /**
     * 四则运算或字符串拼接。
     */
    "op": 'add' | 'subtract' | 'multiply' | 'divide' | 'concat';

    /**
     * 按运算顺序列出的字段路径。
     */
    "fields": string[];

    /**
     * 数值结果保留的小数位数，范围 0 到 20。
     */
    "scale"?: number;
}
