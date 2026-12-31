# 阅纹 · 微信读书阅读报告

从阅读日历找到读得最多的月份，打开当月读过的书，再翻看留下的划线与想法。提供 27 个分析模块，支持桌面和手机浏览器，可下载离线 HTML 或 JSON。

[交互示例](https://read.sunpm.me/me/) · [2025 年鉴](https://read.sunpm.me/sample/) · [快速开始](https://read.sunpm.me/docs/) · [自部署指南](https://read.sunpm.me/docs/deploy/)

**只想看看？** 两个示例都无需登录或 API Key。阅读记录为模拟数据，划线和想法是原创演示文字。交互示例可以筛选、查看书籍详情和下载，年鉴适合直接翻阅。

![本分支的 2025 年模拟阅读概览，按月查看每日时长与书目](docs/screenshots/quickstart-2025.png)

## 使用自己的数据

阅纹没有独立账号。一个实例连接一个微信读书账号，**所有获准进入的人都能查看、保存和删除同一份数据**。不同读者请使用独立实例。

1. 有实例时，打开部署者提供的地址，桌面进入「连接设置」，手机打开同一地址下的 `/m/`。没有实例时，先按[仓库部署手册](docs/self-host-cloudflare.md)创建 Cloudflare Worker 和 D1。
2. 部署者先配置 Cloudflare Access，验证未授权访问被拦截，再将 `WEREAD_API_KEY` 存为 Worker Secret。[连接说明](https://read.sunpm.me/docs/connection/)
3. 「已配置」只表示检测到了 Key。首次建议在桌面选「本月」并点「开始采集」，核对阅读记录。手机进入报告页会尝试恢复或采集。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/sunpm/yuewen)

按钮从 GitHub 默认分支创建云资源，不包含本地修改。已有实例请先[备份并更新](https://read.sunpm.me/docs/maintenance/)，保留原 Worker 和 D1 绑定。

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

保持终端运行，在同一台电脑打开 [桌面示例](http://127.0.0.1:8787/demo) 或 [手机网页版示例](http://127.0.0.1:8787/m/demo)。本地开发入口仅供可信机器使用，切勿通过隧道或反向代理开放到公网。真实采集和本地配置见[部署手册](docs/self-host-cloudflare.md)。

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
