---
"@crab-dev/rc-realm": major
---

Realm 默认入口改为根据 src 加载 Wake Federation v2 组件，支持实例级挂载、配置更新、事件、取消和 URL 类型映射。新增远端作者入口 @crab-dev/rc-realm/remote。宿主可安装由 Wake 生成的共享依赖，依赖协商失败时 onError 返回 share 错误并保留原始诊断。原 Webpack 容器使用方请改用具名导出 LegacyRealm。
