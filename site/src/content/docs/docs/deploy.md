---
title: 部署到 Cloudflare
description: 通过 Cloudflare 按钮或 Wrangler 首次部署，配置 D1、访问保护和微信读书读取授权。
---

阅纹的应用由 Cloudflare Worker 提供，D1 保存当前报告与历史快照。**官网文档和私有实例是两个部署目标**：这个页面只部署应用，静态官网不会创建 Worker、D1 或微信读书连接。

**首次部署**可选下方任一路线。两条路线都要继续配置 Access。已有实例请直接[备份并更新](/docs/maintenance/#更新已有实例)，不要重新初始化。

## 部署前准备

- 能创建 Workers 和 D1 的 Cloudflare 账户，以及能交给 Cloudflare 管理、给实例绑定自定义子域名的域名。
- 使用按钮时，需要能在自己的 GitHub 账户下创建部署仓库。使用命令行时，准备 Git、Node.js 24 LTS 的最新补丁版本及 pnpm 10.9.0。
- 微信读书 Key 可等实例与 Access 保护验证完毕后再加。先不要把 Key 放进代码。
- 每个实例使用独立的 Worker 和 D1。不要复用旧 PostgreSQL/Netlify 版资源；本版本不自动迁入旧账号、凭据或数据。

## 路线 A：使用部署按钮

1. 打开 [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/sunpm/yuewen)，核对目标 Cloudflare 账户和 GitHub 账户，按提示创建部署仓库。
2. 为新实例选择 Worker 和 D1，保留绑定名 `DB`。核对构建命令 `pnpm build` 和部署命令 **`pnpm run deploy`**。不要省略 `run`。该脚本会再次构建，再对绑定的远端 D1 应用迁移，最后部署 Worker。
3. 初次可不填 `ACCESS_TEAM_DOMAIN`、`ACCESS_AUD` 与 `WEREAD_API_KEY`。部署完成后，在 Worker 地址后加 `/demo` 检查模拟报告，再访问 `/api/health`，确认返回 `{"status":"ok"}`。这时私有 API 会拒绝，不能采集真实数据。
4. 核对目标 Worker 的 D1 绑定和部署仓库中记录的数据库 ID。后续更新要使用同一个 ID，不能每次部署新建数据库。

按钮在目标账户创建云资源；费用与配额以自己的 Cloudflare 控制台为准。查看 [Cloudflare 部署按钮文档](https://developers.cloudflare.com/workers/platform/deploy-buttons/)。

## 路线 B：Wrangler 首次部署

首次从空目录开始。已有源码时跳过前两行，在仓库根目录继续。登录后先核对 Wrangler 显示的账户，确认 `wrangler.jsonc` 中的 Worker 名和 D1 名是给这个新实例使用的。

```sh
git clone https://github.com/sunpm/yuewen.git
cd yuewen
pnpm install --frozen-lockfile
pnpm exec wrangler login
pnpm exec wrangler whoami
pnpm run deploy:init
```

`deploy:init` 会先构建和部署，创建或绑定 D1，再对 `DB` 应用迁移。保留 Wrangler 写回的 D1 ID，再继续配 Access。若 Worker 实际已经部署、只有迁移报错，先核对目标数据库，再运行 `pnpm run deploy:prepare` 补迁移；不要靠删库或反复初始化来重试。

## 为自定义域名加访问保护

1. 在 Worker 的 **Settings → Domains & Routes** 为该 Worker 添加自定义域名，例如 `reading.example.com`。不要把公开官网的域名指到私有实例。
2. 在 Cloudflare Zero Trust 的 Access 应用中创建 **Self-hosted** 应用，覆盖此域名的所有路径。添加 **Allow** 策略，只把自己的邮箱或明确授权的人员加入；不要设 **Everyone** 或 **Bypass**。详见 [Cloudflare 自托管应用指南](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/)。
3. 从该 Access 应用复制 **Application Audience (AUD) Tag**，并取团队域名。将两项写入**你的部署仓库**根目录 `wrangler.jsonc` 现有的 `vars` 段，保留其他配置：

   | 变量                 | 应填什么                                                                                       |
   | -------------------- | ---------------------------------------------------------------------------------------------- |
   | `ACCESS_TEAM_DOMAIN` | 例如 `https://your-team.cloudflareaccess.com`，带 `https://`，无结尾斜杠。不是阅纹的实例域名。 |
   | `ACCESS_AUD`         | 刚创建的 Access 应用 AUD，不是应用名或团队域名。                                               |

4. 通过部署仓库重新部署，或在已绑定正确 D1 的仓库根目录运行 `pnpm run deploy`，使 Worker 使用新的变量。在部署配置中维护这两项，避免下一次从仓库部署时覆盖仅在控制台填过的值。
5. 开一个无痕窗口，用自定义域名访问实例：未登录时应该先被 Access 拦截；用允许的身份通过后，同一窗口打开 `/api/connections`，应能读到连接状态。未验证的请求不得得到私有数据；直接访问未受边缘 Access 保护的 Worker 地址时，Worker 自己也会拒绝私有 API。
6. 自定义域名验证通过后，若不需要默认地址和预览地址，可在部署仓库的 Wrangler 配置顶层同时设置 [`workers_dev` 和 `preview_urls`](https://developers.cloudflare.com/workers/configuration/previews/) 为 `false`，重新部署并复核入口。确认只有预期的人员能进入，再[添加微信读书 Secret](/docs/connection/)，并生成第一份短范围报告。

:::caution[Access 不是多账号隔离]
阅纹没有自己的注册系统。所有通过此实例 Access 准入的人共享同一份阅读数据，均可采集、保存和删除。给另一位读者部署时，应使用自己的 Worker、D1 和授权。
:::

首次上线验收请继续看[运行检查与升级](/docs/maintenance/)；卡在域名、403 或数据库时看[常见问题](/docs/troubleshooting/)。
