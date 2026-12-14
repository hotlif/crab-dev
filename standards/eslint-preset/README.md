# @crab-dev/standards-eslint-preset

此包已弃用，以下接入方式面向仍在使用 ESLint 的外部消费方。Crab 仓库使用 `wake lint`，根配置通过 `aot-dom/*` 规则检查 JSX 的 key、重复属性、组件引用和 children。

本预设内部固定 `typescript@6.0.2`，供 typescript-eslint 调用 JavaScript 编译器 API。工作区类型检查使用官方 TypeScript 7.0.2。ESLint 与 `@eslint/js` 使用 9.39.5，以满足 import 插件的 peer 范围。

为浏览器 AOT DOM 代码和 Node.js 工具提供共享 ESLint 配置。

## 浏览器 AOT DOM 项目

迁移时将浏览器配置切换到 `Browser.aotDom`，并移除原有框架插件。该预设保留浏览器全局变量、JSX 解析、TypeScript 推荐检查和相对导入扩展名检查。Node.js 工具继续使用 `Node`。以下示例放在包根目录的 `eslint.config.js` 中。

```js
import { Browser } from "@crab-dev/standards-eslint-preset";

export default [...Browser.aotDom];
```

## Node.js 项目

```js
import { Node } from "@crab-dev/standards-eslint-preset";

export default [...Node];
```

原有外部消费项目可继续将本包声明为 `devDependencies`，并通过其 ESLint 脚本使用以上配置。本仓库已迁移至 `yarn lint`（Wake 原生检查），不再使用该预设执行检查。
