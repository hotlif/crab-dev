---
"@crab-dev/rc-hooks": patch
"@crab-dev/rc-split-pane": patch
---

修复第二个触点干扰分栏拖拽的问题。useDragResize 在同一文档中只跟踪发起拖拽的指针，失去捕获或窗口失焦时解除光标和文本选择锁。
