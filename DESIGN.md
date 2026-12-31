---
name: 阅纹
description: 看见你的阅读轨迹
colors:
  primary: '#ad3624'
  primary-foreground: '#ffffff'
  brass: '#863d28'
  background: '#fcf9f2'
  surface: '#ffffff'
  foreground: '#29211e'
  muted: '#f8e5dc'
  muted-foreground: '#695c52'
  border: '#e5dcd1'
  control-border: '#968479'
  month-bar: '#c75c45'
  destructive: '#9e1835'
  chart-blue: '#456c95'
  chart-plum: '#785687'
  dark-primary: '#ffaa90'
  dark-primary-foreground: '#1e1917'
  dark-brass: '#f3bb8c'
  dark-background: '#1e1917'
  dark-surface: '#292321'
  dark-foreground: '#f7eee4'
  dark-muted: '#4b2e27'
  dark-muted-foreground: '#cfbfb2'
  dark-border: '#493c36'
  dark-control-border: '#aa9487'
  dark-month-bar: '#ee957e'
  dark-destructive: '#ff91a4'
  dark-chart-blue: '#89b2e3'
  dark-chart-plum: '#c4aec4'
typography:
  display:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontWeight: 400
    lineHeight: 1.24
    letterSpacing: '-0.02em'
  page-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '28px'
    fontWeight: 500
  section-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '18px'
    fontWeight: 500
  year-title:
    fontFamily: "'Songti SC', 'STSong', 'LXGW WenKai Lite', 'Kaiti SC', sans-serif"
    fontSize: 'clamp(26px, 2.3vw, 34px)'
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: '0.025em'
  settings-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '23px'
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '0.875rem'
    fontWeight: 500
    lineHeight: '1.25rem'
  caption:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '14px'
    fontWeight: 400
    lineHeight: 1.8
  month-comparison:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.6
  note:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '20px'
    fontWeight: 400
    lineHeight: 1.85
  metric:
    fontSize: '28px'
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontWeight: 700
    lineHeight: 1.25
    fontFeature: "'tnum'"
rounded:
  control: '0.25rem'
  panel: '8px'
  connection: '12px'
spacing:
  '8': '8px'
  '12': '12px'
  '16': '16px'
  '20': '20px'
  '24': '24px'
  '28': '28px'
  '32': '32px'
  '48': '48px'
  '64': '64px'
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  button-outline:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  button-ghost:
    backgroundColor: 'transparent'
    textColor: '{colors.foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  search:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    typography: '{typography.caption}'
    rounded: '{rounded.control}'
    height: '44px'
  navigation-item:
    backgroundColor: 'transparent'
    textColor: '{colors.muted-foreground}'
    rounded: '{rounded.control}'
    padding: '10px 12px'
  navigation-item-active:
    backgroundColor: 'transparent'
    textColor: '{colors.primary}'
    rounded: '{rounded.control}'
    padding: '10px 12px'
  data-panel:
    textColor: '{colors.foreground}'
    padding: '20px 0'
  month-selected:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.primary}'
    padding: '6px 3px'
---

# Design System: 阅纹

## Overview

**Creative North Star: "阅读留下的纹理"**

阅纹用米纸、暖墨和朱砂呈现个人阅读记录。黑猫捧着一本有红书签的黄书，旁边是霞鹜文楷字标。概览保留书桌插画，书架汇总使用蜷睡的橘猫。

年鉴用月历与时长柱呈现阅读节律，月榜和划线把数字带回具体内容。深报并排呈现可比较的数据，书架以封面和书名为主，单书笔记将出处留在正文旁。

**Key Characteristics:**

- 米纸底、暖墨正文，朱砂突出操作和选中项。
- 标题、引文和正文按阅读场景排版，数字与控件使用系统字体。
- 细线与表面分层，控件克制，内容优先。
- 数据范围、来源和交互状态清楚可辨。

2026-12-31 更新。React PC 的基础值见文首，概览和书架见[书房样式](web/src/study.css)。

| 内容                      | 实现来源                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| PC 语义色、布局和业务样式 | [styles.css](web/src/styles.css)                                                                                   |
| PC 字体与加载策略         | [fonts.css](web/src/fonts.css)                                                                                     |
| 官网与文档主题样式        | [brand.css](site/src/styles/brand.css)、[home.css](site/src/styles/home.css)、[docs.css](site/src/styles/docs.css) |
| 图表与离线报告色板        | [theme.ts](client/theme.ts)、[charts.ts](client/charts.ts)                                                         |
| 基础控件                  | [Button](web/src/components/ui/button.tsx)、[Select](web/src/components/ui/select.tsx)                             |
| 单实例连接设置布局        | [settings.tsx](web/src/pages/settings.tsx)                                                                         |
| Logo 与字标               | [symbol.svg](brand/symbol.svg)、[wordmark.svg](brand/wordmark.svg)                                                 |

H5、跨端内容细则、历史约定与未完成的验收仍见[跨端设计细则](docs/design-system.md)。后台沿用其独立 antd 体系，本文不将 PC 数值套用到 H5 或后台。产品事实见 [PRODUCT.md](PRODUCT.md)，实现不等同于已完成所有状态验收。

## Colors

官网首屏使用米纸色 `#F6EFE1`，PC 阅读区使用白色表面与米纸侧栏。朱砂色用于主操作、选中月份与书封选框，阅读总量用暖墨。深色采用暖墨底、浅色文字和浅朱砂强调。两种主题共用语义变量，首次访问跟随系统，也可选择浅色或深色。

- 文首的 `background` 和 `surface` 分别用于页面和控件表面。两种主题均用明度区分页面和浮层。
- `muted` 用于选中或悬停。`border` 用于分隔，`control-border` 用于输入、按钮和强调线。次要文字用 `muted-foreground`。
- 日线取 `month-bar` 对应的 `--day-line`，选月同时用浅底、下划线和按下状态。棕色用于月差和划线。多系列图表使用[共享色板](client/theme.ts)中的灰蓝、灰紫等辅助色。
- `destructive` 用于错误和确认清除。配置存在与授权有效性通过文字区分。

**The 正文与强调分离 Rule.** 正文使用 `foreground`，主色留给操作、选中状态和关键数据。

## Typography

霞鹜文楷轻便版使用 400、500 两个字重。常用界面及公开书目使用 WOFF2 子集，其他字符按需回退完整字体和系统字体。修改界面文字后运行 [字体子集脚本](scripts/subset-pc-fonts.py)，再用 Biome 格式化生成的 CSS。

| 用途       | 排版                                                                                 |
| ---------- | ------------------------------------------------------------------------------------ |
| 首页、年鉴 | 首页标题 `clamp(36px, 4.5vw, 64px)`，年鉴标题按 `year-title`，年鉴字距 0.025em。     |
| 时长与天数 | 数字按 `metric` 使用等宽数字特性，单位与标签 13 px，书架数字 24 px，窄窗最小 19 px。 |
| 导航与正文 | 正文和章节切换 16 px，导航、范围、来源与表格 14 px。普通页标题 28 px，窄窗 23 px。   |
| 书籍与笔记 | 书名 18 px，紧凑书目 17 px，笔记 20 px、行高 1.85，概览划线 19 px、行高 1.8。        |

**The 作品与出处 Rule.** 书名按内容换行，正文保留段落和标点，作者、章节与日期靠近原文。

## Layout

常规页顶栏与正文共用 1288 px 外宽和每侧 48 px 页边。书架外宽 1360 px，页边 36 px。概览使用独立侧栏，主区最宽 1510 px。宽窗顶栏最小高度 72 px，吸顶时使用实色背景。页面默认上边距 40 px，报告工具区上边距 28 px。

- 首页将连接和示例入口放在阅读年历旁，书封与模拟划线各自链接到来源。
- 概览侧栏提供导航、最近阅读和分类。书桌横幅汇总投入。最近在读、月榜、划线位于上排，日历、趋势和最近笔记位于下排。当前书架与累计笔记各自标明口径。
- 深报默认双列，列间距 42 px，周期表、日历和核心统计跨列。时长与天数使用相同的月份轴和高度。统计说明放入可展开的明细。
- 书架左侧 28% 显示橘猫插画、汇总和时长排行。右侧每页 10 项，默认五列，列表视图单列。下方单书回顾随选书更新。笔记正文宽度上限 46rem，单书视图书封与出处占左侧一列，随正文滚动保留在视野内。
- 历史清单限宽 980 px，连接与报告维护限宽 760 px，操作与内容按行对齐。

| 窗口宽度 | 布局变化                                                               |
| -------- | ---------------------------------------------------------------------- |
| ≤1199 px | 概览内容两列，书架封面四列。                                           |
| ≤1100 px | 历史与设置使用带名称的图标，首页单列。                                 |
| ≤1049 px | 概览恢复顶栏导航。                                                     |
| ≤970 px  | 书架封面三列，概览与书架页边 18 px。                                   |
| ≤960 px  | 顶栏换行并随文滚动，跨年逐日线每行六个月。                             |
| ≤760 px  | 概览和深报单列，书架汇总移到封面上方，封面四列，单书出处移到正文上方。 |
| ≤540 px  | 概览和书架页边 12 px，逐日线每行三个月，书架封面两列。                 |

## Elevation & Depth

阅读内容靠细线、留白与对齐分组。下载和保存使用 `--elevation`，书籍与范围选择采用现有 Select 阴影。反馈对话框使用 `--backdrop` 遮罩。

## Shapes

按钮、输入框、选择器与导航使用 `control` 圆角。下载与保存浮层、确认区用 `panel`，通知用 `connection`。书猫使用透明底，按 [品牌规范](docs/design-system.md#2-品牌与标志) 等比显示。书房书封采用约 7:10 比例，日历按格裁切，缺图时用书名替代，详情保留完整书名。

## Components

- 顶栏以朱砂下划线、侧栏以淡朱砂底标出当前位置。意见反馈保留文字，主题组由三个原生 radio 组成，图标 16 px、选中底 28 px、点击区 44 px。
- Button 沿用主操作、描边、轻操作与危险确认四种变体。输入框与范围选择器高 44 px，书架紧凑筛选行高 36 px。焦点线宽 2 px，常规外偏 4 px，工具区与筛选行外偏 2 px。
- 每个月份用原生按钮，完整逐日数据按同一纵轴绘制，顶部是月合计。未完成的月份可查看已取得记录。完整月比较独立于当前选择，差值按秒计算。周、月显示逐日记录，全部历史优先显示年度比较。
- 图表按内容分配空间。月度对照 252 px，环图 256 px，其他条形图按条数在 240–392 px 间调整，日历按年份和宽度计算。图例提供分类及数值，数据表保留全部已取得记录，缺失显示破折号。
- 下载、保存使用同组原生 details。Escape 收起并将焦点交回触发器。搜索无结果时保留筛选和清除操作。图表错误提供重试与数据明细。
- 控件反馈约 150 ms，图表入场 250 ms。减少动态效果时停用对应过渡和图表动画。

## Do's and Don'ts

### Do

- 让时长、天数与统计范围一起出现。
- 将选中月份、对应书目和原句联系起来。
- 保留数据来源、覆盖情况、操作结果与恢复路径。

### Don't

- 避免将累计笔记或当前书架解释为某次统计范围内的新增量。
- 避免将缺失的日记录、书榜和笔记当作真实零值。
- 避免让重复容器、装饰和长说明抢占正文空间。
