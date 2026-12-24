# DataType 数据类型

从 `@crab-dev/rc-data-type` 导入默认组件 DataType 和具名 Hook `useDataTypes`。用 `<DataType types={[{ name: 'text', editor: LineEdit }]}>` 包裹业务区域，子组件通过 `useDataTypes().get('text')` 查找注册项。详见 [使用说明](docs/index.mdx)。
