---
name: 阅纹
description: 看见你的阅读轨迹
colors:
  primary: '#ad3624'
  primary-foreground: '#ffffff'
  primary-hover: '#802314'
  foreground: '#29211e'
  background: '#fcf9f2'
  surface: '#ffffff'
  hero: '#f6efe1'
  rail: '#f8f4eb'
  soft: '#faf8f4'
  muted: '#f8e5dc'
  muted-foreground: '#695c52'
  border: '#e5dcd1'
  control-border: '#968479'
  brass: '#863d28'
  paper: '#f6e5d9'
  quote-ink: '#4d2c20'
  day-line: '#c75c45'
  bar: '#db9681'
  destructive: '#9e1835'
  chart-blue: '#456c95'
  chart-ochre: '#936020'
  chart-plum: '#785687'
  quote-mark: '#bd5f40'
  dark-primary: '#ffaa90'
  dark-primary-foreground: '#1e1917'
  dark-primary-hover: '#ffccb6'
  dark-foreground: '#f7eee4'
  dark-background: '#1e1917'
  dark-surface: '#292321'
  dark-hero: '#30241f'
  dark-rail: '#211b19'
  dark-soft: '#322a26'
  dark-muted: '#4b2e27'
  dark-muted-foreground: '#cfbfb2'
  dark-border: '#493c36'
  dark-control-border: '#aa9487'
  dark-brass: '#f3bb8c'
  dark-paper: '#402c24'
  dark-day-line: '#ee957e'
  dark-bar: '#bd7663'
  dark-destructive: '#ff91a4'
  dark-chart-blue: '#89b2e3'
  dark-chart-plum: '#c4aec4'
typography:
  display:
    fontFamily: "'Songti SC', 'STSong', '阅纹文楷', 'Kaiti SC', 'KaiTi', serif"
    fontSize: 'clamp(3.2rem, 5.05vw, 4.65rem)'
    fontWeight: 700
    lineHeight: 1.19
    letterSpacing: '0.012em'
  site-body:
    fontFamily: "'PingFang SC', system-ui, -apple-system, sans-serif"
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.7
  site-action:
    fontFamily: "'PingFang SC', system-ui, -apple-system, sans-serif"
    fontSize: '1rem'
    fontWeight: 600
    lineHeight: 1.7
  welcome:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: 'clamp(36px, 4.5vw, 64px)'
    fontWeight: 400
    lineHeight: 1.24
    letterSpacing: '-0.02em'
  year-title:
    fontFamily: "'Songti SC', 'STSong', 'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: 'clamp(26px, 2.3vw, 34px)'
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: '0.025em'
  page-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '28px'
    fontWeight: 500
    lineHeight: 1.4
  reading-title:
    fontFamily: "'Songti SC', 'STSong', 'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '30px'
    fontWeight: 600
    lineHeight: 1.35
  section-title:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '18px'
    fontWeight: 500
    lineHeight: 1.5
  study-title:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '18px'
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.5
  study-body:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '14px'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '14px'
    fontWeight: 400
    lineHeight: '20px'
  compact-label:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '13px'
    fontWeight: 400
    lineHeight: '20px'
  badge:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '12px'
    fontWeight: 400
    lineHeight: 1.5
  rail-link:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '15px'
    fontWeight: 550
    lineHeight: 1.5
  metric:
    fontFamily: "system-ui, 'PingFang SC', sans-serif"
    fontSize: '28px'
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: '-0.03em'
    fontFeature: "'tnum'"
  clipping:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '19px'
    fontWeight: 400
    lineHeight: 1.8
  note:
    fontFamily: "'LXGW WenKai Lite', 'Kaiti SC', 'KaiTi', 'PingFang SC', sans-serif"
    fontSize: '20px'
    fontWeight: 400
    lineHeight: 1.85
rounded:
  control: '0.25rem'
  calendar: '5px'
  panel: '8px'
  connection: '12px'
spacing:
  '4': '4px'
  '8': '8px'
  '12': '12px'
  '16': '16px'
  '18': '18px'
  '20': '20px'
  '22': '22px'
  '24': '24px'
  '28': '28px'
  '32': '32px'
  '36': '36px'
  '48': '48px'
  '64': '64px'
components:
  site-action:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    typography: '{typography.site-action}'
    rounded: '{rounded.control}'
    padding: '0.65rem 1.4rem'
  site-action-hover:
    backgroundColor: '{colors.primary-hover}'
    textColor: '{colors.primary-foreground}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  button-outline:
    backgroundColor: '{colors.background}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  button-ghost:
    backgroundColor: 'transparent'
    textColor: '{colors.foreground}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  button-destructive:
    backgroundColor: '{colors.destructive}'
    textColor: '{colors.primary-foreground}'
    rounded: '{rounded.control}'
    padding: '0.5rem 1rem'
  study-search:
    backgroundColor: '{colors.soft}'
    textColor: '{colors.foreground}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    height: '44px'
    padding: '0 12px'
  navigation-item-active:
    backgroundColor: 'transparent'
    textColor: '{colors.primary}'
    rounded: '{rounded.control}'
    padding: '10px 12px'
  rail-active:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.primary}'
    typography: '{typography.rail-link}'
    rounded: '{rounded.control}'
    padding: '10px 12px'
  sample-badge:
    backgroundColor: 'transparent'
    textColor: '{colors.primary}'
    typography: '{typography.badge}'
    rounded: '{rounded.control}'
    padding: '2px 8px'
  study-panel:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    typography: '{typography.study-body}'
    rounded: '{rounded.control}'
    padding: '16px 19px'
  clipping:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.quote-ink}'
    typography: '{typography.clipping}'
    rounded: '{rounded.control}'
    padding: '16px 19px'
  shelf-filter:
    backgroundColor: '{colors.background}'
    textColor: '{colors.muted-foreground}'
    typography: '{typography.compact-label}'
    rounded: '{rounded.control}'
    width: '110px'
    padding: '7px 10px'
  shelf-view:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.muted-foreground}'
    typography: '{typography.compact-label}'
    rounded: '{rounded.control}'
    padding: '2px'
  shelf-view-active:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.primary-foreground}'
    typography: '{typography.compact-label}'
    padding: '0 8px'
  navigation-item:
    backgroundColor: 'transparent'
    textColor: '{colors.muted-foreground}'
    rounded: '{rounded.control}'
    padding: '10px 12px'
  data-panel:
    backgroundColor: 'transparent'
    textColor: '{colors.foreground}'
    padding: '20px 0'
  chapter-link:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.primary}'
    typography: '{typography.study-body}'
    rounded: '{rounded.control}'
    padding: '6px 10px 6px 36px'
  note-slip:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.control}'
    padding: '14px 20px 16px'
  month-selected:
    backgroundColor: '{colors.muted}'
    textColor: '{colors.primary}'
    padding: '6px 3px'
  dialog:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.foreground}'
    rounded: '{rounded.panel}'
    padding: '{spacing.24}'
---

# Design System: 阅纹

## Overview

**Creative North Star: "一本私人的阅读年鉴"**

翻开阅纹，读者先认出自己的书，再从日期、时长和划线想起那段阅读。点一个月份，就能找到当时花时间最多的几本书。再翻到其中一本，看看自己留下了什么。

这本年鉴轻松、亲切，像熟悉的书房。黑猫捧着夹有红书签的黄书，守在入口。概览的书桌旁放着茶杯和绿枝，书架上的橘猫在书堆边打盹。视线移到正文时，留给读者的是完整的段落和近在手边的出处。

**Key Characteristics:**

- 读者凭书猫认出阅纹，凭水彩插画找到汇总，凭书封辨认作品。
- 宋体引出年鉴，文楷呈现摘录，系统字体承载操作与数字。
- 主色标记操作和当前选择，阅读总量沿用正文色。
- 日期、统计范围和笔记来源靠近所解释的内容。

## Colors

以页面上的用途命名颜色。文首的颜色取自 [PC 基础样式](web/src/styles.css)、[书房样式](web/src/study.css)、[深度报告与阅读笔记](web/src/reading.css)、[官网色板](site/src/styles/brand.css) 和 [图表色板](client/theme.ts)。带 `dark-` 前缀的是深色主题值。两套主题保持相同的阅读顺序，默认跟随系统，也可手动选择。

### Primary

- **主色**（`primary`）用于官网标题的「阅读轨迹。」、主按钮、选中书封的外框和选中月份。实底控件配 `primary-foreground`，官网主按钮悬停改用 `primary-hover`。
- **选中底**（`muted`）标记侧栏当前页、章节选择和当月摘要。顶栏当前页以短下划线定位。错误和确认清除使用独立的 `destructive`，同时写清对象和动作。

### Secondary

- **引文**（`paper`、`quote-ink`、`brass`）分别用于摘录底、原文和出处。深色摘录沿用正文色，引号与出处同色。正文中的划线用 1 px 下划线，距字面 5 px。
- **普通柱**（`bar`）表示概览月度趋势，选中柱换成主色，月标与数值同步强调。**逐日线**（`day-line`）还用于进度条和书封悬停外框。跨年视图选中某月时，当月的逐日线改用 `brass`，并加顶边和月标下划线。

### Tertiary

双月对照的左页用主色，右页用辅助蓝色，左右共用从零开始的分钟刻度。深度报告用辅助系列色区分并列数据。系列顺序、热力图四级色阶和提示框由 [图表配置](client/charts.ts) 读取 `pine` 色板。保留单位、标签和明细表。离线报告取浅色版本。

### Neutral

| 用途           | 对应颜色                           | 使用位置                                                                 |
| -------------- | ---------------------------------- | ------------------------------------------------------------------------ |
| 纸底与表面     | `background`、`surface`            | 官网和常规 PC 页使用纸底。概览主区与书房面板使用表面色。                 |
| 首屏与侧栏     | `hero`、`rail`                     | 官网首屏铺底，概览侧栏与文档目录分隔导航和正文。                         |
| 正文与辅助文字 | `foreground`、`muted-foreground`   | 书名、正文、总量用正文色。作者、日期、单位和月榜时长用辅助色。           |
| 输入与边界     | `soft`、`border`、`control-border` | 书房搜索框和日历底格用浅底。面板用细分隔线，常规输入框用较深的控件边线。 |

**The 同名变量 Rule.** 官网的 `--paper` 是整页纸底，PC 书房的 `--paper` 是引文底。跨页面复用颜色时先看它承载的内容。

## Typography

官网和 PC 的标题层级分别取自 [官网首页](site/src/styles/home.css) 和 [PC 样式](web/src/styles.css)。字号按用途分组，阅读文字的行距比按钮宽松。

| 文字       | 用法                                                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 官网主标题 | `display` 优先宋体，固定在「看见你的」之后换行。标题下的介绍最多 21em，字号 `clamp(1rem, 1.25vw, 1.16rem)`，行高 1.95。                         |
| 自部署首页 | `welcome` 使用文楷。常规页标题用 `page-title`，在 540 px 及以下收至 23 px。                                                                     |
| 阅读年鉴   | `year-title` 用于概览。书架汇总标题宽窗 27 px，单书回顾标题 20 px。                                                                             |
| 面板与章节 | 深度报告与笔记的页标题用 `reading-title`，窄窗为 24 px。书房面板用 18 px 系统字体，独立报告模块标题用 21 px 系统字体。                          |
| 统计与单位 | `metric` 用等宽数字，数值在上、名称在下，单位贴着数值基线。书架汇总数字 24 px。概览和书架在 970、760、540 px 及以下依次为 23、21、19 px。       |
| 原文与出处 | `clipping` 用于划线回顾，单书回顾摘录缩至 17 px。按书翻阅的 `note` 保留原段落与标点，正文最宽 46rem。摘录墙主摘录为文楷 24 px，卡片正文 19 px。 |
| 操作与书名 | 搜索用 `label`，书架筛选用 `compact-label`。书封下书名用 14 px、字重 550，单行省略，详情展示全名。                                              |

霞鹜文楷轻便版提供 400、500 两档。官网用「阅纹文楷」子集，PC 的 [字体声明](web/src/fonts.css) 允许子集外字符回退完整字体。图表沿用 [阅读字体](client/fonts.ts)。新增界面文字后用 [字体子集脚本](scripts/subset-pc-fonts.py) 更新资源，再用 Biome 格式化生成的 CSS。

**The 摘录与原文 Rule.** 概览摘录最多三行，最近笔记最多两行。进入阅读笔记后展开原文，书名、章节与日期跟随内容。

## Layout

### 官网

[官网首页](site/src/pages/index.astro) 给读者两条路径，打开公开示例或查看使用文档。宽窗版心为 `min(1260px, 89%)`。首屏左栏放标题与操作，右栏放可点击的 PC 概览实图。预览图保留 1420 × 960 比例，跟随明暗主题。下方五本书按时长排列，每本都通往同书笔记。

[静态年鉴](site/src/styles/sample.css) 使用独立的 69rem 版心和文楷年份排版。[使用指南](site/src/styles/docs.css) 正文最宽 44rem，目录高亮与正文链接沿用主色。

### PC 工作区

| 场景     | 宽窗空间分配                                                                                   | 阅读顺序                                                                                         |
| -------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 常规页   | 顶栏与正文外宽最多 1288 px，两侧各 48 px。顶栏最小高 72 px。                                   | 自部署首页两栏按 0.8∶1.2 排列，左边连接与示例，右边年历、书目与划线。                            |
| 阅读概览 | 侧栏宽 `clamp(182px, 16vw, 232px)`。主区最多 1510 px，三列按 1.08∶1.07∶0.88 分配，间距 16 px。 | 工具栏、年鉴汇总、最近在读、月榜、摘录，再到日历、月度趋势和最近笔记。记录不足时按可用内容排布。 |
| 我的书架 | 版心最多 1360 px，两侧各 36 px。左列 28%，列间距 22 px，列内间距 18 px。                       | 左侧汇总和排行，右侧书目与单书回顾。每页 10 项，封面五列或列表单列。                             |
| 深度报告 | 版心最多 1360 px，章节目录 224 px，与阅读区相隔 20 px。                                        | 默认看节律，时长趋势和阅读时段并排，日历通栏。双月对照等分两页，其余图表逐项查看。               |
| 阅读笔记 | 版心最多 1360 px，书目栏 285 px，列距 20 px。摘录墙三列，间距 16 px。                          | 按书翻阅每页 5 条。摘录墙将一条记录放在横幅，其余每页 9 条。                                     |
| 历史报告 | 版心最多 1360 px，预览列表 333 px，列间距 20 px。藏架三列，卡片最小宽度随可用空间收窄。        | 左侧选存档，右侧依次看日期、核心指标、趋势和书目。年鉴藏架用卷标、范围和保存时间区分报告。       |
| 连接设置 | 单列最大宽度 920 px，睡猫插画宽度最多 225 px。                                                 | 先看连接状态和读取授权，再看当前报告与历史报告，清除操作独立放在最后。                           |

宽窗概览横幅最小高 166 px，上下各留 22 px、左右各留 30 px。文字在左，书桌插画在右，占宽 37%。书架汇总将睡猫置于标题和两列指标之间。两处插画都等比完整显示。

### 响应变化

以下宽度从宽到窄依次生效。官网按 rem，PC 按 px。本规范覆盖官网与 React PC 的宽窄版式。独立 H5 沿用[跨端设计细则](docs/design-system.md)。

| 断点        | 主要变化                                                                             |
| ----------- | ------------------------------------------------------------------------------------ |
| 官网 ≤68rem | 版心改为 93%，缩小书封和操作间距。                                                   |
| 官网 ≤56rem | 首屏改为单列，文字居中，预览在下，书单三列。                                         |
| 官网 ≤44rem | 导航另起一行，页头随文滚动，书单两列。                                               |
| PC ≤1300    | 概览间距 12 px，常规书房面板内边距 14 px，标题 16 px。                               |
| PC ≤1200    | 报告目录收至 200 px，书目栏收至 242 px。                                             |
| PC ≤1199    | 概览两列。书架左侧占 30%，封面四列，摘录移到书籍信息下方。                           |
| PC ≤1100    | 自部署首页单列，历史与设置保留图标及可访问名称。                                     |
| PC ≤1050    | 报告索引移到上方，章节项横向滚动。摘录墙两列。                                       |
| PC <1050    | 概览恢复顶部导航，收起侧栏书目和分类。                                               |
| PC ≤970     | 阅读工作区两侧各 18 px，书架封面三列。                                               |
| PC ≤960     | 顶栏换行，取消吸顶，跨年逐日线每行六个月。                                           |
| PC ≤900     | 常规页头与正文两侧各 24 px。                                                         |
| PC ≤880     | 收起笔记书目栏，通过书名选择器切换书籍。                                             |
| PC ≤830     | 历史报告改为横向选取存档，预览置于下方。设置行的操作移到说明下方。                   |
| PC ≤760     | 概览与节律图表单列，双月对照上下排列。书架撤去左栏，全宽书目恢复四列，排行移至末尾。 |
| PC ≤540     | 仅保留书猫图形。阅读工作区两侧各 12 px，封面两列，摘录墙单列，逐日线每行三个月。     |
| PC ≤380     | 概览收起书桌插画，四项指标排成两列。                                                 |

## Elevation & Depth

把书封、摘录和纸面看作书桌上的物件，用纸色、边缘和投影拉开远近。统计和正文平铺在纸面上，摘录像一张暖色便笺。书封的装订边和下方阴影让它从纸面上浮起，打开的菜单与对话框再靠近读者一层。

- 官网预览窗投影最宽，悬停时上移 3 px。主按钮的短阴影提示可点击。书架大封面的阴影比月榜缩略图更深，左缘明暗模拟装订处。
- 概览、排行和书架容器靠 1 px 边线分组。按书翻阅只用细线分隔笔记，摘录墙将各条记录放在独立纸面。书桌、台灯和橘猫横幅共用从左至右的纸色渐变。
- 下载与保存浮层、书籍详情和反馈对话框共用 `--elevation`。模态遮罩在浅色下为 42% 暖墨，在深色下为 56% 黑。选择菜单使用中等阴影，与触发器相距 6 px。

**The 选中与层次 Rule.** 用边框、下划线或底色表示选择，保留书封原有的阴影和位置。

## Shapes

- **控件与面板**　按钮、输入框、导航、概览横幅与书房卡片共用小圆角（4 px）。书架视图的选中底内收至 2 px，日期格用 5 px。下载浮层、对话框和清除确认区用 8 px，通知用 12 px。
- **书封**　书房缩略图宽高比 7∶10，书脊侧圆角 2 px，翻页侧 4 px。书架封面宽度取所在网格单元的 80%，最多 116 px。日历封面裁切铺满日期格，上方压暗以衬托白色日号。
- **书猫**　按 [图形源](brand/symbol.svg) 的 90∶80 透明画布等比放置。深色版在耳朵和尾巴外沿加浅色轮廓。官网和 PC 各自使用 32 px 和 29 px 文楷字标。图形尺寸、组合字标和生成方式见[品牌规范](docs/design-system.md#2-品牌与标志)。

## Components

亲切但安静，按钮容易找到，控件把位置留给书和笔记。把操作放在它影响的内容旁边。读者能从按钮名称、选中状态和结果看懂下一步，就省去重复的说明。

### 入口和按钮

官网「查看示例报告」是带方向箭头的链接，最小高度 3.15rem，左右各留 1.4rem。「快速开始」用描边。两者在窄窗下同时收紧。PC 复用 [Button](web/src/components/ui/button.tsx)，常规最小高度 44 px，图标 16 px，图文间距 8 px。

| 变体     | 场景               | 反馈                                           |
| -------- | ------------------ | ---------------------------------------------- |
| 主操作   | 开始采集、保存     | 实底配专用前景色，悬停时底色不透明度降至 90%。 |
| 描边     | 重新检查、停止采集 | 纸底与控件边线，悬停时用选中底。               |
| 轻操作   | 取消、清除筛选     | 默认透明，悬停时显示浅底。                     |
| 危险确认 | 确认清除当前报告   | 先用描边按钮进入确认区，最终操作使用危险色。   |

### 导航与筛选

- 宽窗概览的四个入口左对齐，图标 17 px，图文间距 14 px。常规顶栏用文字，当前项底部有 2 px 短线。主题选择沿用三个原生单选项，16 px 图标、28 px 状态底、44 px 点击区。
- 概览、书架和阅读笔记搜索框高 44 px，宽窗最宽 370 px，左右各留 12 px。放大镜与文字间距 10 px。焦点轮廓包住图标和输入区。
- [范围和分类选择器](web/src/components/ui/select.tsx) 与相邻控件按外框高度对齐。统计范围最小高 44 px，书架分类、排序和视图切换高 36 px。标签过长时单行省略，展开后可读全名。
- 「模拟示例」是来源标识。紧贴年鉴标题，用 12 px 字和细描边，上下各留 2 px，左右各留 8 px。书架在书目数量旁标注来源。

### 概览与书架

[书房组件](web/src/components/study.tsx) 使用相同的标题行，标题在左，查看全部、换一条或翻页在右。宽窗概览面板上下各留 16 px、左右各留 19 px。书架主栏面板上、左右、下分别留 18、24、22 px。

- 日历从周一开始排七列。示例按当天首本书显示封面，个人报告按可用日记录显示分钟数。月份箭头与时长柱联动当月摘要、日历和排行。最近笔记和划线回顾取报告范围内的记录。
- 封面和排行切换单书回顾，书名或列表行打开详情。悬停书封显示 2 px 进度色外框，选中后保留主色书名与外框。键盘焦点显示 3 px 双线，外偏 4 px。缺图时用竖排书名替代大封面。

### 深度报告与阅读笔记

- [章节索引](web/src/components/deep-report.tsx) 用图标和文字标出时间、偏好、书架与笔记。当前模块在目录中用选中底，在阅读区上方显示章节和模块名。展开的目录与内容各自可滚动。
- 节律页用台灯横幅展示统计量。双月对照的月份、指标、逐日时长和书榜自上而下对齐。分类图与旁边的时长表使用相同颜色，选中一类后在下方显示当前书架的关联条目。
- [笔记](web/src/components/notebook.tsx) 在页标题旁切换按书翻阅和摘录墙。划线配荧光笔图标和引文色，想法配笔形图标和辅助蓝色。摘录卡片最多四行，展开后显示完整正文、关联划线、章节与日期。

### 报告与操作反馈

- [深度报告](web/src/components/report-module.tsx) 在图表下用原生展开区容纳明细和统计口径。宽表在自身区域横向滚动，保留单位和日期。跨年逐日线在每行起点和一月标明年份。
- [工作区](web/src/pages/workspace.tsx) 的下载面板支持 Escape 收起并把焦点还给触发器。书籍详情最大宽 560 px，反馈框最大宽 640 px，两者内边距 24 px，视口两侧至少留 16 px。
- [连接设置](web/src/pages/settings.tsx) 用细线分行，检查操作紧邻配置状态。清除当前报告和删除历史存档共用确认弹窗，前者说明保留范围，后者列出日期和保存时间。
- [历史报告](web/src/components/archive-library.tsx)用书架的单选控件切换视图。预览突出当前选中行和峰值，藏架按年、月、周和跨年筛选。
- 官网焦点线宽 2 px，外偏 3 px。PC 外偏 4 px，工具栏内收至 2 px。Button 禁用时不透明度为 50%。导航与主题反馈约 150 ms，官网预览位移 220 ms，图表入场 250 ms。减少动态效果时取消预览位移、PC 相关过渡与图表入场。

## Do's and Don'ts

### Do

- **Do** 让读者从一个月份找到当月的书，从一本书回到当时的笔记。
- **Do** 将统计周期、数值与单位摆在一起。当前书架和累计笔记各自标清范围。
- **Do** 保留搜索条件、空结果和清除入口，让读者可以原地调整筛选。

### Don't

- **Don't** 用月榜推测某天读了哪本书，或把缺失值补成零。
- **Don't** 把摘录的行数限制套在笔记正文上。
- **Don't** 给每段统计都加卡片和阴影，或用重复说明占用原文的位置。
