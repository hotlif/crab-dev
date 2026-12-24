# @crab-dev/rc-tree-pro

## 4.0.0-experimental.2

### Minor Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`0433946`](https://github.com/hotlif/crab-dev/commit/0433946022d428df1dfce98881f51036d227a506) Thanks [@hotlif](https://github.com/hotlif)! - 新增 TreePro、useTreePro 和 useTreeDataSource，支持按需加载、服务端搜索和拖拽排序。Tree 改用子节点索引迭代展开深层目录。

### Patch Changes

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e) Thanks [@hotlif](https://github.com/hotlif)! - 表格按选区建立行索引，复用未修改的计算行。表单按字段通知已挂载的编辑器。树按需渲染自定义标题，滚动时复用窗口内重叠的节点。公共 API 不变。

- [#159](https://github.com/hotlif/crab-dev/pull/159) [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09) Thanks [@hotlif](https://github.com/hotlif)! - 虚拟滚动按尺寸分布自动选择固定、连续或分块索引，密集跳转时根据缓存命中、计算和通信耗时自动判断是否使用 Worker 预计算。优化表格、表单与树的虚拟布局和重复数据处理，保留原有调用方式。
- Updated dependencies [[`0433946`](https://github.com/hotlif/crab-dev/commit/0433946022d428df1dfce98881f51036d227a506), [`5e7a19f`](https://github.com/hotlif/crab-dev/commit/5e7a19f8698f4f3f024af517f398e70baa653374), [`c6f73e7`](https://github.com/hotlif/crab-dev/commit/c6f73e75e9973408691b7e33a6a326852117c65e), [`60fe7b7`](https://github.com/hotlif/crab-dev/commit/60fe7b73cf4ea487d0525d0248ecb1cba3a43158), [`608d714`](https://github.com/hotlif/crab-dev/commit/608d7148bf8ea71a7ba93cd0eec950bcf100f49e), [`7d9db47`](https://github.com/hotlif/crab-dev/commit/7d9db47dc8256ade224f5c6e7436717ea4022d09)]:
  - @crab-dev/rc-tree@4.0.0-experimental.2
  - @crab-dev/rc-line-edit@4.0.0-experimental.2
  - @crab-dev/rc-data-type@4.0.0-experimental.2
