import { buildInsights } from './insights'
import {
  emptyModules,
  getRange,
  group,
  longestStreak,
  naturalDays,
  preferenceScope,
  shanghaiDate,
  wordFrequency,
  bookCategory,
  duration,
} from './report'
import type { Book, Datum, Note, RangeKey, ReadingReport } from './report'

import publicBooks from './demo-books.json'
import { readingYears } from './demo-diary'

export function createDemo(key: RangeKey = 'recent', now?: Date): ReadingReport {
  return createDemoDiary(key, now).report
}

export function createDemoDiary(
  key: RangeKey = 'recent',
  now = key === '2025' ? new Date('2025-12-31T12:00:00Z') : new Date(),
) {
  const range = getRange(key, now)
  const today = shanghaiDate(now)
  const currentYear = Number(today.slice(0, 4))
  // 公开年鉴停在阅读记录的第二年，滚动报告还包含下一年的续读。
  const firstYear = currentYear === 2025 ? 2024 : currentYear - readingYears.length + 1
  if (key === 'overall') range.start = `${firstYear}-01-01`
  const books: Book[] = publicBooks.map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    cover: book.cover,
    ...bookCategory(book.category),
    publisher: book.publisher,
    description: book.description,
    archive: book.archive,
    kind: 'book',
    progress: 0,
    finished: false,
    secret: book.secret ?? false,
  }))
  books.push({
    id: 'demo-imported',
    title: '山间手记',
    author: '小林',
    ...bookCategory(),
    kind: 'book',
    progress: 0,
    finished: false,
    secret: true,
  })
  const booksById = new Map(books.map((book) => [book.id, book]))
  const notes: Note[] = []
  const booksByDay = new Map<string, string[]>()
  const daily = new Map<string, number>()
  const hourly = Array<number>(24).fill(0)
  const bookTimes = new Map<string, number>()
  const monthlyTimes = new Map<string, Map<string, number>>()
  const preferenceTimes = new Map<string, number>()
  const finishedOn: string[] = []
  const preferenceStart = key === 'recent' ? `${currentYear}-01-01` : range.start
  for (const [offset, sessions] of readingYears.entries()) {
    for (const [day, id, start, minutes, progress, highlight, thought] of sessions) {
      const date = `${firstYear + offset}-${day}`
      if (date > today) break
      const book = booksById.get(id)!
      book.updatedAt = date
      book.progress = progress
      if (progress === 100 && !book.finished) {
        book.finished = true
        finishedOn.push(date)
      }
      const text = thought ?? highlight
      if (text) {
        notes.push({
          id: `${id}-${date}-${start}`,
          bookId: id,
          title: book.title,
          author: book.author,
          date,
          type: thought ? 'thought' : 'highlight',
          text,
          abstract: thought ? highlight : undefined,
          demoText: true,
        })
      }

      const seconds = minutes * 60
      if (date >= preferenceStart && date <= range.end)
        preferenceTimes.set(id, (preferenceTimes.get(id) ?? 0) + seconds)
      if (date < range.start || date > range.end) continue
      const entries = booksByDay.get(date) ?? []
      entries.push(id)
      booksByDay.set(date, entries)
      daily.set(date, (daily.get(date) ?? 0) + seconds)
      bookTimes.set(id, (bookTimes.get(id) ?? 0) + seconds)
      const month = date.slice(0, 7)
      if (!monthlyTimes.has(month)) monthlyTimes.set(month, new Map())
      const monthTimes = monthlyTimes.get(month)!
      monthTimes.set(id, (monthTimes.get(id) ?? 0) + seconds)

      // 时段图从早上 6 点开始，跨整点的阅读分到各自的小时。
      const [hour, minute] = start.split(':').map(Number)
      for (let elapsed = 0; elapsed < minutes; elapsed++) {
        hourly[(hour + 18 + Math.floor((minute + elapsed) / 60)) % 24] += 60
      }
    }
  }
  const scoped: Datum[] = []
  const end = Date.parse(range.end)
  for (let stamp = Date.parse(range.start); stamp <= end; stamp += 86400000) {
    const label = new Date(stamp).toISOString().slice(0, 10)
    scoped.push({ label, value: daily.get(label) ?? 0 })
  }
  const inRangeNotes = notes.filter((n) => n.date! >= range.start && n.date! <= range.end)
  books.forEach((book) => {
    book.seconds = bookTimes.get(book.id) ?? 0
    book.noteCount = notes.filter((n) => n.bookId === book.id).length
  })
  const seconds = scoped.reduce((a, d) => a + d.value, 0)
  const readDays = scoped.filter((d) => d.value >= 60).length
  const singlePeriod = ['weekly', 'monthly', 'overall'].includes(key)
  const bucket = (date: string) => (singlePeriod ? range.label : date.slice(0, 7))
  const monthly = group(scoped.map((d) => ({ label: bucket(d.label), value: d.value / 3600 })))
  const monthlyDays = group(
    scoped.map((d) => ({ label: bucket(d.label), value: d.value >= 60 ? 1 : 0 })),
  )
  const prefScope = preferenceScope(range)
  const preferenceBooks = books
    .filter((b) => preferenceTimes.has(b.id))
    .map((b) => ({
      ...b,
      seconds: preferenceTimes.get(b.id) ?? 0,
    }))
  const categoryHours = group(
    preferenceBooks.map((b) => ({ label: b.category, value: b.seconds / 3600 })),
  )
  const modules = emptyModules(range)
  const set = (id: number, data: Datum[], description: string, scope?: string) => {
    Object.assign(modules[id - 1], {
      data,
      description,
      status: data.length ? 'ready' : 'empty',
      coverage: { expected: data.length, loaded: data.length, failed: 0, complete: true },
      ...(scope ? { scope } : {}),
    })
  }
  set(
    1,
    [
      { label: '阅读时长', value: seconds / 3600, unit: '小时' },
      { label: '阅读天数', value: readDays, unit: '天' },
    ],
    '原创示例，根据逐日记录汇总。',
  )
  set(
    2,
    monthly,
    ['weekly', 'monthly'].includes(key)
      ? '所选周期的阅读时长。'
      : '每月的阅读时长；点击月份可查看对应笔记。',
  )
  set(3, monthlyDays, '每天阅读满 1 分钟计为一个有效阅读日。')
  set(
    4,
    group(
      scoped
        .filter((d) => d.value >= 60)
        .map((d) => ({
          label:
            d.value < 1800
              ? '不足 30 分钟'
              : d.value < 3600
                ? '30–60 分钟'
                : d.value < 10800
                  ? '1–3 小时'
                  : '3 小时以上',
          value: 1,
        })),
    ),
    '只统计有效阅读日。',
  )
  set(
    5,
    scoped.map((d) => ({ ...d, value: d.value / 60 })),
    '每格代表一天，按周排列；有阅读的日期按时长高亮，浅色为未阅读或统计范围外的日期。',
  )
  let cumulative = 0
  set(
    6,
    monthly.map((d) => ({ label: d.label, value: (cumulative += d.value) })),
    '从所选周期的第一天开始累积。',
  )
  set(7, [], '读过按书去重，读完按首次读完日期统计。')
  modules[6].periods = monthly
    .map((month) => {
      const days = scoped.filter((day) => bucket(day.label) === month.label)
      const start = days[0]?.label ?? range.start,
        end = days.at(-1)?.label ?? range.end
      return {
        label: month.label,
        start,
        end,
        seconds: days.reduce((sum, day) => sum + day.value, 0),
        readDays: days.filter((day) => day.value >= 60).length,
        stats: [
          {
            name: '读过',
            text: `${singlePeriod ? bookTimes.size : (monthlyTimes.get(month.label)?.size ?? 0)} 本`,
          },
          {
            name: '读完',
            text: `${finishedOn.filter((date) => date >= start && date <= end).length} 本`,
          },
          {
            name: '笔记',
            text: `${inRangeNotes.filter((note) => note.date! >= start && note.date! <= end).length} 条`,
          },
        ],
      }
    })
    .reverse()
  modules[6].status = modules[6].periods.length ? 'ready' : 'empty'
  modules[6].coverage = {
    expected: monthly.length,
    loaded: monthly.length,
    failed: 0,
    complete: true,
  }
  if (['weekly', 'monthly'].includes(key)) {
    modules[1].title = '周期阅读时长'
    modules[2].title = '周期阅读天数'
  }
  if (key === 'overall') {
    for (const id of [2, 3, 6]) {
      modules[id - 1].data = []
      modules[id - 1].status = 'unavailable'
      modules[id - 1].description = '全部历史仅展示汇总，请选择自然年或最近 24 个月查看周期明细。'
    }
  }
  set(
    8,
    group(scoped.map((d) => ({ label: d.label.slice(0, 4), value: d.value / 3600 }))),
    '仅比较所选范围中的年度片段，当前年不是完整年。',
  )
  set(
    9,
    preferenceBooks
      .filter((b) => b.seconds >= 300)
      .map((b) => ({ label: b.title, value: b.seconds / 3600 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10),
    '所示周期单书排行，不将多期 Top 列表相加。',
    `${prefScope} · 前 10 本`,
  )
  set(
    10,
    categoryHours.map((d) => ({
      label: d.label,
      value: (d.value / Math.max(...categoryHours.map((c) => c.value), 1)) * 100,
    })),
    '相对最高分类的权重，不是百分比。',
    prefScope,
  )
  set(11, categoryHours, '', prefScope)
  set(12, categoryHours, '面积表示分类时长。', prefScope)
  set(
    13,
    group(preferenceBooks.filter((b) => b.seconds).map((b) => ({ label: b.author, value: 1 })))
      .map((author) => ({
        ...author,
        readTime: duration(
          preferenceBooks
            .filter((b) => b.author === author.label)
            .reduce((sum, b) => sum + b.seconds, 0),
        ),
      }))
      .sort((a, b) => b.value - a.value),
    '本数与时长来自模拟阅读记录。',
    prefScope,
  )
  set(14, [], '示例未提供出版社偏好统计。', prefScope)
  const listen = books.filter((b) => b.kind === 'audio').reduce((a, b) => a + (b.seconds ?? 0), 0)
  set(
    15,
    [
      { label: '文字阅读', value: (seconds - listen) / 3600 },
      { label: '听书', value: listen / 3600 },
    ],
    '',
  )
  set(
    16,
    group(books.map((b) => ({ label: b.kind === 'audio' ? '有声书' : '电子书', value: 1 }))),
    '文章收藏仅按一个入口计算。',
  )
  set(17, group(books.map((b) => ({ label: b.category, value: 1 }))), '')
  set(
    18,
    group(
      books.map((b) => ({
        label: b.finished ? '已读完' : b.kind === 'audio' ? '有声内容 · 进度另计' : '未读完',
        value: 1,
      })),
    ),
    '有声内容完结状态不等于用户读完。',
  )
  set(19, group(books.map((b) => ({ label: b.secret ? '私密阅读' : '公开阅读', value: 1 }))), '')
  set(
    20,
    group(books.flatMap((b) => (b.archive ? [{ label: b.archive, value: 1 }] : []))),
    '书单可重叠；这里是示例书单。',
  )
  set(
    21,
    books
      .filter((b) => b.updatedAt)
      .sort((a, b) => b.updatedAt!.localeCompare(a.updatedAt!))
      .map((b) => ({ label: `${b.title} · ${b.updatedAt}`, value: 1 })),
    '每本书最近一次活动，不代表完整阅读历史。',
  )
  set(
    22,
    books.filter((b) => b.noteCount).map((b) => ({ label: b.title, value: b.noteCount! })),
    '累计笔记，包含划线、想法与书签；示例没有书签。',
    '累计笔记',
  )
  set(
    23,
    group(notes.map((n) => ({ label: n.type === 'highlight' ? '划线' : '想法', value: 1 }))),
    '累计笔记类型；示例书签为 0。',
    '累计笔记',
  )
  set(
    24,
    books.map((b) => ({ label: b.title, value: b.noteCount!, secondary: b.progress })),
    '横轴为 0–100% 阅读进度，纵轴为累计笔记条数。',
    '当前进度 × 累计笔记',
  )
  set(
    25,
    wordFrequency(inRangeNotes),
    '使用中文分词、停用词过滤与词频；仅供回顾，不作为人格或兴趣判断。',
  )
  set(
    26,
    group(inRangeNotes.map((n) => ({ label: n.date!.slice(0, 7), value: 1 }))),
    '区间内已读取内容的创建时间。',
  )
  set(
    27,
    group(
      inRangeNotes
        .filter((n) => n.type === 'highlight')
        .map((n) => ({
          label:
            [...n.text].length < 50
              ? '50 字以内'
              : [...n.text].length < 100
                ? '50–99 字'
                : '100 字以上',
          value: 1,
        })),
    ),
    '按 Unicode 字符计数，不含想法。',
  )
  const selections = inRangeNotes
    .filter((n) => n.type === 'highlight')
    .slice(-20)
    .reverse()
  const output: ReadingReport = {
    meta: {
      version: 1,
      sampleReport: true,
      source: 'sample',
      generatedAt: now.toISOString(),
      timezone: 'Asia/Shanghai',
    },
    range,
    summary: {
      seconds,
      readDays,
      naturalDays: naturalDays(range),
      shelfCount: books.length,
      noteCount: notes.length,
    },
    modules,
    books,
    notes: inRangeNotes.reverse(),
    portrait: {
      title: `${range.label}阅读记录`,
      text: `读过 ${bookTimes.size} 本书，留下 ${inRangeNotes.length} 条笔记，最长连续阅读 ${longestStreak(scoped)} 天。`,
      evidence: [
        `${range.start} 至 ${range.end}`,
        `有效阅读 ${readDays} 天`,
        `最长连续 ${longestStreak(scoped)} 天`,
        '由阅纹根据指标归纳 · 原创示例',
      ],
      quote: selections[0] ?? null,
      selections,
    },
    coverage: { expected: notes.length, loaded: notes.length, failed: 0, complete: true },
    issues: [
      `出版书目来自微信读书。阅读记录为模拟数据，笔记为原创演示文本。书架快照日期：${today}。`,
    ],
  }
  output.insights = buildInsights(output, {
    daily: scoped,
    hourly,
    hourlyScope: `${range.start} — ${range.end} · 模拟时段`,
    bookTimes,
    monthlyBooks: Object.fromEntries(
      [...monthlyTimes].map(([month, times]) => [
        month,
        [...times]
          .filter(([, seconds]) => seconds >= 300)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([id, seconds]) => ({ title: booksById.get(id)!.title, seconds })),
      ]),
    ),
    loadedBooks: new Set(books.map((b) => b.id)),
  })
  return { report: output, booksByDay }
}
