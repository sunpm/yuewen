import type { Book, Datum, ReadingReport } from '@shared/report'
import { ArrowLeft, ChevronLeft, ChevronRight, NotebookPen, Quote, RefreshCw } from 'lucide-react'
import { type ReactNode, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, type To } from 'react-router'
import { RailTarget } from '@/app'
import type { useReading } from '@/hooks/use-reading'
import { publicDemo } from '@/navigation'
import { type MonthPath, number } from './report-module'

export type Study = {
  report: ReadingReport
  booksByDay?: ReturnType<typeof useReading>['booksByDay']
  books: Book[]
  openBook: (book: Book, content: ReactNode, className: string, label?: string) => ReactNode
  pathFor: (view: string) => To
  notesFor: (bookId: string, withinMonth?: string) => To
}

export function booksWithTime(report: ReadingReport) {
  const times = new Map(report.insights?.density?.map((item) => [item.bookId, item.seconds]))
  return report.books.map((book) => ({
    ...book,
    seconds: book.seconds ?? times.get(book.id) ?? undefined,
  }))
}

export function readingTime(seconds?: number) {
  if (seconds == null) return '—'
  if (seconds > 0 && seconds < 60) return '不足 1 分钟'
  return seconds < 3600 ? `${Math.round(seconds / 60)} 分钟` : `${number(seconds / 3600)} 小时`
}

export function shortTitle(book: Book) {
  return book.title.split(/[（：]/)[0] || book.title
}

function author(book: Book) {
  return book.author.split('、')[0] + (book.author.includes('、') ? ' 等' : '')
}

export function BookCover({ book, imageOnly = false }: { book: Book; imageOnly?: boolean }) {
  const [failed, setFailed] = useState<string>()
  const showImage = book.cover?.startsWith('https://') && failed !== book.cover
  if (imageOnly && !showImage) return null
  return (
    <span className="book-cover" aria-hidden="true">
      {showImage ? (
        <img
          src={book.cover}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(book.cover)}
        />
      ) : (
        <>
          <strong>{shortTitle(book)}</strong>
          <span>{book.author}</span>
        </>
      )}
    </span>
  )
}

function Summary({ report, shelf = false }: { report: ReadingReport; shelf?: boolean }) {
  const { range, summary, meta } = report
  const annual = /^\d{4}$/.test(range.key)
  const read = report.books.filter((book) => book.seconds).length
  const metrics = [
    ['阅读时长', summary.seconds == null ? '—' : number(summary.seconds / 3600), '小时'],
    ['阅读天数', summary.readDays ?? '—', '天'],
    meta.sampleReport ? ['读过', read, '本'] : ['书架条目', summary.shelfCount ?? '—', '项'],
    meta.sampleReport
      ? ['笔记', report.notes.length, '条']
      : ['累计笔记', summary.noteCount ?? '—', '条'],
  ] as const
  return (
    <section
      className={shelf ? 'study-summary portrait' : 'study-summary desk'}
      aria-label="阅读核心指标"
    >
      <div className="summary-title">
        <h1>{annual ? `${range.key} 阅读年鉴` : range.label}</h1>
        {meta.sampleReport && !shelf && <span>模拟示例</span>}
      </div>
      <img src={`${import.meta.env.BASE_URL}study/${shelf ? 'cat' : 'desk'}.webp`} alt="" />
      <dl>
        {metrics.map(([name, value, unit]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <strong>{value}</strong> {unit}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function BookProgress({ book }: { book: Book }) {
  return book.progress != null && <progress aria-label="阅读进度" max={100} value={book.progress} />
}

function NoteReview({ report, notesFor }: Pick<Study, 'report' | 'notesFor'>) {
  const [index, setIndex] = useState(0)
  const highlights = report.notes.filter((note) => note.type === 'highlight')
  const items = highlights.length
    ? highlights
    : report.notes.length
      ? report.notes
      : report.portrait.selections
  const note = items.length ? items[index % items.length] : report.portrait.quote
  if (!note) return null
  return (
    <section className="study-panel clipping">
      <header>
        <h2>
          <Quote size={17} fill="currentColor" />
          {note.type === 'highlight' ? '划线回顾' : '想法回顾'}
        </h2>
        {items.length > 1 && (
          <button type="button" onClick={() => setIndex(index + 1)}>
            <RefreshCw size={14} />
            换一条
          </button>
        )}
      </header>
      <Link to={notesFor(note.bookId)}>
        <blockquote>{note.text}</blockquote>
        <small>
          <span>《{note.title}》</span>
          <time>{note.date?.slice(5)}</time>
        </small>
      </Link>
    </section>
  )
}

function Calendar({
  study,
  days,
  month,
  controls,
}: {
  study: Study
  days: Datum[]
  month: string
  controls: ReactNode
}) {
  const { booksByDay, books, openBook } = study
  const start = new Date(`${month}-01`)
  const offset = (start.getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate()
  const minutes = new Map(
    days.filter((day) => day.label.startsWith(month)).map((day) => [day.label, day.value]),
  )
  return (
    <section className="study-panel calendar">
      <header>
        <h2>阅读日历</h2>
        {controls}
      </header>
      {!minutes.size && <p className="scope-note">尚未取得完整的每日记录。</p>}
      <div className="calendar-grid">
        {[...'一二三四五六日'].map((label) => (
          <small key={label}>{label}</small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const day = i + 1
          const date = `${month}-${String(day).padStart(2, '0')}`
          const value = minutes.get(date)
          const firstBook = booksByDay?.get(date)?.[0]
          const book = firstBook ? books.find((item) => item.id === firstBook) : undefined
          const label = [date, book?.title, value != null && `${number(value)} 分钟`]
            .filter(Boolean)
            .join(' · ')
          return (
            <div
              className="calendar-day"
              key={date}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              title={label}
            >
              {book ? (
                openBook(
                  book,
                  <>
                    <BookCover book={book} />
                    <b aria-hidden="true">{day}</b>
                  </>,
                  'calendar-book',
                  label,
                )
              ) : (
                <span className={value ? 'has-minutes' : ''}>
                  {day}
                  {!!value && <small>{value < 1 ? '<1' : Math.round(value)} 分</small>}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function MonthRanking({ study, month }: { study: Study; month: string }) {
  const { report, books, openBook } = study
  const detail = report.insights?.months?.find((item) => item.month === month)
  return (
    <>
      {detail?.books?.length ? (
        <ol>
          {detail.books.slice(0, 3).map((row, i) => {
            // 月榜仅给书名，书架中有重名时不关联单书。
            const matches = books.filter((book) => book.title === row.title)
            const book = matches.length === 1 ? matches[0] : undefined
            const content = (
              <>
                <i>{i + 1}</i>
                {book && <BookCover book={book} />}
                <span className="rank-name">
                  <strong>{book ? shortTitle(book) : row.title}</strong>
                  {book && <small>{author(book)}</small>}
                </span>
                <span>{readingTime(row.seconds)}</span>
              </>
            )
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: Monthly rankings have no ids and may contain duplicate titles.
              <li key={`${month}:${i}${row.title}`}>
                {book ? (
                  openBook(book, content, 'rank-line')
                ) : (
                  <div className="rank-line">{content}</div>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="scope-note">{detail?.books ? '当月没有上榜书籍。' : '尚未取得当月书榜。'}</p>
      )}
    </>
  )
}

function MonthlyReview({
  study,
  months,
  active,
  days,
  onSelect,
  monthPath,
}: {
  study: Study
  months: Datum[]
  active: Datum
  days: Datum[]
  onSelect: (month: string) => void
  monthPath: MonthPath
}) {
  const { report, pathFor } = study
  const month = active.label
  const detail = report.insights?.months?.find((item) => item.month === month)
  const index = months.indexOf(active)
  const label = (key: string) =>
    report.range.key === 'recent'
      ? `${key.slice(0, 4)} 年 ${Number(key.slice(5))} 月`
      : `${Number(key.slice(5))} 月`
  const year = months.filter((item) => item.label.slice(0, 4) === month.slice(0, 4))
  const peak = year.reduce((best, item) => (item.value > best.value ? item : best))
  const noteCount = detail?.period.stats.find((stat) => stat.name === '笔记')?.text
  const controls = (
    <div className="steps">
      <button
        type="button"
        disabled={!index}
        aria-label="上个月"
        onClick={() => onSelect(months[index - 1].label)}
      >
        <ChevronLeft />
      </button>
      {label(month)}
      <button
        type="button"
        disabled={index === months.length - 1}
        aria-label="下个月"
        onClick={() => onSelect(months[index + 1].label)}
      >
        <ChevronRight />
      </button>
    </div>
  )
  return (
    <>
      <section className="study-panel month-rank">
        <header>
          <h2>{label(month)}阅读排行</h2>
          <Link to={monthPath(month)}>
            当月笔记
            <ChevronRight />
          </Link>
        </header>
        <MonthRanking study={study} month={month} />
      </section>
      <Calendar study={study} days={days} month={month} controls={controls} />
      <section className="study-panel study-trend">
        <header>
          <h2>月度趋势</h2>
          <Link to={pathFor('report')}>
            深度报告
            <ChevronRight />
          </Link>
        </header>
        <div className="month-summary">
          <span>{label(month)}</span>
          <span>{number(active.value)} 小时</span>
          {detail?.period.readDays != null && <span>{detail.period.readDays} 天</span>}
          {noteCount && <span>{noteCount}笔记</span>}
        </div>
        <small>阅读时长（小时）</small>
        <div className="study-bars">
          {year.map((item) => (
            <button
              type="button"
              key={item.label}
              aria-label={`${label(item.label)}，${number(item.value)} 小时`}
              aria-pressed={item === active}
              onClick={() => onSelect(item.label)}
            >
              <b>{number(item.value)}</b>
              <i style={{ height: peak.value ? `${(item.value / peak.value) * 74}%` : 0 }} />
              <span>{Number(item.label.slice(5))}</span>
            </button>
          ))}
        </div>
        {peak.value > 0 && (
          <p>
            {label(peak.label)}读得最久，共 {number(peak.value)} 小时
          </p>
        )}
      </section>
    </>
  )
}

export function StudyOverview({
  study,
  months,
  active,
  days,
  monthPath,
  onSelect,
  category,
  setCategory,
  keyword,
  results,
  clear,
}: {
  study: Study
  months: Datum[]
  active?: Datum
  days: Datum[]
  monthPath: MonthPath
  onSelect: (month: string) => void
  category: string
  setCategory: (category: string) => void
  keyword: string
  results: Book[]
  clear: () => void
}) {
  const rail = useContext(RailTarget)
  const { report, books, notesFor, pathFor, openBook } = study
  const recent = books.filter((book) => book.updatedAt)
  const inProgress = recent.find(
    (book) => !book.finished && book.progress != null && book.progress < 100,
  )
  const current = inProgress ?? recent[0]
  const categories = [...new Set(books.map((book) => book.category))]
  const filtering = keyword || category !== '全部'
  const latest = new Map<string, (typeof report.notes)[number]>()
  for (const note of report.notes) {
    if (!latest.has(note.bookId)) latest.set(note.bookId, note)
    if (latest.size === 3) break
  }
  const notes = filtering
    ? report.notes.filter(
        (note) =>
          keyword &&
          [note.text, note.title, note.abstract, note.author].some((field) =>
            field?.includes(keyword),
          ),
      )
    : [...latest.values()]
  const bookById = new Map(books.map((book) => [book.id, book]))
  const noteList = (
    <section className="study-panel study-notes">
      <header>
        <h2>{filtering ? '阅读笔记' : '最近笔记'}</h2>
        <Link to={pathFor('notes')}>
          全部
          <ChevronRight />
        </Link>
      </header>
      {notes.map((note) => {
        const book = bookById.get(note.bookId)
        return (
          <Link key={note.id} to={notesFor(note.bookId)}>
            {book && <BookCover book={book} />}
            <div>
              <p>{note.text}</p>
              <small>
                {book ? shortTitle(book) : note.title} · {note.date?.slice(5)}
              </small>
            </div>
          </Link>
        )
      })}
    </section>
  )
  const bookRow = (book: Book) =>
    openBook(
      book,
      <>
        <BookCover book={book} />
        <span>{shortTitle(book)}</span>
      </>,
      'study-row',
    )
  return (
    <>
      {rail &&
        createPortal(
          <>
            {!!recent.length && (
              <div>
                <h2>最近阅读</h2>
                {recent.slice(0, 5).map(bookRow)}
              </div>
            )}
            {!!categories.length && (
              <div>
                <h2>阅读分类</h2>
                {categories.slice(0, 6).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="study-row"
                    aria-pressed={category === name}
                    onClick={() => setCategory(name === category ? '全部' : name)}
                  >
                    <i />
                    {name}
                  </button>
                ))}
              </div>
            )}
            {publicDemo && (
              <a href="/">
                <ArrowLeft size={17} />
                返回官网
              </a>
            )}
          </>,
          rail,
        )}
      <Summary report={report} />
      {filtering ? (
        <section className="study-results">
          <header>
            <h2>{category === '全部' ? '搜索结果' : category}</h2>
            <button type="button" onClick={clear}>
              清除筛选
            </button>
          </header>
          {results.map(bookRow)}
          {!!notes.length && noteList}
          {!results.length && !notes.length && <p>没有匹配的书或笔记</p>}
        </section>
      ) : (
        <div className="study-grid">
          {current && (
            <section className="study-panel study-current">
              <header>
                <h2>{inProgress ? '最近在读' : '最近阅读'}</h2>
                <Link aria-label="查看我的书架" to={pathFor('shelf')}>
                  我的书架
                  <ChevronRight />
                </Link>
              </header>
              <div>
                {openBook(current, <BookCover book={current} />, 'current-cover')}
                <div>
                  <h3>{shortTitle(current)}</h3>
                  <small>{author(current)}</small>
                  <BookProgress book={current} />
                  <small>
                    {current.progress != null && <span>已读 {current.progress}%</span>}
                    {current.seconds != null && <span>{readingTime(current.seconds)}</span>}
                  </small>
                  <Link to={notesFor(current.id)}>
                    <NotebookPen size={15} />
                    {report.meta.sampleReport
                      ? `查看 ${report.notes.filter((note) => note.bookId === current.id).length} 条笔记`
                      : '查看笔记'}
                  </Link>
                </div>
              </div>
            </section>
          )}
          {active && (
            <MonthlyReview
              study={study}
              months={months}
              active={active}
              days={days}
              monthPath={monthPath}
              onSelect={onSelect}
            />
          )}
          <NoteReview report={report} notesFor={notesFor} />
          {!!notes.length && noteList}
        </div>
      )}
    </>
  )
}

export function StudyShelf({
  study,
  results,
  filters,
  list,
  selectedId,
  onSelect,
  archive,
}: {
  study: Study
  results: Book[]
  filters: ReactNode
  list: boolean
  selectedId?: string
  onSelect: (id: string) => void
  archive: boolean
}) {
  const { report, openBook, notesFor, booksByDay } = study
  const size = 10
  const index = Math.max(
    0,
    results.findIndex((book) => book.id === selectedId),
  )
  const start = Math.floor(index / size) * size
  const selected = results[index]
  const ranked = results
    .filter((book) => book.seconds)
    .sort((a, b) => (b.seconds ?? 0) - (a.seconds ?? 0))
  const notes = selected ? report.notes.filter((note) => note.bookId === selected.id) : []
  const excerpt = notes[0]
  const days =
    booksByDay &&
    selected &&
    [...booksByDay.values()].filter((entries) => entries.includes(selected.id)).length
  const [all, setAll] = useState(false)
  const stats =
    selected &&
    [
      selected.seconds != null && readingTime(selected.seconds),
      days != null && `${days} 天`,
      report.meta.sampleReport
        ? `${notes.length} 条笔记`
        : selected.noteCount != null && `累计 ${selected.noteCount} 条笔记`,
    ].filter(Boolean)
  return (
    <div className="study-shelf">
      <div className="shelf-aside">
        <Summary report={report} shelf />
        {!!ranked.length && (
          <section className="study-panel shelf-rank">
            <header>
              <h2>阅读时长排行</h2>
              {ranked.length > 5 && (
                <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>
                  {all ? '收起' : '全部'}
                  <ChevronRight />
                </button>
              )}
            </header>
            {ranked.slice(0, all ? undefined : 5).map((book, i) => (
              <button
                key={book.id}
                type="button"
                className="rank-line"
                onClick={() => onSelect(book.id)}
              >
                <i>{i + 1}</i>
                <BookCover book={book} />
                <span className="rank-name">
                  <span>
                    <strong>{shortTitle(book)}</strong>
                    <small>{readingTime(book.seconds)}</small>
                  </span>
                  <progress
                    max={ranked[0].seconds}
                    value={book.seconds}
                    aria-label={`${book.title}阅读时长`}
                  />
                </span>
              </button>
            ))}
          </section>
        )}
      </div>
      <div className="shelf-main">
        <section className="study-panel shelf-collection">
          <header>
            <h2>{archive ? '存档书架' : '我的书架'}</h2>
            <small role="status">
              {results.length} 项{report.meta.sampleReport && ' · 模拟示例'}
            </small>
            {filters}
            {results.length > size && (
              <div className="steps">
                <button
                  type="button"
                  aria-label="上一页"
                  disabled={!start}
                  onClick={() => onSelect(results[start - size].id)}
                >
                  <ChevronLeft />
                </button>
                <small>
                  {start / size + 1} / {Math.ceil(results.length / size)}
                </small>
                <button
                  type="button"
                  aria-label="下一页"
                  disabled={start + size >= results.length}
                  onClick={() => onSelect(results[start + size].id)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </header>
          <div className={list ? 'book-list' : 'shelf-covers'}>
            {results.slice(start, start + size).map((book) => (
              <article
                className="book-item"
                key={book.id}
                aria-current={list && book.id === selectedId ? 'true' : undefined}
              >
                {list ? (
                  <BookCover book={book} />
                ) : (
                  <button
                    type="button"
                    className="pick-cover"
                    aria-pressed={selected === book}
                    aria-label={`回顾${book.title}`}
                    onClick={() => onSelect(book.id)}
                  >
                    <BookCover book={book} />
                  </button>
                )}
                <div className="book-copy">
                  <h3>{openBook(book, list ? book.title : shortTitle(book), 'book-trigger')}</h3>
                  {list && (
                    <>
                      <p>{book.author}</p>
                      <span>
                        {book.category} ·{' '}
                        {book.progress == null ? '进度未获取' : `已读 ${book.progress}%`}
                      </span>
                    </>
                  )}
                  {book.seconds != null ? (
                    <small>{readingTime(book.seconds)}</small>
                  ) : (
                    !list && <small>{book.author}</small>
                  )}
                </div>
              </article>
            ))}
          </div>
          {!results.length && (
            <p className="empty-state">
              {study.books.length ? '没有找到匹配的书籍，请调整或清除筛选。' : '书架暂无书籍。'}
            </p>
          )}
        </section>
        {selected && !list && (
          <section className="study-panel shelf-review">
            <header>
              <h2>单书回顾</h2>
              <Link to={notesFor(selected.id)}>
                全部笔记
                <ChevronRight />
              </Link>
            </header>
            <div className="review-body">
              {openBook(selected, <BookCover book={selected} />, 'review-cover')}
              <div>
                <h3>{selected.title}</h3>
                <small>{selected.author}</small>
                {stats && !!stats.length && <p>{stats.join('　·　')}</p>}
                <BookProgress book={selected} />
                {selected.progress != null && <small>当前进度 {selected.progress}%</small>}
              </div>
              {excerpt && (
                <Link className="clipping" to={notesFor(selected.id)}>
                  <small>
                    {excerpt.date}　{excerpt.type === 'highlight' ? '划线' : '想法'}
                  </small>
                  <blockquote>{excerpt.text}</blockquote>
                </Link>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
