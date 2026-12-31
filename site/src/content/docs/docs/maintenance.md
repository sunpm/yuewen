---
title: 更新、备份与恢复
description: 在保留原 Worker 和 D1 的前提下更新实例，检查访问保护、采集和历史报告。
---

## 部署后逐项检查

| 检查                                            | 预期结果                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 打开实例的 `/demo`、`/m/demo`                   | 显示模拟数据；不依赖微信读书 Key。若整个域名受 Access 保护，需先通过验证。                 |
| 打开 `/api/health`                              | 返回 `{"status":"ok"}`。它只说明 Worker 接通，不能证明 D1 迁移和微信读书授权都完成。       |
| 在未通过 Access 的浏览器打开 `/api/connections` | 受保护域名应由 Access 拦截；若请求直接到 Worker，私有 API 应拒绝访问，而不是返回连接状态。 |
| 通过 Access 后进入「连接设置」                  | 能查看授权状态。配置 Key 后，跑一次短范围采集才证明可读。                                  |
| 查看报告与历史                                  | 如有现有报告，核对读取和历史列表；如有合适的测试报告，再试一次下载或保存。                 |

## 更新已有实例

1. **更新前留一份副本。** 重要报告先下载；需要保留实例数据，再单独备份 D1。核对部署仓库的 Worker 名、数据库 ID、`DB` 绑定和 Access 参数，不要让上游的示例值覆盖它们。
2. 把新版本同步到自己的部署仓库，先检查是否有新的 D1 迁移。保留原来的 `wrangler.jsonc` 实例参数，尤其是 `database_id`、`vars` 和域名设置。用默认网址时确保 `workers_dev` 没有被关闭。

   **用按钮创建的实例**，在 Worker 的「设置 → 构建」确认连接的是自己的仓库，部署命令为 `pnpm run deploy`。将更新提交到生产分支，在「部署」里核对提交和迁移日志，成功后直接做第 3 步。

   **用终端部署的实例**，在仓库根目录运行：

   ```sh
   pnpm install --frozen-lockfile
   pnpm exec wrangler whoami
   pnpm test
   pnpm typecheck
   pnpm run deploy
   ```

   `pnpm run deploy` 先构建，再迁移远端 `DB`，成功后才部署 Worker；已有实例不要用首次部署的 `deploy:init`。

3. 重新跑一遍本页的部署后检查。迁移失败时先确认目标数据库及报错，保存原库，不要清库重来。已成功的旧迁移不重写；代码版本回滚也不会自动撤销 D1 结构改动。

## 备份与恢复边界

- HTML / JSON 适合带走单份报告；不是可以直接恢复整个 D1 的实例备份。历史报告也存同一个 D1，不能防止实例数据库丢失。
- 部署者可从 Cloudflare 导出 D1，或按 [D1 导入导出文档](https://developers.cloudflare.com/d1/best-practices/import-export-data/) 用 Wrangler 导出。先核对当前 Cloudflare 账户、远端库名和私有保存路径，再将下方的占位库名和文件路径替换为自己的值：

  ```sh
  pnpm exec wrangler d1 export YOUR_DATABASE_NAME --remote --output=/path/to/private/yuewen-backup.sql
  ```

- 备份可能含私人书单与笔记，绝不提交 Git、放进静态站或上传到公开位置。微信读书 Key 由 Worker Secret 独立管理，并不在报告备份中。定时清理过期报告不是定时备份；旧版 PostgreSQL/S3 备份流程不适用。
- 恢复前查看账户可用的 [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) 选项及时间窗。验证 SQL 备份时，优先导入独立的隔离库，使用单独受保护的测试实例核对历史数据与授权状态，确认后再考虑生产切换。不能根据「备份命令成功」就认定可恢复。

需要部署命令、开发入口与实现细节：[仓库自部署手册](https://github.com/sunpm/yuewen/blob/main/docs/self-host-cloudflare.md)。
