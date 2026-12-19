---
"@crab-dev/rc-dialog": patch
"@crab-dev/rc-drawer": patch
---

修复 Dialog 和 Drawer 在受控关闭后重新打开时，上一轮异步操作可能误关新内容的问题。Dialog 会忽略上一次关闭延迟送达的原生事件，Drawer 会阻止等待期间从多个入口重复请求关闭。
