# @crab-dev/rc-component-preview

在文档中展示组件预览、示例源码和说明。

## 主要功能

- 组合实时预览、示例标题、说明和源码。
- 鼠标悬停或键盘聚焦时，在预览底部中央显示复制、展开源码和打开新窗口的图标按钮。触屏设备保留可见入口。

首次展开时按需载入 CodeHighlight，为 TSX、JSX、TypeScript、JavaScript 和 AOT DOM 示例着色，其他语言显示纯文本。复制时保留原文，代码和原始 HTML 都不会作为页面标记执行。

## 文档

- [使用说明与 API](./docs/index.mdx)
- [示例源码](./docs/demos/)

在当前包目录运行 `yarn start` 可打开组件工作台，查看交互示例。
