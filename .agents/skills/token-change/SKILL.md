---
name: token-change
description: 从组件的计算样式追溯设计令牌，判断应改哪一层，排查引用错误或密度几何偏差。
---

# 追溯令牌

先在出错的主题、尺寸和状态下复现。查元素实际使用的 CSS 变量，再沿 `token.toml` 的 `$ref` 逐层追踪。只有单个主题异常时，先查主题映射和最近的 Provider。

以按钮触控高度为例，用 `rg -n -F 'size.touch-target' components -g token.toml` 找到引用和定义。

| 发现 | 修改位置 |
| --- | --- |
| 仅按钮引用了错误的角色 | [按钮](../../../components/rc-button/token.toml)的 `root.touch.min-height` |
| 多个控件共用的触控目标应调整 | [语义层](../../../components/rc-token-semantic/token.toml)的 `size.touch-target`，沿引用核对受影响控件 |
| 基础尺度的定义本身有误 | [全局层](../../../components/rc-token-global/token.toml)的 `size.48` |

改映射或生成逻辑前，先在[语义层测试](../../../components/rc-token-semantic/src/__tests__/)或使用方写出失败用例。单包运行包内 `generate:token`，跨层运行 `yarn generate:token`。重跑用例和 `yarn check:tokens`，用构建后的 CSS 分别核对可见尺寸和命中区域。

密度变化还要核对 `src/density-geometry.ts`。[几何生成器](../../../components/rc-token-semantic/scripts/generate-density-geometry.mjs)只接受直接引用全局正数 px 值的度量。使用语义包的生成命令才能同时刷新这份产物。
