# 组件实现约定

继承[根规则](../AGENTS.md)。产品层级见[库架构](../.website/docs/guides/library-architecture.mdx)，公共接口见[公共 API](../.website/docs/guides/public-api.mdx)，设计和尺寸见[设计体系](../.website/docs/guides/design-styles.mdx)、[尺寸与密度](../.website/docs/guides/component-sizing.mdx)。产品元数据只维护[产品清单](../library.manifest.json)。

## 先写组件测试

遵循[测试驱动开发](../AGENTS.md#测试驱动开发)。改组件前，先在 `src/__tests__/` 查找相关用例，从具体源文件导入被测对象，验证使用者能观察到的结果。

| 要验证的行为 | 从哪里开始 |
| --- | --- |
| 计算、状态转换、Hook | 给定输入或操作，断言返回值和状态变化。能独立测试的计算直接测函数 |
| 组件交互 | 用公开 props 渲染，模拟真实操作，断言可访问名称、状态、回调参数或次数。例如按钮在一次键盘激活后只触发一次操作 |
| 公共类型 | 在包内类型用例中覆盖合法用法和应被拒绝的用法，运行包内 `yarn typecheck` |
| 布局、滚动、真实焦点、日期或 Intl 等平台行为 | 在包声明的 browser 环境中先复现，记录运行条件。DOM 环境没有布局引擎 |

- 包内 `yarn test` 使用 Wake Test。通过包脚本传入单文件路径，例如在仓库根运行 `yarn workspace @crab-dev/rc-button test src/__tests__/button-press.test.tsx`。不手拼 Node 启动命令。
- 核心 API 从 `@crab-dev/wake/test`、DOM API 从 `@crab-dev/wake/test/dom` 导入。render、renderComponent、事件、Hook 与 clock 按异步 API 使用。cleanup 交 Wake，替身使用 `mock.fn` / `mock.module` / `mock.import`。
- 普通交互优先用 DOM。浮层、尺寸或动画作为外部依赖时可用保留语义的最小替身，缺失 API 在 `beforeAll` 中模拟。act 告警和泄漏视为错误，coverage 使用 text/lcov。
- 除非入口负责运行时校验，避免用类型断言构造调用方无法传入的值。区分必传值与合法空状态，例如 `Tabs` 的 `items` 必传，可直接遍历，空数组取首项时用 `items[0]?.key`。默认值只在解析入口给一次。

## 包结构与依赖

- 源码使用 `src/{component}.tsx`、`src/types.ts`、`src/index.ts`。文档源为 `docs/index.mdx`，示例为 `docs/demos/*.demo.tsx`。API 从真实 TS 类型与 Wake 原始 `public/docgen.json` 元数据共同生成，源类型为权威，不手工补 API 表。
- 主组件默认导出；类型、Hook 和工具具名导出。基础支撑、CSS-only 或无主组件包按职责声明导出，不强造界面组件。
- 优先复用已有 `@crab-dev/rc-*` 通用能力并声明依赖，不以原生重复实现等价组件或引入第三方 UI 库替代。
- 直接或传递使用 `@crab-dev/aot-dom` 的公开包在 `peerDependencies` 声明宿主需求，并保留 `devDependencies` 供构建与测试；不放入 `dependencies` 引入多副本，独立消费不能依赖隐式 peer。区分运行时和文档依赖，文档依赖不得冒充运行时拓扑。
- 继承共享 TypeScript 预设，不覆盖已有选项；严格模式、ESNext、bundler 解析、4 空格缩进。组件内优先相对导入，仅深层路径需要时使用 `@/`、`@@/`。

## AOT DOM 与接口

- 组件初始化时创建状态和资源。ref 作为普通属性传入，挂载清理优先使用 ref 回调的返回值。上下文通过 `useContext` 和 `<Context.Provider value={...}>` 共享。
- JSX 使用动态字段或读取函数。纯派生值可直接声明，需要显式依赖时用 `bind(read, () => [...])`。`useEffect(fn)` 跟踪同步读取，`useEffect(fn, [])` 只在挂载时执行，返回清理函数处理卸载。事件中需要最新值时使用 `useEvent`。避免在初始化时写入尚未挂载的 ref。
- 关联 label、说明和标题的 ID 使用 `useId`。异步操作要处理取消、过期结果和卸载清理。
- 原生属性经 `Omit` 继承后覆盖；互斥与无障碍约束用可辨识联合。泛型用普通函数，不用 `any` 或非必要双重断言。
- 值和 Group 采用 `value` / `defaultValue` / `onValueChange`，单控件布尔采用 `checked` / `defaultChecked` / `onCheckedChange`；合法的只读受控展示允许省略语义回调。原生 `onChange` 保留 DOM 语义。具名集合保留 `selectedKeys` / `checkedKeys` / `expandedKeys` 与对应 Change 回调，详情说明原因和事件。
- 配置采用 `designSystem`、`colorMode`、`brandColor`、`size`、`density`。通用尺寸 `small / medium / large` 与密度 `compact / standard / comfortable` 独立；Button 的 `xs / s / m / l / xl` 等专门变体必须显式声明。

## 组件性能约束

遵循[性能约束](../AGENTS.md#性能约束)。新增或修改交互时，按场景核对以下行为。

- **局部更新**　静态结构和样式交给 AOT DOM 与 Crab CSS 处理。动态字段只读取所需依赖，值未变时避免重复写入 DOM。局部状态变化不得重建无关子树或丢失焦点、选择和草稿。
- **大集合**　区分排序、筛选等全量操作与滚动、悬停、单项选择等局部操作。局部操作避免逐项扫描或复制整个集合。虚拟列表只渲染可见范围和必要的缓冲项，复用仍在范围内且内容未变的节点。
- **高频交互**　输入、拖动和滚动优先给出反馈。集中读取布局再批量写入，避免循环中交替读写。只合并可省略中间状态的视觉更新，保留事件顺序、累计位移和最终位置。耗时计算可分片，过期任务不得覆盖新结果。
- **资源生命周期**　按使用周期创建监听器、观察器、定时器和动画帧任务。依赖替换、功能停用或组件卸载时，清理对应资源并取消未完成的工作。
- **回归验证**　按风险检查同值更新的 DOM 变更、局部操作的渲染范围或卸载后是否仍响应。可参考 [Table 性能回归测试](rc-table/src/__tests__/performance.test.tsx)。例如滚动后既要验证目标行可见，也要验证保留行未被重建。布局和帧表现用真实浏览器验证。

## 布局、尺寸与滚动

涉及尺寸测量、滚动或定位时，按[布局几何技能](../.agents/skills/layout-geometry/SKILL.md)核对实际可用空间。

- 明确父级约束、内外边距、边框和滚动容器。测量与使用保持同一盒模型和坐标系，不依赖宿主重置样式，不写死或重复扣除滚动条宽度。
- 浮层按实际可见边界定位。虚拟滚动的可见范围、翻页和首尾定位使用一致的有效视口。保留必要的滚动，不用裁切掩盖溢出。
- 用构建后的 CSS 在浏览器验证受影响的边界。按风险选择窄容器、非零边距、滚动条出现或消失等对照，断言可见内容、位置或可达性。

## 样式与设计体系

- 唯一设计 ID 为 `crab`，名称与出处从公共 registry 读取。
- 先确定组件和变体，再对照 Crab UI 设计规范、无障碍要求与实际实现。
- 不能以主色/圆角覆盖宣称完成一套体系；颜色、排版、形状、尺寸、层级、图标、状态、动效和交互都按矩阵验收。没有直接对应组件时记录扩展依据。
- L1 全局 → L2 语义/设计映射 → L3 组件。`token.toml` 优先 `$ref()` 上一层，颜色使用 OKLCh；共享设计、明暗和密度角色维护于 L2，组件局部变量维护于 L3。
- 允许有明确依据的组件级主题精修：共性问题修共享层，单组件特例留在包内；必要时用 `<component>.designs.ts` 导出静态样式块，由最近的 `useConfig().designSystem` 选择并以 `cx()` 组合。不得用祖先主题选择器跨越嵌套 Provider，也不得使用旧设计 ID。
- 明暗、品牌或尺寸切换后保留输入、选择、草稿和有效焦点。
- Crab CSS 插值静态求值，条件样式拆静态块并用 `cx()`；不以内联 `style` 绕过令牌。修改 TOML 运行 `generate:token`，不得手改 `src/token.ts`。
- CSS 模板内注释使用 `/* */`，不得使用 JavaScript 的 `//`；当前编译器保留行注释文本，会使相邻选择器或声明失效。状态样式需核对真实构建 CSS。
- 组合组件定制 Button 时通过公开 `TokenVars` 映射局部前景、状态层和焦点角色；原生 button 不匹配旧的 `[role="button"]` 选择器。视觉边界与粗指针命中区域分别验证。
- 焦点轮廓须在真实滚动、折叠、选中和 sticky 层下保持可见；按需使用随公开宽度变化的内置轮廓，不以取消必要的 overflow 或改变虚拟测量来隐藏问题。
- 空数据的 loading/error 状态优先于默认 Empty；刷新已有数据时保留数据。
- `data-crab-design` 承载设计体系，`data-theme` 承载解析后 light/dark；Portal 和嵌套 Provider 保持边界一致。

## 交付检查

- 包内 `yarn check` 执行 lint、typecheck、test 和 `package.json#crab.requiredChecks` 登记的 `test:*` 脚本。默认 DOM 测试通过不能替代登记的 browser 回归。
- 令牌、构建、导出变更另执行对应生成与构建。适用的键盘、焦点、触控、强制颜色和减少动画另有浏览器证据。
- 生命周期与设计覆盖依据真实证据更新；例外注明理由、范围、验证和退出条件，不以跳过、全局抑制或历史截图代替完成。
