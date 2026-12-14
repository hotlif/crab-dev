---
"@crab-dev/standards-eslint-preset": major
"@crab-dev/standards-typescript-preset": major
---

浏览器配置入口改为 `eslint.browser.aot-dom.config.mjs` 和 `tsconfig.browser.aot-dom.json`。迁移时同步更新配置引用，并安装宿主的 `@crab-dev/aot-dom`。
