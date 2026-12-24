# @crab-dev/rc-table-pro

基于 Table 集成数据加载、查询、列管理和导出。

## 主要功能

- [useTableDataSource](docs/index.mdx) 管理本地数组、可取消的异步查询、按需写入和推送订阅。
- `columns` 接受静态列或异步列函数，`dataSource` 必须传入 `useTableDataSource` 的返回值。
- 使用 `DataType` 配置数据类型对应的渲染器、筛选器和编辑器。
- 集成分页、列管理、导出和自适应容器。
- [门店补货示例](docs/demos/purchase.demo.tsx) 使用后端列协议、字典、库存校验、权限、联动和计算列，通过 `useTablePro()` 管理草稿与批量保存。

## 文档

- [使用说明与 API](./docs/index.mdx)
- [示例源码](./docs/demos/)

在当前包目录运行 `yarn start` 可打开组件工作台，查看交互示例。
