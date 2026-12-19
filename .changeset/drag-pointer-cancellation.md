---
"@crab-dev/rc-app-main-layout": patch
"@crab-dev/rc-canvas": patch
"@crab-dev/rc-pdf-editor": patch
---

修复标签页排序和画布小地图拖动时其他指针干扰当前操作、失去捕获后拖动仍持续的问题。按下的标签页被移除或换位时，下一次拖动仍可正常开始。PDF 编辑器的绘图、选区和页面排序也只响应当前指针的取消事件。
