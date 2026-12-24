---
"@crab-dev/rc-data-type": minor
"@crab-dev/rc-table": minor
"@crab-dev/rc-table-pro": major
---

新增 DataType，子组件可按名称共享编辑器。Table 新增 getDataValueAccessor，供渲染、编辑和导出统一读取列路径。

TablePro 已移除旧的类型加载器接口。请使用上层 DataType 的 types 数组注册 name 和 editor，把原先的表格回调移至 extensions.table。导出回调改为接收 { value, row }。需要编辑的叶子列须设置 editable 为 true，单元格编辑结果通过 onCellEditRecordsChange 写回。静态列数组和异步加载函数均传给 columns。
