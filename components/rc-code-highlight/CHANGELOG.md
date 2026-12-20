# @crab-dev/rc-code-highlight

## 4.0.0-experimental.1

### Major Changes

- [#138](https://github.com/hotlif/crab-dev/pull/138) [`fdc024a`](https://github.com/hotlif/crab-dev/commit/fdc024afc52e1137ca64a4b7b85ad8c9300d6f17) Thanks [@hotlif](https://github.com/hotlif)! - 组件使用 Wake 和 Crab CSS 0.4.3 构建。使用 AOT DOM 的组件要求宿主安装 `@crab-dev/aot-dom@^0.4.3`，请同步更新远程模块共享配置，确保宿主和组件共用一份运行时。
  日期和时间选择器移除了内置 Temporal 兼容实现。使用前请确认宿主提供 `globalThis.Temporal`，不支持的环境需要由应用提供兼容实现。

## 3.0.1

### Minor Changes

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - 新增 CodeHighlight，只读展示 TSX AOT DOM 源码。内置分词器识别动态绑定、事件、类型和 JSX，明暗配色随宿主切换，无需安装语法高亮库。

### Patch Changes

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - CodeHighlight 和组件预览的源码配色参考 VS Code Light+ 与 Dark+。区分控制流、变量、函数、类型、组件和原生标签，修正布尔值和 JSX 属性沿用数字颜色的问题。自定义配色可分别设置 `color.code` 浅深色组中的 `control`、`variable`、`type` 和 `attribute`。组件预览跟随宿主切换明暗时，保留已选中的源码。
