---
name: 阅纹
description: 看见你的阅读轨迹
colors:
  primary: '#285c49'
  primary-foreground: '#ffffff'
  brass: '#82622f'
  background: '#f1f2eb'
  surface: '#fffef9'
  foreground: '#252d29'
  muted: '#e1ebe2'
  muted-foreground: '#516158'
  border: '#cbd2c8'
  control-border: '#7d897e'
  month-bar: '#6d8977'
  destructive: '#a53228'
  chart-blue: '#4a6d82'
  chart-plum: '#776477'
  dark-primary: '#99c9af'
  dark-primary-foreground: '#141a17'
  dark-brass: '#dec087'
  dark-background: '#141a17'
  dark-surface: '#242f28'
  dark-foreground: '#e7ece8'
  dark-muted: '#304437'
  dark-muted-foreground: '#b7c6bb'
  dark-border: '#46574b'
  dark-control-border: '#859a8a'
  dark-month-bar: '#7f9e89'
  dark-destructive: '#f39a8e'
  dark-chart-blue: '#9fbfd3'
  dark-chart-plum: '#c4aec4'
typography:
  display:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: '-0.02em'
  page-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '28px'
    fontWeight: 500
  section-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '18px'
    fontWeight: 500
  settings-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '23px'
    fontWeight: 500
    lineHeight: 1.5
  body:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '0.875rem'
    fontWeight: 500
    lineHeight: '1.25rem'
  caption:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '13px'
    fontWeight: 400
    lineHeight: 1.8
  month-comparison:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '17px'
    fontWeight: 400
    lineHeight: 1.6
  note:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '19px'
    fontWeight: 400
    lineHeight: 1.9
  metric:
    fontSize: '28px'
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontWeight: 400
    fontFeature: "'tnum'"
rounded:
  control: '0.375rem'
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
  input-key:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    typography: '{typography.body}'
    rounded: '{rounded.panel}'
    padding: '10px 14px'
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
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.panel}'
    padding: '24px'
  connection-panel:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.connection}'
    padding: '32px'
---

# Design System: 阅纹

## Overview

**Creative North Star: "阅读留下的纹理"**

阅纹以纸白、墨色正文与墨绿强调承托阅读记录；深色界面用墨黑绿表面与浅墨绿强调延续同一身份。霞鹜文楷轻便版和「层页」标志保留阅读的质感，界面本身保持安静、清楚，让书籍、图表和笔记承担内容。

密度随任务变化：报告用稳定的分组和细分隔线方便比较，笔记保留段落与来源，设置页突出当前任务，将维护操作后置。控件精细克制，通过布局、字号与状态区分主次，减少无信息量的辅助说明。

**Key Characteristics:**

- 纸白墨绿，正文与强调色分离。
- 同一阅读字体贯穿界面、图表与报告。
- 细线与表面分层，控件克制，内容优先。
- 数据范围、来源和交互状态清楚可辨。

本文件是当前 React PC 的设计系统主入口，依据工作区代码维护，2026-12-01 已同步 PC 报告页头、月份比较、笔记筛选和 pine 明暗色板。基础 token 的记录值在 frontmatter，实际实现来源见下表；修改设计时同步源头后刷新本文和 [.impeccable/design.json](.impeccable/design.json)。不把工具中的预览色阶视为新增产品 token。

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

色彩名称沿用已确认的纸白、墨绿、墨色与暖金。frontmatter 无前缀项是浅色基线，`dark-` 项是对应深色值；产品通过同名 CSS 语义变量切换主题，而非在组件中手写两组颜色。

### Primary

- **墨绿 / 浅墨绿**（`primary` / `dark-primary`）：主要操作、导航选中、焦点及主数据系列。
- **按钮前景**（`primary-foreground` / `dark-primary-foreground`）：与主色配对；不能用正文色替代。

### Secondary

- **暖金**（`brass` / `dark-brass`）：引文下划线、少量内容点缀与图表系列。
- **灰蓝、灰紫**（`chart-blue`、`chart-plum` 及其深色项）：PC 多系列图表。不是额外的 UI 操作主色。

### Neutral

- `background` 是页面与顶栏底色，`surface` 是卡片表面，`muted` 是轻填充。
- `foreground` 承载正文，`muted-foreground` 承载次级说明，`border` 承载分隔和控件边界。

`destructive` 已在两种主题声明，用于独立的破坏性语义；不将暖金自动定义为警告色，不假定已存在完整状态色体系。

**The 正文与强调分离 Rule.** 正文使用 `foreground`，主色留给操作与数据强调；不要把整段正文染成品牌绿。

Tailwind 的 `accent` 对应 `muted` 交互填充，品牌暖金使用 `brass`。PC 图表和离线报告显式选择 `pine`，H5 保留 `olive`。热力图等级、图表系列顺序和 tooltip 配色只在[共享色板](client/theme.ts)维护。

## Typography

统一使用 frontmatter 中的阅读字体栈。当前提供 400 与 500 字重，`font-display: swap`，禁止字体合成；PC 优先加载界面字集，完整字库作为补充。图表与离线报告保留相同字体身份。

| 角色               | 使用与当前例外                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `display`          | 首页标题使用 `clamp(36px, 4.5vw, 64px)`。流体字号在正文记录，不把上限误写为所有屏幕的固定字号。 |
| `page-title`       | 页面顶部标题。                                                                                  |
| `section-title`    | 数据面板与分区标题。                                                                            |
| `settings-title`   | 连接设置主卡片标题；维护区继续使用分区层级。                                                    |
| `body`             | 正文与原生输入的默认基线；具体内容允许更宽松的行距。                                            |
| `label`            | 基础 Button 的文字层级。                                                                        |
| `caption`          | 常规辅助信息与元数据（统一收敛至 13 px；设置页说明使用 13–14 px）。                             |
| `month-comparison` | 月图标题下的两月比较句，差值使用墨绿、500 字重。                                                |
| `note`             | 笔记正文保留原段落，行距适合长时间阅读。                                                        |
| `metric`           | 概览指标采用等宽数字，常规为 28 px，420 px 及以下为 24 px。                                     |

**The 真实字重 Rule.** 使用已提供的字重，以字号、留白和颜色区分层级，不依靠不存在的 600/700 字重。

长书名、错误与笔记允许换行。书架标题可在列表中截断，详情保留全文；笔记正文不能为等高布局而截断。表格与指标保留适当单位和等宽数字。

## Layout

PC 使用轻量顶部导航：品牌返回首页，四个文字主入口横排，历史报告、连接设置、反馈及主题控件靠右。顶栏最小高度 80 px，使用页面底色和底部分隔线；宽窗口滚动时保留，页面锚点留出 96 px 顶部空间。顶栏、正文与页脚含内边距的最大宽度统一为 1352 px，常规正文 padding 为 `40px 48px 64px`，报告页顶部为 28 px。页面标题直接放在正文中，不另设独立标题栏；首页保留可访问标题，不显示重复的“首页”。

| 区域     | 当前结构                                                                                |
| -------- | --------------------------------------------------------------------------------------- |
| 概览     | 四列指标，整行月图高 232 px。可比时图上方给出差值和月份入口；时长可比的两根柱直接标数。 |
| 分析模块 | 两列网格；日历和周期表等宽模块跨整行。                                                  |
| 书架     | 常规四列，间距 28 px；列表模式是单列条目，每条采用小封面与文字两列。                    |
| 笔记     | 筛选工具行可用整宽，笔记正文上限 780 px。单书笔记的日期旁可进入当月明细。               |
| 连接设置 | 最大宽度 760 px、分区间距 28 px；一个主表单卡片，账号入口和无外框维护区在后。           |
| 登录     | 单独的 620 px 上限；不继承设置页专用布局。                                              |

frontmatter 的 spacing 是实际复用间距的记录，不是要求把每个现有尺寸机械归入统一刻度。相关控件靠近，任务区域之间留出更大的间隔；不要以额外卡片和重复文案替代分组。

| 断点     | 已实现变化                                                                              |
| -------- | --------------------------------------------------------------------------------------- |
| ≤1100 px | 历史报告与连接设置收为有名称的图标入口，导航间距收紧；指标两列、书架三列。              |
| ≤960 px  | 顶栏按品牌、主导航、工具的 DOM 顺序换行，不吸顶；意见反馈继续显示文字。                 |
| ≤900 px  | 页面水平留白减为 24 px，设置页动作组可纵向排列。                                        |
| ≤760 px  | 分析模块单列、书架两列，常规面板 padding 为 20 px。设置主卡片因后置专用规则仍为 32 px。 |
| ≤540 px  | 品牌只显示图形，导航间距收紧，页标题 24 px，页面水平留白减为 16 px。                    |
| ≤420 px  | 书架单列。概览指标字号缩至 24 px，说明自然换行。                                        |
| ≤360 px  | 概览指标由两列转为单列。                                                                |

这些规则支持 PC 页面缩放与窄窗口，不替代独立 `/m/` 入口，也不表示所有尺寸已经验收。

## Elevation & Depth

主要依靠纸白背景、白色表面、轻填充与 1 px 分隔线建立层次。数据卡片本身没有常驻投影；设置页主卡片用明确的容器突出任务，维护区域直接落在页面背景。

浮层是例外：Radix Select 使用 Tailwind `shadow-md`，原生反馈 dialog 使用半透明黑色 backdrop。精确阴影与动效值保存在 sidecar 的 extensions，并追溯到组件、当前 Tailwind theme 与图表实现。

**The 内容表面 Rule.** 数据区域通过表面和细线分层；不要把浮层的阴影扩散到所有卡片。

## Shapes

圆角按控件用途区分：基础按钮、主导航、次级工具及状态书签牌沿用 `control`；主导航默认无底色，悬停显示轻填充，选中使用短下划线。数据面板与表单/浮层采用 `panel`，首页案头预览与连接主卡片采用 `connection`。

书封是独立造型：宽高比 3:4，采用 `control` 圆角、`box-shadow` 内嵌 4 px 中性色书脊及左边缘立体折痕光影叠加。它是内容的书本形态，不推广为通用卡片装饰。层页 Logo 内置方形圆角背景，保持原比例与笔画，页面不额外包背景、描边或投影；品牌生成规则仍见[品牌规范](docs/design-system.md#2-品牌与标志)。

## Components

| 组件         | 当前做法                                                                                                                                                                |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button       | `default`、`outline`、`ghost`、`destructive` 四种变体；最小高度 44 px。主按钮以主色填充，次按钮描边，轻操作透明，破坏性操作在确认态启用。禁用时不接收指针并降低透明度。 |
| 连接状态徽标 | 设置页状态药丸以实心圆点与明确语义文字呈现（就绪、待配置、连接失败），不单纯依靠颜色区分。                                                                              |
| Select       | Radix 负责行为。报告选择器、筛选按钮与搜索外框高 44 px，内文 14/20 px。书籍选择器随内容区伸缩，选项展示完整书名。                                                       |
| 主题切换     | 顶栏原生 radio 三项横排图标：16 px 图标、28 px 选中底色、44 px 点击区域；无整组外框/底色，保留悬停提示、无障碍名称与可见焦点；官网同步同一切换语汇并保持三态偏好一致。  |
| 导航         | 四个文字主入口；最小高度 44 px，选中使用主色、500 字重与 2 px 下划线。次级工具沿用轻填充，意见反馈始终显示文字，不使用图标。                                            |
| 数据面板     | 细边框、表面色、标题与正文分层；只在有独立内容单元时使用。                                                                                                              |
| 原生 details | 下载、范围、统计明细及存档操作按需展开；桌面端下载与保存面板浮层化以免推挤正文，窄屏回退为流式展开。                                                                    |
| 笔记         | 顶部分隔线、来源元数据与完整正文；划线原文采用暖金细下划线，关联划线以 1 px 左细线与浅底承托，底部保留出处与对齐的复制按钮。                                            |
| 反馈 dialog  | 原生 dialog 承载 GitHub Issue 入口及可选截图预览，宽度上限 640 px，随视口保留边距；保留焦点与关闭行为。                                                                 |

全局可见焦点为 2 px 主色轮廓、4 px 外偏；设置页输入外偏 3 px，报告页头、筛选行、月份入口和主题分段外偏 2 px。主题 radio 的焦点显示在对应可见选项上。核对实际控件时同时观察默认、聚焦、失焦和相邻控件，不能把外扩的轮廓当成布局偏移。

主导航与次级工具共用悬停规则：主色文字、`muted` 背景、6 px 圆角，文字及背景均用 150 ms 过渡；主导航选中下划线只表示当前页面。基础按钮使用约 150 ms 颜色反馈；图表入场时长为 250 ms。已有减少动态效果设置继续生效，不为记录设计而新增动画。

[.impeccable/design.json](.impeccable/design.json) 提供按钮、输入、导航、面板和笔记的独立 HTML/CSS 预览片段，使用真实语义变量继承主题；预览中使用占位内容，不表示真实阅读数据。该文件由 document 流程生成，修改源实现和本文件后重新生成，不逐项手改派生色阶或片段。

## Do's and Don'ts

### Do

- 沿用已确认的纸白墨绿、阅读字体和层页标志。
- 使用现有语义变量及组件接口，让明暗主题、图表和导出保持一致。
- 保留表单标签、数据范围、来源和必要的错误恢复入口。
- 根据任务分组，以字号、留白和状态建立主次。
- 按现有证据记录状态，把实现、设计要求与验收结果分开。

### Don't

- 不把 H5、旧 Vue PC 或后台尺寸当作当前 React PC 的规范。
- 不添加重复解释布局的辅助文案或把数据缺失包装成真实零值。
- 不用新色值、未提供字重或额外阴影绕开现有设计体系。
- 不为文档统一而批量修改页面、图表或生成的品牌副本。
- 不把本次源码提取写成全尺寸、全状态或无障碍验收通过。
