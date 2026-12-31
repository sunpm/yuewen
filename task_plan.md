# 任务计划：阅纹

更新日期：2026-12-31。

## 当前阶段

个人自部署教程修订与公开发布 `complete`。对照 Worker 和 D1 配置、Access 校验和 Cloudflare 文档，完成按钮部署、登录验证、密钥与首次报告路径，保留本机选项。[指南专题](docs/plans/website.md#首次使用入口) · [本地验收](progress.md#个人自部署教程) · [线上验收](progress.md#guide-release)

PC 历史报告与连接设置本地实施 `complete`。用存档摘要和选中详情接入 H53 预览与 H52 年鉴藏架，S53 使用现有配置检查与清除接口。已用隔离本地 D1 验收视图切换、只读报告、删除确认和连接维护。[体验专题](docs/plans/report-experience.md#archive-library) · [本地验收](docs/quality-log.md#archive-library)。公开站指南发布 `complete`，私有实例部署 `pending`。已核实 Zero Trust 需激活，尚未确认付款条款。[发布核查](docs/quality-log.md#archive-library-release)

深度报告与阅读笔记本地实施 `complete`。已有模块接入章节索引、全年节律与双月对照，笔记支持按书翻阅和摘录墙。[体验专题](docs/plans/report-experience.md#deep-notebook) · [本地验收](docs/quality-log.md#deep-notebook)。公开站发布 `complete`。正式域名已复验全年节律、双月切换、同书链接和摘录墙筛选。[生产验收](docs/quality-log.md#deep-notebook-release) 之后的私有实例验证仍待可用环境。

设计系统文档重写 `complete`。从官网与 PC 代码提取样式，核对公开实页，重写[设计系统](DESIGN.md)八个章节并生成 [Impeccable 配套数据](.impeccable/design.json)。下一次变更页面样式时同步核对对应规范和预览。[专题与验收](docs/plans/design.md#design-document)

书猫与书房公开发布 `complete`。官网、PC 阅读概览与书架已从 `main` 发布，正式域名已复验书猫标志、主题继承、书架选书和同书笔记。[生产验收](docs/quality-log.md#book-cat-release) · [发布路径](docs/plans/website.md#production-handoff)

书猫与朱砂米纸品牌更新本地实施 `complete`。沿用 W21、P31 和 P33 布局，更新[品牌源与主题](docs/plans/design.md#visual)，重新生成共享标志和官网明暗预览。官网、阅读概览、书架及选书路径已用公开示例[本地复验](docs/quality-log.md#book-cat)。

官网与 PC 书房布局本地实施 `complete`。核实逐日数据后接入[官网预览](docs/plans/website.md#public-study)、[书房概览和书架](docs/plans/report-experience.md#study)。按公开示例检查首页目标、选月日历、选书与同书笔记。[实测和限制](docs/quality-log.md#study)

新用户入口检查 `complete`。[验收记录](docs/quality-log.md#guide-review)。下一步为独立云端环境验证按钮部署与备份恢复。对照线上站、main 和 61b1ba4，核验 README、示例路径、部署命令、隐私与恢复说明，以构建、链接检查和手机及桌面走查验收。

第六至十轮验收 `complete`。详见[实测记录](docs/quality-log.md#rounds-06-10)，下一步验证真机 Safari。依次复核跨浏览器触控、视觉与无障碍、数据边界、首次访问与公开示例、生产构建回归。以隔离浏览器复测和测试记录为准。

五轮验收 `complete`。详见[验证记录](docs/quality-log.md#five-rounds)。下一步复核真机 Safari。从 b366c2a 依次检查视觉层级、响应与键盘、边界数据、站点导航与导出、生产构建回归。依赖隔离示例和 Chromium，每轮保存实测证据并复测。

跨端阅读版式与主题更新 `complete`。在独立分支使用公开示例完成官网、PC 和 H5 改造及本地 Chromium、构建、类型与测试验收。[验证记录](docs/quality-log.md#ink-journal)。下一步在真机复核 Safari 字体和下载面板，发布另行决定。

公开示例阅读记录整理与发布 `complete`。沿用[现有书目与报告](docs/plans/website.md#sample-book-selection)，按书编排阅读、停读与笔记，从同一份记录汇总时长、进度和书榜。2025 年鉴、月榜、同书笔记与本周范围已本地复验，官网及 PC 示例已[发布并复验](docs/quality-log.md#sample-diary)。

PC 阅读复盘重构本地实施与示例验收 `complete`。年鉴、单书阅读和月度对照已接入 PC。[改后实测](docs/quality-log.md#pc-reading-edition) · [对照原型](docs/screenshots/pc-overview-review/index.html) · [计划和完成判据](docs/plans/design.md#pc-reading-review)

PC 示例选书、书架视图与详情弹窗实施和本地验收 `complete`。整行悬停、点击打开详情及同书笔记跳转均已复验。[示例选书](docs/plans/website.md#sample-book-selection) · [实测与截图](docs/quality-log.md#shelf-book-dialog)

公开站发布 `complete`，私有实例发布 `pending`。官网和 PC 示例从 `main` 发布，私有实例专用 D1 已应用 0001–0003。[发布进度](docs/plans/website.md#production-handoff)

历史阅读统计复用与示例选书：本地实施与两项重点验收 `complete`。同一完整往年的月统计及年度偏好请求由 13 次降为 0；临时任务到期后，PC 在 943 ms 显示历史，上游请求 0 次。官网与 PC 的 2025 年鉴均可从《长安的荔枝》回到同一条原创划线。[质量记录](docs/quality-log.md#reading-history-local) · [历史统计](docs/plans/reading-history.md) · [示例书目](docs/plans/website.md#sample-book-selection)

PC 布局与主题色优化：布局、主题与本地验收 `complete`。桌面和窄窗模拟报告、离线导出与打印已复验。[对照原型](docs/screenshots/pc-layout-review/index.html) · [代码落点与验收](docs/plans/report-experience.md#pc-layout-theme-review)

公开示例布局复查本地验收 `complete`。官网顶栏和年鉴标题、窄窗概览指标、《小王子》封面已复验。[截图与实测](docs/quality-log.md#public-layout-followup) · [PR #59 与发布验收](https://github.com/sunpm/yuewen/pull/59)

笔记复盘：同书回看、分页空结果和年度数据核对均为 complete。两个完整年的可复算样本来自模拟报告，读者年度类别比较界面为 pending。[分期状态](docs/plans/note-review.md) · [验证与计数](docs/quality-log.md#pc-note-review-2026-12-01)

PC 概览月度复盘：complete。[PR #55](https://github.com/sunpm/yuewen/pull/55) 已合入主分支。概览从月度变化进入同一份报告的月份统计、书榜和笔记。桌面模拟示例已验收，真实实例和存档未联调。[分步方案](docs/plans/report-experience.md#overview-monthly-change) · [质量记录与截图](docs/quality-log.md#pc-monthly-review-2026-12-01)

公开模拟年报：complete，已随 PR #58 发布。新增独立静态示例，从全年节奏进入书架，再回到同一本书的原创模拟划线。见[官网与说明文档](docs/plans/website.md)。

官网完善与公开指南扩写：complete。公开首页优化，中文指南增至七页；静态构建、站内链接、窄宽和全文搜索通过本地验收，指南已发布到正式站。见[官网与说明文档](docs/plans/website.md)。

官网与 PC 双端视觉美化：complete。同步美化 `site/` 官网文档与 `web/` PC 应用并收敛设计系统，已通过静态检查、双端构建与浏览器关键页面复验，见[质量记录](docs/quality-log.md#impeccable-refresh-2026-11-26)。

官网与公开说明文档：complete。主专题：[官网与说明文档](docs/plans/website.md)。同一个 Astro 项目提供官网和 `/docs/`，已通过本地构建与桌面 Chrome 关键流程验收。

单实例 Cloudflare 自部署：complete。主专题：[自部署改造](docs/plans/self-host.md)。本批授权仅本地实现与验证，不推送、发布、部署或操作真实数据库。

## 目标与完成判据

- PC 阅读概览显示可复算的月份变化，月份链接、图柱和深度报告指向一致的周期。可比数据缺失时按[报告体验计划](docs/plans/report-experience.md#overview-monthly-change)收起该区。
- 删除应用登录、用户资料/身份关联、旧后台与 PostgreSQL/Netlify 运维链路。
- Workers 静态 PC/H5 + D1；新实例迁移与部署按钮/CLI 说明。
- 无账号但默认拒绝私有 API；Access JWT 验证与独立回环开发入口。
- 保留核心采集、报告、下载与 PC 历史功能；执行受影响检查及本地 D1 冒烟。

## 下一步

PC 实例专项 `pending`。有可用的私有实例和已保存报告后，核对真实采集、部分覆盖、日历分钟数、同范围单书时长和历史详情。历史报告与设置尚需在私有实例验证真实授权、缺项存档和无正文快照。[本地覆盖范围](docs/quality-log.md#study)

自部署指南已发布，仍需用独立账户验证首次部署与真实采集。个人站待本人决定是否激活 Zero Trust，再接续邮箱准入、远程构建、部署与验收。[发布方案](docs/plans/website.md#production-handoff)

历史统计剩余专项为真实授权来源与上海跨日、跨月、跨年采样。有可用样本时复验月末白天的日记录、月报和年末偏好能在周期结束后补采。[本地覆盖与剩余项](docs/plans/reading-history.md#本地验收结果)

有获准使用的真实实例与历史快照后，补验采集恢复和只读存档。[分批方案](docs/plans/report-experience.md#pc-layout-theme-review)

取得获准使用且覆盖两个完整自然年的实例报告或存档后，复核笔记日期、一级分类和采集完整性，再决定是否展示年度变化。有真实样本时补验同书回看、分页筛选和月度复盘。

自部署的本地实现与检查见[质量记录](docs/quality-log.md#self-host-2026-11-21)。后续在可启动 Chrome 的环境补 PC/H5 关键交互；远端 Access、部署按钮、真实上游和生产恢复均留给实例部署者主动验收。

旧生产迁移与多用户上线任务已被本次产品方向替代，不再作为执行队列，历史见[改造前快照](docs/plans/archive/2026-11-21-pre-self-host.md)。原 PC 视觉和完整多浏览器专项未因此自动验收；本轮只检查直接受影响路径。
