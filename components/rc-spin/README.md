# @crab-dev/rc-spin

显示耗时操作的加载状态，支持延迟显示和区域加载遮罩。

## 主要功能

- 不传 `children` 时显示独立指示器；传入时显示区域加载遮罩。
- `delay` 延迟显示，避免短请求引起指示器闪现。
- 包裹模式使用 `aria-busy` 表达加载状态，并通过 `inert` 暂停内容区交互。
- `tip` 提供操作说明，`label` 提供默认加载名称。
- 减少动态效果偏好下，将旋转改为低频透明度变化。
- 宿主已提供加载语义时，可从 `@crab-dev/rc-spin` 具名导入 `SpinIndicator`。Button 使用此入口，便于 Wake 一并加载指示环样式。
- 使用轻量入口 `@crab-dev/rc-spin/indicator` 可跳过计时和遮罩逻辑。请确保 `@crab-dev/rc-spin/css/index.css` 已加载到指示环所在的文档或 Shadow Root。
- `variant="expressive"` 提供符合 Material 3 Expressive 形状与动态语言的加载反馈。

## 文档

- [使用说明与 API](./docs/index.mdx)
- [示例源码](./docs/demos/)

在当前包目录运行 `yarn start` 可打开组件工作台，查看交互示例。
