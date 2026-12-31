# Cloudflare 单实例自部署

适用于单实例 Workers/D1 版本。命令行示例使用 Node.js 24 LTS 的最新补丁版本和 pnpm 10.9.0。首次部署和更新都会操作远端资源，请先核对账户。

## 安全与数据边界

一个实例只服务一个可信使用范围。Cloudflare Access 是部署边缘准入，不是阅纹账号：应用不保存邮箱、昵称、头像、用户 ID、密码或 Access 会话。所有准入者能读取、创建、保存、删除同一份实例数据；不要配置 Everyone/Bypass 策略或将实例作为多租户服务。

生产 `server/worker.ts` 不存在本地绕过。私有 `/api/*`（除 `/api/health`、`/api/demo`）验证 Access JWT 的 RS256 签名、固定团队 issuer、应用 audience、期限与必要声明；不信任客户端提供的邮箱头或 Host。验证失败时不读取 D1，不使用上游 Secret。写请求要求同源 Origin。私有响应 `Cache-Control: no-store`，Worker 不记录正文或凭据。

公开前端和模拟示例可公开；建议 Access 覆盖实例正式地址的所有路径，使边缘身份过期后重新打开页面即可恢复准入。浏览器已经下载的报告不能被远程撤回。Access 配置错误时应用会失败关闭。Workers 默认地址或预览地址也会经过 JWT 校验，不能用来绕过私有 API。

## 按钮部署新实例

[浏览器部署教程](../site/src/content/docs/docs/deploy.md)列出套餐开通、仓库复制、D1 绑定、访问保护和登录验证步骤。开通 Zero Trust 免费版仍需付款信息。可让 Access 保护正式 `workers.dev` 地址，也可绑定自己的子域名。首次建议只允许自己的完整邮箱。

- [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/sunpm/yuewen) 从源仓库创建自己的部署仓库。保留绑定名 `DB`、根目录构建命令 `pnpm build` 和部署命令 `pnpm run deploy`。脚本通过绑定名迁移，核对生成的 `database_id` 与实际 D1 相符。[按钮配置文档](https://developers.cloudflare.com/workers/platform/deploy-buttons/)
- 在自己的 `wrangler.jsonc` 填写 `ACCESS_TEAM_DOMAIN` 和 `ACCESS_AUD`。前者是带 `https://`、不带尾斜杠的团队域名，后者是保护正式地址的 Access 应用 AUD。保留默认签名算法 RS256。仅使用默认地址时不可关闭 `workers_dev`。不需要版本预览时设置 `preview_urls: false`。
- 确认未登录请求被拦截，登录后 `/api/connections` 返回状态、`/archives` 可读取 D1，再按[连接指南](../site/src/content/docs/docs/connection.md)将 `WEREAD_API_KEY` 存为 Worker Secret。仅在本人授权范围内使用，并遵守[微信读书 API 协议](https://weread.qq.com/policy?type=api_agreement)。

## Wrangler 命令行首次部署

命令行部署与按钮部署二选一。先在仓库根目录确认 Worker 和 D1 名称可用于新实例。登录后核对账户，再运行初始化命令。

```sh
pnpm install --frozen-lockfile
pnpm exec wrangler login
pnpm exec wrangler whoami
pnpm run deploy:init
```

`deploy:init` 先构建，运行 `wrangler deploy` 自动创建/绑定缺失 D1，再立即对 `DB` 应用迁移。首次初始化完成前私有 API 因 Access 未配置而拒绝；不要预先开放准入。保留 Wrangler 写回的数据库 ID，后续更新不得删除它。随后按[浏览器部署教程的访问保护步骤](../site/src/content/docs/docs/deploy.md#3-只允许自己访问)配置 Access、运行 `pnpm run deploy` 使变量生效，验证通过后再设置 Secret。

首次初始化的网络失败可能已创建资源：先检查 Wrangler 配置与该实例 D1，不要反复创建新库。若代码已部署而迁移未完成，可运行 `pnpm run deploy:prepare` 补迁移；不要用清库重试。

## 本地开发与验证

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm db:local
pnpm dev:api
```

访问 `http://127.0.0.1:8787`。PC 路由回退到 PC SPA；`/m` 与 `/m/*` 文档路由回退到 H5 SPA；`/api` 始终交 Worker，未知 API 返回 JSON 404。

本地入口 `server/local.ts` 只在 `wrangler.local.jsonc` 中引用，显式标记回环请求。生产入口不生成这个内部标记，因此即使误设 `LOCAL_DEV=true` 也不会放行。只监听 `127.0.0.1`；不要给本地服务加公网隧道或反向代理。`.wrangler/` 保存本地 D1，不进入 Git。

如需热更新，构建并初始化后运行 `pnpm dev`，Vite PC 位于 `127.0.0.1:5173`，代理 H5 和 API。本地仅额外允许该明确的 Vite Origin；没有通配 CORS。

示例完全不调用上游。测试真实采集时自行创建 `.dev.vars`，仅填 `WEREAD_API_KEY`；不得复用旧系统数据进行自动导入。本次所有验证都使用空库或合成响应。

```sh
pnpm test       # 数据、上游边界、JWT 签名与导出
pnpm test:d1    # 临时 D1；remoteBindings=false，合成网关响应，结束即销毁
pnpm test:http  # 构建后运行；真实本地 Worker HTTP 与 PC/H5 路由检查
pnpm typecheck
pnpm lint
pnpm build
pnpm check:worker # wrangler deploy --dry-run；不发布
```

## 更新、备份与恢复

更新前自行导出重要报告并备份 D1（Cloudflare 控制台导出或 D1 export）；备份包含私人阅读数据，必须私有保存。旧 PostgreSQL/S3 自动备份和撤销日志已移除，不能再运行旧手册命令。D1 Time Travel 的账户可用窗口应在控制台确认，本次未验证远端恢复。

1. 拉取你自己的部署仓库更新，保留 Worker 名、D1 ID 和 Access 参数；备份 `.dev.vars`/Secret 的管理记录，绝不提交值。
2. `pnpm install --frozen-lockfile`，运行测试、类型和构建。
3. `pnpm run deploy`：先构建，再按绑定名应用待执行 D1 迁移，成功后才部署代码。迁移针对绑定的现有数据库，失败会停止后续部署。已有迁移不重写，未来结构变更用新编号。
4. 核验健康、匿名私有 API 403、准入后的报告恢复和存档。代码回滚不能自动撤销 D1 结构；跨不兼容迁移时从私有备份恢复至新的隔离数据库再验证。

Key 更换通过 Secret 管理，撤销在微信读书上游完成。当前采集记录保存不可逆的授权指纹以防换 Key 后混合续采；Key 本身不进入 D1。旧快照仍属于当前实例，若你将实例转交他人，应自行先导出并清除数据，或创建全新实例。

### 清理自动保存的阅读统计

上海自然日的阅读秒数、已结束月份的统计和往年偏好长期存放在 D1，并随 D1 一起备份。更换 Key 后，PC 只显示新来源的统计。「清除当前报告」清除两小时任务，「删除历史报告」删除所选快照。

要移除实例中所有来源的自动统计，先结束正在进行的采集，再在目标 D1 的 SQL 控制台执行以下两条语句。下次采集会重新积累统计。

```sql
DELETE FROM reading_day;
DELETE FROM reading_period;
```

## 功能取舍

保留 PC/H5 核心报告、书架、笔记、主题、HTML/JSON 下载；PC 保存历史、正文选择、删除、分段续采。当前报告最长两小时，API 到期即拒读；小时 Cron 删除过期当前报告，物理清理最多另延后一小时（平台延迟除外）。历史快照最多 20 份、每份 2 MiB，保留至主动删除。D1 JSON 按 Unicode 安全分块；写入通过版本与内部 token 双重比较和原子 batch，防止清除/替换后的迟到写回。

移除应用邮箱/密码、用户资料、游客转账号、后台用户/会话管理、服务端反馈及截图 R2、旧备份恢复自动化和私有应用的 Netlify 入口（公开官网仍使用 Netlify）。GitHub Issue 反馈和本地截图仍保留。书籍详情使用已采集报告字段，不再临时发起额外上游详情请求；H5 历史管理跳转 PC 页面，未新增 H5 原生存档页面。新实例不导入或删除旧库数据。
