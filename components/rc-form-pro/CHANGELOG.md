# @crab-dev/rc-form-pro

## 4.0.0-experimental.2

### Minor Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`f24b35d`](https://github.com/hotlif/crab-dev/commit/f24b35dd5e52345fb4ac19e2b7aa8a8136532655) Thanks [@hotlif](https://github.com/hotlif)! - 增加 FormPro、表单控制器 useFormPro 和独立数据源 useFormDataSource，支持共享编辑器、虚拟滚动、跨行跨列布局、联动和离屏校验。

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - 表格按选区建立行索引，复用未修改的计算行。表单按字段通知已挂载的编辑器。树按需渲染自定义标题，滚动时复用窗口内重叠的节点。公共 API 不变。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - TablePro 在单元格编辑模式下对只读列使用轻量渲染，让远程首块请求与视口测量并行并简化行选择列。FormPro 按依赖字段更新显示和禁用条件，减少输入时的重复布局计算。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09) Thanks [@hotlif](https://github.com/hotlif)! - 虚拟滚动按尺寸分布自动选择固定、连续或分块索引，密集跳转时根据缓存命中、计算和通信耗时自动判断是否使用 Worker 预计算。优化表格、表单与树的虚拟布局和重复数据处理，保留原有调用方式。
- Updated dependencies [[`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`608d714`](https://github.com/hotlif/crab-dev/commit/608d7148bf8ea71a7ba93cd0eec950bcf100f49e), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-virtual@4.0.0-experimental.2
  - @crab-dev/rc-data-type@4.0.0-experimental.2
  - @crab-dev/rc-config-provider@4.0.0-experimental.2
