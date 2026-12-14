# @crab-dev/rc-dropdown-container

将浮层定位到触发器附近，管理开关状态与视口边界。

## 主要功能

- 相对触发器定位，并在视口边缘调整位置。
- 可用高度不足时限制浮层高度，并提供内部滚动。

通过 AOT DOM 引用关联原生控件，使用 Floating UI DOM 定位。Escape 关闭最上层并恢复触发器焦点，`closeOnFocusOut` 可启用嵌套分支的焦点退出检测。

## 文档

- [使用说明与 API](./docs/index.mdx)
- [示例源码](./docs/demos/)

在当前包目录运行 `yarn start` 可打开组件工作台，查看交互示例。
