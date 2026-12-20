# 五条发布分支的合并门槛

1. 在版本 PR 上验证 Test 能启动。可选配置仅安装到本仓库的 GitHub App，授予 Contents 和 Pull requests 读写权限。设置 Actions 变量 `RELEASE_APP_ID` 和密钥 `RELEASE_APP_PRIVATE_KEY`。未设置 ID 时沿用 GitHub Token，仍可能需要维护者核对版本 PR 后手动批准运行。配置了 ID 但签发失败会停止发布。
2. 在 PR 上核实 `quality-gate` 由 GitHub Actions（15368）提供，所有分片、性能和生命周期均成功。合并工作流后，逐级核对在途 PR 的目标分支，再启用规则。先检查仓库和组织现有规则，保留已有要求。此文件不会自动修改 GitHub 设置。
3. 管理员首次启用时执行以下命令。若同名规则已存在，先审阅差异再按 ID 更新，避免重复创建或覆盖其他规则。

```sh
gh api repos/hotlif/crab-dev/rulesets -X POST --input .github/rulesets/experimental.json
gh api repos/hotlif/crab-dev/rulesets -X POST --input .github/rulesets/release-branches.json
gh api repos/hotlif/crab-dev/rules/branches/experimental
```

4. 使用测试 PR 验证失败、取消和跳级均被拦截。五条分支都要求通过 quality-gate，禁止强推和删除。experimental 要求更新到最新基线。下游四条分支每次晋级会产生独有的合并提交，不要求将它反向合入上游。CI 校验 PR 基线和来源，发布前还会验证合并父提交、代码树和最新分支头。回退工作流前先恢复旧的必需检查，确认可运行后再停用该规则。

## 排查

失效任务可用 GitHub 的 Re-run failed jobs 重试。工作台构件保留两天，过期后重跑整个 Test。不要手动复用其他运行的构件。调整分片时同步更新 `scripts/ci-gate.mjs` 和测试。浏览器和依赖缓存只保存下载内容，命中后仍执行安装和完整检查。缓存异常时提升相应缓存键的版本号。
