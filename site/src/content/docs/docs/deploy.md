---
title: 部署到 Cloudflare
description: 用 GitHub 和 Cloudflare 搭建个人阅纹，保护默认网址或自定义域名，确认只有自己能进入，再连接微信读书。
---

用电脑浏览器就能完成部署。准备好 [GitHub](https://github.com/) 和 [Cloudflare](https://dash.cloudflare.com/) 账号，以及能收信的邮箱。可以用 Cloudflare 提供的 `workers.dev` 地址，无需买域名或租服务器。

**一个人用一套实例。** 获准进入的人都能查看和删除同一份数据。请在自己的账户下创建应用（Worker）和数据库（D1）。已有实例请直接[备份并更新](/docs/maintenance/#更新已有实例)。

## 1. 先开通访问保护

在 [Cloudflare 控制台](https://dash.cloudflare.com/) 选定账户，进入 **Zero Trust → 访问控制（Access controls）→ 应用程序（Applications）**。能看到应用列表或创建按钮，就可以跳到第 2 步。

如果提示「完成您的帐户设置」：

1. 按提示取一个团队名，例如 `my-library`。记下 **Zero Trust → 设置（Settings）** 里的团队域名，稍后会用到。
2. 点「选择计划」，选 **Zero Trust 免费版**。核对结账页的套餐、今日应付金额和超额用量条款，由你本人决定是否激活。
3. 回到「应用程序」，确认能进入应用列表。后面的步骤都用同一个 Cloudflare 账户。

:::note[免费版也需要付款信息]
[Cloudflare 的开通流程](https://developers.cloudflare.com/cloudflare-one/setup/)要求提供付款信息。免费版基础费用为 0，结账页可能要求授权超额扣费。Worker 和 D1 各有[计算额度](https://developers.cloudflare.com/workers/platform/limits/)和[数据库额度](https://developers.cloudflare.com/d1/platform/pricing/)。只想在电脑上使用、不想填写付款信息，可以[改在本机运行](/docs/#只在本机运行完整示例)。
:::

## 2. 用按钮创建阅纹

打开 [Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/sunpm/yuewen)。按提示连接 GitHub，选择你自己的账户。Cloudflare 会[复制项目并部署](https://developers.cloudflare.com/workers/platform/deploy-buttons/)，以后修改的是你名下的副本。

| 页面上的项目               | 怎么选                                                |
| -------------------------- | ----------------------------------------------------- |
| 仓库（Repository）         | 新建自己的仓库，建议设为私有。记下仓库地址。          |
| 应用（Worker）             | 取一个未使用的名称，例如 `my-reading`。               |
| 数据库（D1）               | 新建数据库，例如 `my-reading-data`。绑定名保留 `DB`。 |
| 根目录（Root directory）   | 保留仓库根目录，别选 `site` 或 `web`。                |
| 构建命令（Build command）  | `pnpm build`                                          |
| 部署命令（Deploy command） | `pnpm run deploy`，保留 `run`，脚本会初始化数据库表。 |

首次部署时，`ACCESS_TEAM_DOMAIN` 和 `ACCESS_AUD` 可以留空。**此时不要填写微信读书 Key。** 点部署，等构建日志显示成功。若提示设置 `workers.dev` 子域名，按提示选一个可用名称。

在 **Workers 和 Pages → 你的 Worker** 中确认两件事：

- **绑定（Bindings）** 中的 `DB` 指向刚建的 D1。打开自己 GitHub 仓库根目录的 `wrangler.jsonc`，确认 `d1_databases` 记下了对应的 `database_id`。后续编辑保留这段配置。
- **设置 → 域和路由（Domains & Routes）** 中有正式地址，例如 `https://my-reading.your-name.workers.dev`。在地址后加 `/api/health` 应看到 `{"status":"ok"}`，加 `/demo` 应看到模拟报告。

如果按钮部署失败，先[按报错处理](/docs/troubleshooting/#部署按钮报错)，不要重复创建数据库。习惯用终端的读者可用文末的[命令行方式](#用命令行创建实例)替代这一步。

## 3. 只允许自己访问

下面两种地址选一种。**实例地址**是以后打开阅纹的网址。**团队域名**只负责验证身份。

### 使用默认地址

在 Worker 的 **设置 → 域和路由**，找到正式的 `workers.dev` 地址，打开该行菜单，选 **Enable Cloudflare Access**。再点 **Manage Cloudflare Access**，进入刚生成的应用。不要选带版本号的预览地址。[查看官方操作示意](https://developers.cloudflare.com/changelog/post/2025-10-03-one-click-access-for-workers/)

### 为自定义域名加访问保护

已有域名且已在同一 Cloudflare 账户启用时，可以用独立子域名，例如 `reading.example.com`。

1. 在 **Zero Trust → 访问控制 → 应用程序** 点「创建应用」，选 **Self-hosted and private**。添加公共主机名，子域填 `reading`，域名选 `example.com`，路径留空，让保护覆盖整个站点。
2. 按下方规则设置策略并保存应用。回到 Worker 的 **设置 → 域和路由 → 添加 → 自定义域**，填入完整的 `reading.example.com`，等待域名和证书生效。选一个空闲的主机名，不要覆盖已有网站。[自托管应用](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) · [绑定域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

### 核对邮箱和登录方式

打开所选地址对应的 Access 应用，检查它关联的**所有策略**。如果已有只允许自己的策略，直接复用。

| 策略字段        | 个人使用时的设置                                           |
| --------------- | ---------------------------------------------------------- |
| 操作（Action）  | `Allow`                                                    |
| 包含（Include） | 选择 `Emails`，填自己的完整邮箱，例如 `reader@example.com` |
| 登录方式        | 选自己能用的身份提供商，登录邮箱须与上面一致               |

不要用整个邮箱后缀、`Everyone` 或 `Bypass`。如果发现已有策略允许其他人进入，先收窄该应用的范围。不要直接改动其他应用共用的策略。[策略说明](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/)

新团队可以用 Cloudflare 账号登录。想收邮件验证码，可在 **Zero Trust → 集成（Integrations）→ 身份提供商（Identity providers）** 添加 [One-time PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)，再为该应用启用它。

## 4. 把访问配置填回仓库

先在 Cloudflare 复制两个值：

| 配置名               | 去哪里找                                                                                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ACCESS_TEAM_DOMAIN` | **Zero Trust → 设置** 里的团队域名。补上 `https://`，末尾不加斜杠。                                                                                                                                                                                                                        |
| `ACCESS_AUD`         | **Zero Trust → 访问控制 → 应用程序**，编辑保护阅纹正式地址的应用，在 **Additional settings** 复制完整的 [Application Audience (AUD) Tag](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/#get-your-aud-tag)。 |

在 GitHub 打开**你自己的部署仓库**，点根目录的 `wrangler.jsonc`，再点铅笔编辑。找到已有的 `"vars"`，用下面片段替换这一小段。把两个示例值换成刚复制的值，保留文件里的应用名、数据库 ID 和其他配置。

```jsonc
"preview_urls": false,
"vars": {
  "ACCESS_TEAM_DOMAIN": "https://my-library.cloudflareaccess.com",
  "ACCESS_AUD": "替换为阅纹应用的完整 AUD"
},
```

`preview_urls` 关闭版本预览入口。**使用默认地址时保留 `workers.dev`**。只用自定义域名时，在确认自定义地址可登录后，再在 `"preview_urls"` 同级加上 `"workers_dev": false,`，提交并重新检查。

点 **Commit changes**，将改动提交到部署分支。回到 Worker 的 **部署（Deployments）**，等这次提交对应的部署成功。若没有新部署，检查 **设置 → 构建（Build）** 绑定的仓库和生产分支，别把变量只填在构建环境里。

## 5. 验证成功后再填 Key

用一个全新的无痕窗口打开**正式实例地址**。下面的路径都接在同一地址后面。

| 操作                                        | 正常结果                                                     |
| ------------------------------------------- | ------------------------------------------------------------ |
| 登录前访问 `/api/connections`               | 先进入 Access 身份验证，不能直接看到连接数据。               |
| 用允许的邮箱登录，再打开 `/api/connections` | 返回 JSON。还没添加 Key 时，`instance.status` 为 `missing`。 |
| 同一窗口打开 `/archives`                    | 能进入历史报告。新库会显示「还没有历史报告」。               |

如果未登录就能读取连接数据，先停下检查第 3 步。登录后仍报 403，或历史报告报数据库错误，见[常见问题](/docs/troubleshooting/)。

通过三项检查后，继续[添加微信读书 Key 并生成第一份报告](/docs/connection/)。收藏你的实例地址，以后从这里进入。

## 用命令行创建实例

仅在第 2 步没有使用部署按钮时采用。准备 Git、Node.js 24 LTS 最新补丁版本和 pnpm 10.9.0。先在终端运行：

```sh
git clone https://github.com/sunpm/yuewen.git
cd yuewen
pnpm install --frozen-lockfile
pnpm exec wrangler login
pnpm exec wrangler whoami
```

确认账户正确，在 `wrangler.jsonc` 中为新 Worker 和 D1 取未使用的名字，保留绑定名 `DB`，然后运行：

```sh
pnpm run deploy:init
```

首次部署后保留 Wrangler 写回的数据库 ID。回到[第 3 步](#3-只允许自己访问)。第 4 步改本地 `wrangler.jsonc`，保存后运行 `pnpm run deploy`，再做第 5 步验证。已有实例按[更新指南](/docs/maintenance/#更新已有实例)操作。
