# @crab-dev/rc-flex

## 4.0.0-experimental.2

### Patch Changes

- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-virtual@4.0.0-experimental.2

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

### Patch Changes

- [#155](https://github.com/hotlif/crab-dev/pull/155) [`c409751`](https://github.com/hotlif/crab-dev/commit/c409751f00e804960f0f5626bea99d5a6777f568) Thanks [@hotlif](https://github.com/hotlif)! - 修复虚拟 Flex 容器带内边距时 Page Up 和 Page Down 跳过条目的问题。调整容器尺寸后，翻页距离会随实际可见高度更新。
- Updated dependencies [[`cd661a4`](https://github.com/hotlif/crab-dev/commit/cd661a4266f20bacb5b8ff16c4be6617901d7d91), [`2eaa1fd`](https://github.com/hotlif/crab-dev/commit/2eaa1fdf986ea858a69df113a3cf0cd2a91bcc7b), [`c670ca0`](https://github.com/hotlif/crab-dev/commit/c670ca05e44037204eaa44bdce81dd7714274ff5), [`cc76650`](https://github.com/hotlif/crab-dev/commit/cc766509bf4bbae2a84bb6650e97b9de281dba33), [`b19c93d`](https://github.com/hotlif/crab-dev/commit/b19c93da05d7d05608aa93d6ecbb6000ac2cf6dc), [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17)]:
  - @crab-dev/rc-virtual@4.0.0-experimental.1
  - @crab-dev/rc-auto-sizer@4.0.0-experimental.1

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
