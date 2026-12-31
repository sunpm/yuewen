const main = document.querySelector('main')
const year = document.querySelector('#year')
const theme = document.querySelector('#theme')
const dialog = document.querySelector('dialog')
const systemDark = matchMedia('(prefers-color-scheme: dark)')
let mode = 'A'
let selected = 11
let metric = 'seconds'
let report = window.overviewSamples[year.value]

function paintTheme() {
  const dark = theme.value === 'auto' ? systemDark.matches : theme.value === 'dark'
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('.brand img').src =
    `../../../web/public/brand/logo-mark-${dark ? 'dark' : 'light'}.svg`
}
theme.onchange = paintTheme
systemDark.addEventListener('change', paintTheme)
paintTheme()

const hours = (seconds) => (seconds / 3600).toFixed(1)
const destination = (view) => `https://read.sunpm.me/me/?range=${year.value}&view=${view}`
const notesFor = (month) => report.notes.filter((note) => note.date.startsWith(month.month))
const monthLabel = (index) => `${index + 1} 月`
const monthLink = (month) =>
  `<a target="_blank" href="${destination('notes')}&month=${month.month}">查看当月笔记（${notesFor(month).length}）</a>`

function cover(book) {
  return book.cover
    ? `<img src="${book.cover}" alt="">`
    : `<span class="blank" aria-hidden="true">${book.title.split('：')[0]}</span>`
}
function bookRow(entries) {
  return `<div class="books">${entries
    .map(([index, seconds]) => {
      const book = report.books[index]
      return `<button data-book="${index}">${cover(book)}<strong>${book.title}</strong><small>${seconds == null ? book.author : hours(seconds) + ' 小时'}</small></button>`
    })
    .join('')}</div>`
}
function passage(note) {
  const book = report.books.find((item) => item.id === note.bookId)
  const linkLabel = mode === 'B' ? '查看这本书的笔记' : `《${book.title}》 · ${book.author}`
  return `<figure><figcaption>${note.date}\u3000${note.type === 'highlight' ? '划线' : '想法'}</figcaption>
    <blockquote>${note.text}</blockquote>
    <a target="_blank" href="${destination('notes')}&book=${note.bookId}">${linkLabel}</a></figure>`
}
function comparison() {
  const change = report.change
  return `<button class="change" data-month="${Number(change.month.slice(-2)) - 1}">最近两个完整月\u3000${change.context}<strong>${change.result}</strong></button>`
}
function totals() {
  return `<div class="totals"><span>阅读与收听 <b>${hours(report.summary.seconds)}</b> 小时</span><span>有效阅读 <b>${report.summary.readDays}</b> 天</span></div>`
}
function source() {
  return `<p class="source">${year.value}-01-01 — ${year.value}-12-31\u3000模拟示例 · 笔记为原创演示文本，非书中原文</p>`
}
function recent() {
  const books = report.books
    .map((book, index) => [index])
    .sort(([a], [b]) => report.books[b].updatedAt.localeCompare(report.books[a].updatedAt))
  return `<section class="recent"><div class="line"><h2>最近阅读</h2><a target="_blank" href="${destination('shelf')}">当前书架 · ${report.summary.shelfCount} 项</a></div>${bookRow(books.slice(0, 4))}</section>`
}
function details() {
  return `<details><summary>逐月数据与统计口径</summary>
    <p>每天阅读与收听满 1 分钟计为一个有效阅读日。时长按秒汇总后取一位小数，月差按原始秒数计算。${year.value === '2025' ? '示例生成于 12 月 31 日，当日尚未结束，完整月比较截至 11 月。' : ''}</p>
    <table><thead><tr><th>月份</th><th>阅读与收听</th><th>有效阅读</th><th>笔记</th></tr></thead><tbody>
    ${report.months.map((m, i) => `<tr><th><a target="_blank" href="${destination('notes')}&month=${m.month}">${monthLabel(i)}</a></th><td>${hours(m.seconds)} 小时</td><td>${m.days} 天</td><td>${notesFor(m).length} 条</td></tr>`).join('')}
    </tbody></table></details>`
}
function yearbook(month, notes) {
  return `<div class="mast"><div><h1>${year.value} 阅读年鉴</h1>${source()}</div>${totals()}</div>
    <section class="rhythm">
    <div class="line"><h2>每日阅读时长</h2><small>每条竖线代表一天（0–120 分钟）\u3000数字为月合计（小时）</small></div>
    <div class="plot">${report.months
      .map(
        (
          m,
          i,
        ) => `<button data-month="${i}" aria-pressed="${selected === i}" title="${monthLabel(i)} · ${hours(m.seconds)} 小时 · ${m.days} 天">
      <strong>${hours(m.seconds)}</strong>
      <span class="days" aria-hidden="true">${m.daily.map((s, d) => `<i title="${i + 1} 月 ${d + 1} 日 · ${Math.round(s / 60)} 分钟" style="height:${s / 72}%"></i>`).join('')}</span>
      <span>${monthLabel(i)}</span></button>`,
      )
      .join('')}</div>
    <div class="line foot">${comparison()}${details()}</div></section>
    <section class="spread"><div><div class="line"><h2>${monthLabel(selected)}阅读时长排行</h2><small>全月 ${hours(month.seconds)} 小时 · ${month.days} 天</small></div>
    ${bookRow(month.books)}</div>
    <div><div class="line"><h2>划线回顾</h2>${monthLink(month)}</div>${passage(notes.find((n) => n.type === 'highlight'))}</div></section>`
}
function archive(month, notes) {
  const note = notes.find((n) => n.type === 'highlight')
  const index = report.books.findIndex((b) => b.id === note.bookId)
  const book = report.books[index]
  return `<div class="archive"><aside><h1>${year.value} 阅读档案</h1>${totals()}
    <div class="index">${report.months
      .map(
        (m, i) =>
          `<button data-month="${i}" aria-pressed="${selected === i}"><span>${monthLabel(i)}</span><span class="track"><i style="width:${m.seconds / 1080}%"></i></span>${hours(m.seconds)} 小时</button>`,
      )
      .reverse()
      .join('')}</div>
    ${details()}</aside>
    <article><div class="line"><h2>${monthLabel(selected)}</h2><span>${month.days} 个阅读日\u3000${monthLink(month)}</span></div>
    ${source()}
    <div class="folio"><button data-book="${index}" aria-label="${book.title}">${cover(book)}</button><div><h3>${book.title}</h3><p>${book.author}</p>${passage(note)}</div></div>
    <div class="line"><h2>当月阅读时长排行</h2></div>
    ${bookRow(month.books)}${comparison()}</article></div>`
}
function tool(month, notes) {
  return `<div class="mast"><div><h1>阅读概览</h1>${source()}</div>${totals()}</div>
    <div class="workspace"><section><div class="line"><h2>逐月对照</h2>
    <div class="sort"><button data-metric="seconds" aria-pressed="${metric === 'seconds'}">时长</button><button data-metric="days" aria-pressed="${metric === 'days'}">天数</button></div></div>
    <div class="row labels"><span>月份</span><span>${metric === 'seconds' ? '阅读与收听' : '有效阅读日'}</span><span>小时</span><span>天数</span><span>笔记</span></div>
    ${report.months.map((m, i) => `<button class="row" data-month="${i}" aria-pressed="${selected === i}"><span>${monthLabel(i)}</span><span class="track"><i style="width:${metric === 'seconds' ? m.seconds / 1080 : (m.days / 31) * 100}%"></i></span><span>${hours(m.seconds)}</span><span>${m.days}</span><span>${notesFor(m).length}</span></button>`).join('')}
    ${comparison()}${details()}</section>
    <article><div class="line"><h2>${monthLabel(selected)}明细</h2>${monthLink(month)}</div>
    <h3>阅读时长排行</h3>${month.books
      .map(([index, seconds]) => {
        const book = report.books[index]
        return `<button class="entry" data-book="${index}">${cover(book)}<span>${book.title}<small>${book.author}</small></span>${hours(seconds)} 小时</button>`
      })
      .join('')}
    ${passage(notes[0])}</article></div>`
}
function render() {
  report = window.overviewSamples[year.value]
  const month = report.months[selected]
  main.className = 'wrap ' + mode
  main.innerHTML =
    { A: yearbook, B: archive, C: tool }[mode](month, notesFor(month)) +
    recent() +
    `<footer><a target="_blank" href="${destination('notes')}">当年笔记 ${report.notes.length} 条</a>累计 ${report.summary.noteCount} 条，含划线、想法和书签</footer>`
  for (const button of document.querySelectorAll('[data-mode]'))
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
  for (const link of document.querySelectorAll('[data-view]')) {
    link.href = destination(link.dataset.view)
    link.target = '_blank'
  }
}
year.onchange = render
document.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button || dialog.open) return
  const { book, month, mode: choice, metric: measure } = button.dataset
  if (book != null) {
    const item = report.books[book]
    dialog.querySelector('article').innerHTML =
      `${cover(item)}<h2 id="book-name">${item.title}</h2><p>${item.author} · 已读 ${item.progress}%</p>
      <a target="_blank" href="${destination('notes')}&book=${item.id}">查看这本书的笔记</a>`
    dialog.showModal()
    return
  }
  if (choice) {
    mode = choice
    window.scrollTo(0, 0)
  }
  if (month != null) selected = Number(month)
  if (measure) metric = measure
  render()
  if (month != null || measure) {
    const selector = measure ? `[data-metric="${measure}"]` : `[data-month="${month}"]`
    main.querySelector(selector)?.focus({ preventScroll: true })
  }
})
render()
