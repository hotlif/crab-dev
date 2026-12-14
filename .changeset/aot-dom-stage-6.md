---
"@crab-dev/rc-virtual": major
"@crab-dev/rc-table": major
"@crab-dev/rc-table-pro": major
"@crab-dev/rc-tree": major
"@crab-dev/rc-form": major
---

组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。
