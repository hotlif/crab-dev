---
"@crab-dev/rc-flex": major
"@crab-dev/rc-divider": major
"@crab-dev/rc-empty": major
"@crab-dev/rc-skeleton": major
"@crab-dev/rc-badge": major
"@crab-dev/rc-avatar": major
"@crab-dev/rc-card": major
"@crab-dev/rc-tag": major
"@crab-dev/rc-alert": major
"@crab-dev/rc-breadcrumbs": major
"@crab-dev/rc-auto-sizer": major
"@crab-dev/rc-split-pane": major
"@crab-dev/rc-masonry": major
"@crab-dev/rc-switch": major
"@crab-dev/rc-checkbox": major
"@crab-dev/rc-radio": major
"@crab-dev/rc-segmented": major
"@crab-dev/rc-line-edit": major
"@crab-dev/rc-text-edit": major
"@crab-dev/rc-number-edit": major
"@crab-dev/rc-slider": major
"@crab-dev/rc-pagination": major
"@crab-dev/rc-tabs": major
"@crab-dev/rc-message": major
"@crab-dev/rc-notification": major
---

组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。
