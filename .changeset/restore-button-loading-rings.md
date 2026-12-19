---
"@crab-dev/rc-button": patch
"@crab-dev/rc-spin": patch
"@crab-dev/rc-hooks": patch
---

修复按钮在独立加载时因缺少 Spin 样式而显示黑色实心圆的问题，恢复异步对话框和重新加载按钮的指示环。Spin 通过独立入口使用已有的 useTimeout，避免额外引入整套 Hooks。
