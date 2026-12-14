---
"@crab-dev/rc-table-pro": patch
"@crab-dev/rc-bar-chart": patch
"@crab-dev/rc-select": patch
"@crab-dev/rc-date-picker": patch
"@crab-dev/rc-dialog": patch
"@crab-dev/rc-hooks": patch
"@crab-dev/rc-split-pane": patch
"@crab-dev/rc-pagination": patch
"@crab-dev/rc-alert": patch
"@crab-dev/rc-tag": patch
"@crab-dev/rc-theme": patch
"@crab-dev/rc-token-semantic": patch
---

窄容器中的分页箭头保持在同一行，页码可独立滚动。SplitPane 的拖动和键盘操作匹配从右到左的布局。useDragResize 在尺寸边界变化后从可见位置继续拖动，超出范围的受控值也会按上下限显示。

降低状态标签和提示框边框的颜色强度。提示操作在空间不足时移到说明下方，避免长消息挤压操作区。

直接点击日期、时间或选择框上可见的展开图标时保留已有值，避免在点击期间切换为清除操作。对话框的关闭图标使用独立的本地化名称，与底部取消操作区分。

修正自适应柱状图在首次测量、容器缩放及数据变化后可能仍然绘制旧位置的问题，使图形与点击区域对齐。

TablePro 的批量选择和导出按钮在窄容器内自动换行，保留完整的操作范围说明。
