# @crab-dev/rc-flex

## 3.0.1

### Major Changes

- [`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2) Thanks [@hotlif](https://github.com/hotlif)! - 组件及公共类型迁移到 `@crab-dev/aot-dom`。宿主需安装共享运行包 `@crab-dev/aot-dom@^0.2.0`，使用 Wake 0.2.0 编译 TSX，并将 `jsxImportSource` 设为 `@crab-dev/aot-dom`。事件参数使用原生 DOM 事件，文本输入通过 `onInput` 订阅。迁移示例见组件库迁移指南。

- [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03) Thanks [@hotlif](https://github.com/hotlif)! - Adopt the Crab UI design language across all packages. Remove the md3, macos and shadcn themes. Omit designSystem or pass "crab", update data-crab-design and preview configuration, and use crabColorContract. Color mode, brand, sizing, density, language and direction remain independent. See the migration guide for CSS, time picker and form layout changes.

### Minor Changes

- [#123](https://github.com/hotlif/crab-dev/pull/123) [`a4491e9`](https://github.com/hotlif/crab-dev/commit/a4491e94a39060b64c9777bf419f55ed54bc0457) Thanks [@hotlif](https://github.com/hotlif)! - 新增 Flex 弹性布局，可调整子元素的排列方向、间距和对齐方式，并为长列表启用虚拟滚动。

### Patch Changes

- Updated dependencies [[`00b79dd`](https://github.com/hotlif/crab-dev/commit/00b79dd45ee5f5b5c802a661951211e0652698c2), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`6e739fa`](https://github.com/hotlif/crab-dev/commit/6e739fa51dec370618d438d9dc54b334de627d03), [`9c05c12`](https://github.com/hotlif/crab-dev/commit/9c05c1277bfe13c7cf00e44f1a56d17baabc2935), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`4d81ab3`](https://github.com/hotlif/crab-dev/commit/4d81ab3202ae3091a64aabfea503e795e831464d), [`a4491e9`](https://github.com/hotlif/crab-dev/commit/a4491e94a39060b64c9777bf419f55ed54bc0457)]:
  - @crab-dev/rc-auto-sizer@3.0.1
  - @crab-dev/rc-virtual@3.0.1
