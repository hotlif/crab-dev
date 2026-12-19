# @crab-dev/rc-hooks

在 Wake AOT DOM 组件中复用键盘事件、受控状态、尺寸测量和定时器。

## 主要功能

- 提供受控状态、键盘事件、尺寸测量、定时器和媒体查询 Hook。
- 通过 `useDragResize` 实现指针与键盘尺寸调整。所有 Hook 均为具名导出。
- 仅使用定时器时，可通过 `import { useTimeout } from "@crab-dev/rc-hooks/timeout"` 按需引入同一个 Hook。
- 受控值返回固定元组。媒体查询、尺寸、倒计时和动画列表返回读取函数，调用时取得最新值。

## 文档

- [使用说明与 API](./docs/index.mdx)
- [示例源码](./docs/demos/)

在当前包目录运行 `yarn start` 可打开组件工作台，查看交互示例。
