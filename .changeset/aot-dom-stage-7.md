---
"@crab-dev/rc-app-main-layout": major
"@crab-dev/rc-bar-chart": major
"@crab-dev/rc-canvas": major
"@crab-dev/rc-component-preview": major
"@crab-dev/rc-flow-diagram": major
"@crab-dev/rc-line-chart": major
"@crab-dev/rc-pdf-editor": major
"@crab-dev/rc-pie-chart": major
"@crab-dev/rc-prose": major
"@crab-dev/rc-realm": major
"@crab-dev/rc-router": major
"@crab-dev/rc-scatter-chart": major
---

组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。
