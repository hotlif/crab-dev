---
"@crab-dev/rc-token-semantic": minor
"@crab-dev/rc-theme": minor
"@crab-dev/rc-button": minor
"@crab-dev/rc-line-edit": patch
"@crab-dev/rc-date-picker": patch
---

按钮的继承尺寸改为 32、40、48px，与单行字段对齐。升级时请检查固定高度的工具栏和图标按钮。显式五档尺寸保留原规格。按钮加载时维持标签与图标占位，输入框显示校验说明时保留光标与草稿。

日期和时间选择器打开后，动态增加或移除标签、说明和校验提示时会重新定位弹层，保留输入焦点。

基础表面采用低比例品牌色，正文和反馈色保持独立。细分复选框、标签、选项和菜单圆角，并缩短常用控件的颜色反馈和短距离位移动效。
