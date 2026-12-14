---
"@crab-dev/rc-dropdown-container": major
"@crab-dev/rc-tooltip": major
"@crab-dev/rc-menu": major
"@crab-dev/rc-drawer": major
"@crab-dev/rc-dialog": major
"@crab-dev/rc-select": major
"@crab-dev/rc-color-picker": major
"@crab-dev/rc-cron-picker": major
"@crab-dev/rc-date-picker": major
---

组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。
