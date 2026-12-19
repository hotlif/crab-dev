# canary 合并门槛

1. 在版本 PR 上验证 Test 能启动。可选配置仅安装到本仓库的 GitHub App，授予 Contents 和 Pull requests 读写权限。设置 Actions 变量 `RELEASE_APP_ID` 和密钥 `RELEASE_APP_PRIVATE_KEY`。未设置 ID 时沿用 GitHub Token，仍可能需要维护者核对版本 PR 后手动批准运行。配置了 ID 但签发失败会停止发布。
2. 在 PR 上核实 `quality-gate` 由 GitHub Actions（15368）提供，所有分片、性能和生命周期均成功。合并工作流后，更新所有在途 PR 到最新 canary，再启用规则。先检查仓库和组织现有规则，保留已有要求。此文件不会自动修改 GitHub 设置。
3. 管理员首次启用时执行以下命令。若同名规则已存在，先审阅差异再按 ID 更新，避免重复创建或覆盖其他规则。

```sh
gh api repos/hotlif/crab-dev/rulesets -X POST --input .github/rulesets/canary.json
gh api repos/hotlif/crab-dev/rules/branches/canary
```

4. 使用测试 PR 验证失败、取消和落后于基线的提交均被拦截，更新后再验证通过。规则要求 PR、最新基线、禁止强推和删除，不添加额外人工审批人数。回退工作流前先恢复旧的必需检查，确认可运行后再停用该规则。

## 排查

失效任务可用 GitHub 的 Re-run failed jobs 重试。工作台构件保留两天，过期后重跑整个 Test。不要手动复用其他运行的构件。调整分片时同步更新 `scripts/ci-gate.mjs` 和测试。浏览器和依赖缓存只保存下载内容，命中后仍执行安装和完整检查。缓存异常时提升相应缓存键的版本号。
