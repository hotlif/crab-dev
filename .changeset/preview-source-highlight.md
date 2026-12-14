---
"@crab-dev/rc-component-preview": major
---

组件预览改用 CodeHighlight，移除外部语法库。TSX、JSX、TypeScript、JavaScript 与 AOT DOM 沿用代码着色，CSS、JSON、Python 等其他语言改为纯文本。手动加载样式时请增加 `@crab-dev/rc-code-highlight/css/index.css`。需要其他语言着色时，可单独渲染对应的代码块。
