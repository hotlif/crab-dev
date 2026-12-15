# @crab-dev/rc-code-highlight

## 3.0.1

### Minor Changes

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - 新增 CodeHighlight，只读展示 TSX AOT DOM 源码。内置分词器识别动态绑定、事件、类型和 JSX，明暗配色随宿主切换，无需安装语法高亮库。

### Patch Changes

- [`06f2e5b`](https://github.com/hotlif/crab-dev/commit/06f2e5bfd55ad5d50a3dea74db38e366d2cf8c3c) Thanks [@hotlif](https://github.com/hotlif)! - CodeHighlight 和组件预览的源码配色参考 VS Code Light+ 与 Dark+。区分控制流、变量、函数、类型、组件和原生标签，修正布尔值和 JSX 属性沿用数字颜色的问题。自定义配色可分别设置 `color.code` 浅深色组中的 `control`、`variable`、`type` 和 `attribute`。组件预览跟随宿主切换明暗时，保留已选中的源码。
