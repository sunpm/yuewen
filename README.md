# 阅纹 · 微信读书阅读报告

从阅读日历找到读得最多的月份，打开当月读过的书，再翻看留下的划线与想法。提供 27 个分析模块，支持桌面和手机浏览器，可下载离线 HTML 或 JSON。

[交互示例](https://read.sunpm.me/me/) · [2025 年鉴](https://read.sunpm.me/sample/) · [快速开始](https://read.sunpm.me/docs/) · [自部署指南](https://read.sunpm.me/docs/deploy/)

**只想看看？** 两个示例都无需登录或 API Key。阅读记录为模拟数据，划线和想法是原创演示文字。交互示例可以筛选、查看书籍详情和下载，年鉴适合直接翻阅。

![本分支的 2025 年模拟阅读概览，按月查看每日时长与书目](docs/screenshots/quickstart-2025.png)

## 使用自己的数据

阅纹没有独立账号。一个实例连接一个微信读书账号，**所有获准进入的人都能查看、保存和删除同一份数据**。不同读者请使用独立实例。

1. **第一次部署**请先看[浏览器部署教程](https://read.sunpm.me/docs/deploy/)。准备 GitHub、Cloudflare 账号和邮箱。可以使用默认地址，无需购买域名。Zero Trust 免费版也要求提供付款信息。只在电脑上使用可选[本机运行](#在本机试用)。
2. 在自己的实例配置 Cloudflare Access，验证未登录访问被拦截，再按[连接说明](https://read.sunpm.me/docs/connection/)将本人的授权存为 Worker Secret。
3. 打开自己的实例，桌面进入「连接设置」点「查看报告」，选「本月」并点「开始采集」，核对阅读记录。手机访问同一地址下的 `/m/`，进入报告页会尝试恢复或采集。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/sunpm/yuewen)

按钮会复制仓库并创建云资源。部署成功后，继续[设置访问保护](https://read.sunpm.me/docs/deploy/#3-只允许自己访问)。已有实例请先[备份并更新](https://read.sunpm.me/docs/maintenance/)，保留原 Worker 和 D1 绑定。

## 在本机试用

准备 Git、Node.js 24 LTS 的最新补丁版本和 pnpm 10.9.0。无需 Cloudflare 账号或真实 Key。

```sh
git clone https://github.com/sunpm/yuewen.git
cd yuewen
pnpm install --frozen-lockfile
pnpm build
pnpm db:local
pnpm dev:api
```

保持终端运行，在同一台电脑打开 [桌面示例](http://127.0.0.1:8787/demo) 或 [手机网页版示例](http://127.0.0.1:8787/m/demo)。本地开发入口仅供可信机器使用，切勿通过隧道或反向代理开放到公网。要读取本人的数据，可按[本机连接步骤](https://read.sunpm.me/docs/connection/#在本机连接)设置本地授权。

## 报告能保留多久？

- **当前报告**有两小时上限。到期后桌面仍可查看已保存的阅读统计。书架是采集时的快照，选择往年不会还原当年的书架。
- **历史报告**由桌面端主动保存，每个实例最多 20 份，每份最多 2 MiB。历史报告和当前数据使用同一个 D1。
- **本机下载**包含所选统计范围的整份报告。即使没有勾选全部笔记，文件也可能含书名和划线精选。分享前请检查内容。[保存与下载](https://read.sunpm.me/docs/export/)

## 开发与排错

`web/` 为 React 桌面端，`web-mobile/` 为 Vue 手机端，`client/` 和 `shared/` 共享报告逻辑。`server/` 与 `migrations/` 对应 Worker 和 D1。官网与文档由 `site/` 单独构建。旧版账号和数据库不会自动迁入。

[常见问题](https://read.sunpm.me/docs/troubleshooting/) · [开发与测试](docs/development.md) · [数据契约](docs/data-contract.md) · [设计系统](DESIGN.md) · [第三方说明](docs/third-party-notices.md) · [项目计划](task_plan.md) · [需求记录](findings.md) · [进度](progress.md)

## 公开参考

- [微信读书官方授权入口](https://weread.qq.com/r/weread-skills)
- [微信读书官方接口](https://github.com/Tencent/WeChatReading)
- [Calends Cloudflare 自部署体验](https://docs.calends.date/self-host/cloudflare/)
- [Cloudflare Deploy 按钮](https://developers.cloudflare.com/workers/platform/deploy-buttons/)
