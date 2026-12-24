---
"@crab-dev/rc-table-pro": major
---

TablePro 统一使用 columns 接受静态数组或异步函数，移除 fetchColumns、request、fetchData 和 remoteRows 属性。dataSource 必须由 useTableDataSource 创建，分块配置改传给 Hook 的 blocks。新增 useTableDataSource，支持本地数组、可取消查询和业务接口对象。按主键合并增量数据，自动批量通知，并在组件卸载时释放订阅。
