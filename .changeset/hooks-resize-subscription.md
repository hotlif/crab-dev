---
"@crab-dev/rc-hooks": patch
"@crab-dev/rc-auto-sizer": patch
---

修复 useSize 更换观察目标后仍返回旧尺寸的问题。useResizeObserver 在切换目标或卸载后忽略旧订阅的延迟回调，AutoSizer 卸载后也不再通知 onResize。
