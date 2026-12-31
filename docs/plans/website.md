# 官网与说明文档

## 首次使用入口

2026-12-31 · 个人自部署教程修订与发布 `complete`。目标是让读者从空账户走到第一份已保存报告。依赖 Cloudflare 和 GitHub，另提供只用本机的方案。以[快速开始](../../site/src/content/docs/docs/index.md)选择入口，[部署指南](../../site/src/content/docs/docs/deploy.md)依次说明套餐、创建应用、保护正式地址、配置参数和登录验证，再进入[连接](../../site/src/content/docs/docs/connection.md)与[排错](../../site/src/content/docs/docs/troubleshooting.md)。已对照脚本和官方文档核对配置，在本地预览检查关键路径。正式域名已核对部署、连接、排错与更新入口。待使用独立环境核对按钮建库、Access 登录和首次采集。[本地记录](../../progress.md#个人自部署教程) · [线上验收](../../progress.md#guide-release)

本地修订 `complete`。交互示例 /me/ 与静态年鉴 /sample/ 分开介绍。快速开始按试用、翻阅、已有实例、新部署分流，侧栏先部署再连接。更新时须构建 Astro 和 /me/ 两部分，详见[开发说明](../development.md)与[验收记录](../quality-log.md#guide-review)。

<a id="public-study"></a>

## 公开入口版式

2026-12-31 · W21 公开发布 `complete`。[首页](../../site/src/pages/index.astro)首屏使用[公开 PC 概览实图](../../site/public/reading-overview.webp)，预览和主按钮进入 `/me/`，顶栏「报告示例」保留静态年鉴 `/sample/`。按同一 2025 年报告取时长前五，书名和封面进入同书笔记。使用书猫标志和朱砂米纸配色。更新时从同一公开交互示例截取 1420 × 960 的浅色和[深色概览](../../site/public/reading-overview-dark.webp)，跟随官网主题切换。[品牌验收](../quality-log.md#book-cat) · [同源跳转与生产验收](../quality-log.md#book-cat-release)

2026-12-30 · 本地实现 `complete`。首页、模拟年鉴和文档沿用同一主题。保留原导航、示例路径和部署边界。页面样式位于 `site/src/styles/`，通过本地 Astro 与 `/me/` 生产构建检查。未发布。[验收记录](../quality-log.md#ink-journal)

<a id="production-handoff"></a>

## 公开站与私有实例发布方案

2026-12-31 · 公开站发布与验收 `complete`，私有实例 `pending`。[历史报告指南与私有部署核查](../quality-log.md#archive-library-release) · [深度报告与笔记发布](../quality-log.md#deep-notebook-release) · [书猫与书房发布](../quality-log.md#book-cat-release) · [首次发布](../quality-log.md#production-release-58)

| 地址                | 用途                                 | 发布目标                                                                      |
| ------------------- | ------------------------------------ | ----------------------------------------------------------------------------- |
| `read.sunpm.me/`    | 官网、`/docs/` 指南、`/sample/` 年鉴 | 现有 Netlify 项目，使用仓库根 `netlify.toml`                                  |
| `read.sunpm.me/me/` | 2025 年可交互 PC 示例                | 同一 Netlify 产物的 `me/`，旧 `/demo` 链接保留查询并跳转                      |
| `my-read.sunpm.me`  | 个人 PC/H5、采集与存档               | 独立 Cloudflare Worker 和专用 D1；Access 仅允许当前 Cloudflare 账户的完整邮箱 |

1. [PR #58](https://github.com/sunpm/yuewen/pull/58) 的预览提交为 `7f2f9cb`。首页进入 2025 PC 示例、书架打开同书划线及刷新保留选书均已验收。
2. Netlify 已发布合并提交 `a2bb6d8`。正式域名已复验首页进入 2025 示例、书架打开《长安的荔枝》划线、刷新保留筛选、年鉴与指南。搜索索引、旧链接和 404 的 HTTP 响应也已核对。
3. 已复用专用 D1 `my-read`，迁移 0001–0003 已全部入账。后续通过 `pnpm exec wrangler d1 info my-read` 取得实际绑定 ID。
4. 已登录控制台，当前团队的 Access 应用页要求激活套餐。免费版结账页需要接受条款和超额扣费授权，尚未提交。待本人完成激活，再为整个 `my-read.sunpm.me` 创建自托管应用。Allow 只匹配本人完整邮箱。将团队 issuer 与该应用 AUD 填入生产 Worker 配置，关闭 workers.dev 和预览地址。个人配置留在部署环境。
5. 私有部署使用根路径 PC/H5 产物 `dist/`、`server/worker.ts` 与专用 D1。优先在 Cloudflare 远程构建；若获准为发布本地构建，再运行仓库的 `pnpm build`。用生产配置部署 Worker，将自定义域绑定到该 Worker。微信读书授权通过 Worker Secret 设置。
6. 匿名访问私有域名应进入 Access 验证。本人通过后检查 `/api/health`、PC 与 H5，再用本月范围确认读取、重开历史和保存。生产真实采集只在有可用授权后验收。

日期：2026-11-21。实现、静态验证与 Chrome 交互验收：complete。

<a id="sample-book-selection"></a>

## 公开示例选书

2026-12-30 · 阅读记录整理 `complete`。[逐次记录](../../shared/demo-diary.ts)按日期、书目 ID、开始时间、分钟数和进度编排，附原创划线或想法。[模拟生成器](../../shared/demo.ts)据此汇总每日、时段和单书时长，重读沿用首次读完日期。固定年鉴使用前两年，其他范围按滚动三年和生成日期取数。官网与 PC 的 2025 年榜首、同书划线和月度统计已[发布并验收](../quality-log.md#sample-diary)。

2026-12-02 · 本轮从总榜选入《明朝那些事儿（全集）》《追风筝的人（珍藏纪念版）》，从神作榜·出版选入《津巴多普通心理学（第8版）》。12 本公开书目和 1 本原创导入书共用固定的 2025 年模拟记录，官网年鉴与 PC 示例的排行由模拟阅读时长决定。[书目版本与选书来源](../third-party-notices.md#本轮组件字体与公开书目)

每本书在[书目源](../../shared/demo-books.json)登记示例 ID、公开书号、对应封面和分类。换书时新书使用独立 ID，保留收录书的原有链接。[模拟生成器](../../shared/demo.ts)将笔记、阅读时长和月份排行关联到同一示例 ID。

2026-12-01 已验收《长安的荔枝（同名影视原著）》从官网和 PC 两个首页到同书原创划线的路径。2026-12-02 的 PC 书架支持从整行和整张封面卡片打开详情。[年鉴验收](../quality-log.md#reading-history-local) · [书架交互](report-experience.md#shelf-book-dialog)

## 2026-12-01 · 公开模拟年报

状态：complete，已随 PR #58 发布。参考 [we-read 的公开阅读档案](https://cochranek.github.io/we-read/)的章节组织，保留阅纹原有纸白、墨绿与文楷。让读者沿着「全年节奏 → 书架与单书 → 回到这本书的划线」完整翻阅。独立页面复用合成数据生成器，仅使用模拟统计、公开书目元数据和原创演示文字，不发布真实报告或调用第三方接口。

验收：静态构建生成 `/sample/`，首页和快速开始均有入口。Chrome 验证首页进入、跳到排行第一、进入对应划线及展开另一书的划线，桌面和 320/390 px 容器无横向溢出。

2026-12-02 · 布局复查本地验收 `complete`。首页与年鉴共用顶栏，窄窗将年份排在「阅读年鉴」上方。PC 示例书架已使用同版本《小王子》清晰封面。[截图与验收](../quality-log.md#public-layout-followup) · [PR #59 与生产部署](https://github.com/sunpm/yuewen/pull/59)

## 2026-12-01 · 官网完善与指南扩写

状态：complete，已随 PR #58 发布。保留现有阅纹品牌、公开与私有边界，明确先看示例、开始使用、自部署三条路径。公开文档从使用任务出发，补足首次连接、报告、导出、部署、安全、维护和排障。现有文档路径保持可用；不改应用或生产配置。

验收：构建独立静态站，核验新增与兼容路由、示例到指南的路径及主要页面布局，明确未执行的生产部署和真实账户验证。

扩写快速开始、部署、连接、报告、导出，新增维护与常见问题。Chrome 已验收首页示例、首页到指南、主题延续和「备份」搜索结果跳转；用窄宽视口验证首页与文档没有横向溢出。正式域名及验收见[发布记录](../quality-log.md#production-release-58)。

## 目标

让首次接触阅纹的读者在公开首页翻看模拟阅读数据，再按说明部署自己的实例并保存第一份报告。参考 Calends 的产品演示与按任务组织的指南，沿用阅纹的品牌和真实操作名称。

## 实现与验收

- 在 `site/` 建一个静态 Astro 项目，首页使用现有品牌资产及共享示例生成器；官网与 Starlight 用户文档共用根域，文档入口为 `/docs/`。
- 从现行自部署说明及应用代码整理入门、部署、授权和报告操作，只发布面向读者的内容。应用和官网独立构建。
- 构建并确认文档路由、中文搜索索引和静态产物；用 Chrome 检查首页示例、跳转与文档搜索。

## 进度

首页、五页文档和独立构建已完成。Chrome 已验证首页示例、键盘焦点、文档入口与中文搜索结果定位。验收中发现的月度柱高失真已修复并复查。[验证记录](../quality-log.md#website-2026-11-21)
