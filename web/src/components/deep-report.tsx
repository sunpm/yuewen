import { type Insights, periodDifference } from '@shared/insights'
import { type ReportModule as Module, periodCells } from '@shared/report'
import {
  ArrowLeftRight,
  ChartPie,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Library,
  NotebookPen,
  Quote,
  Table2,
  X,
} from 'lucide-react'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { ReportPage } from '@/lib/view-memory'
import { MonthDetail, NoteDensity, TimeInsights } from './report-insights'
import { DataTable, type MonthPath, number, ReportModule } from './report-module'
import { categoryPalette, ReportChart } from './report-visual'
import { BookCover, MonthRanking, readingTime, type Study, shortTitle } from './study'

type Month = Insights['months'][number]
type Props = {
  study: Study
  page: ReportPage
  onPage: (page: ReportPage) => void
  monthPath: MonthPath
  compared?: [string, string]
  onCompare: (months: [string, string]) => void
  expanded: number[]
  onExpand: (id: number, value: boolean) => void
}

const chapters = [
  ['时间', Clock3],
  ['偏好', ChartPie],
  ['书架', Library],
  ['笔记', NotebookPen],
] as const
const monthLabel = (key: string, crossYear: boolean) =>
  crossYear ? key : `${Number(key.slice(5))} 月`
function DetailDialog({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog
      className="book-dialog report-detail"
      ref={dialog}
      aria-label={title}
      closedby="any"
      onClose={close}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" aria-label="关闭" onClick={() => dialog.current?.close()}>
          <X size={18} />
        </button>
      </header>
      {children}
    </dialog>
  )
}

function MonthDialog({
  study,
  monthPath,
  month,
  close,
}: Pick<Props, 'study' | 'monthPath'> & { month: string; close: () => void }) {
  return (
    <DetailDialog title="月度明细" close={close}>
      <MonthDetail report={study.report} month={month} canDownload={false} />
      <div className="month-rank">
        <MonthRanking study={study} month={month} />
      </div>
      <Link className="text-link" to={monthPath(month)}>
        当月笔记
        <ChevronRight size={16} />
      </Link>
    </DetailDialog>
  )
}

function Rhythm({ study, monthPath }: { study: Study; monthPath: MonthPath }) {
  const { report } = study
  const { modules, summary, insights, range } = report
  const [metric, setMetric] = useState(2)
  const [detail, setDetail] = useState<Module>()
  const [month, setMonth] = useState<string>()
  const calendar = modules.find((m) => m.kind === 'heatmap')
  const allTime = range.key === 'overall'
  const short = range.key === 'weekly' || range.key === 'monthly'
  const trends = modules.filter((m) => [2, 3, 6].includes(m.id))
  const trend = allTime ? modules.find((m) => m.id === 8) : trends.find((m) => m.id === metric)
  const metrics = insights?.metrics ?? []
  const totals = [
    ['阅读时长', summary.seconds == null ? '—' : number(summary.seconds / 3600), '小时'],
    ['阅读天数', number(summary.readDays), '天'],
    ...metrics
      .filter((m) => m.label !== '自然日均阅读时长')
      .map((m) => [m.label, number(m.value), m.unit === '分钟／阅读日' ? '分钟' : m.unit]),
  ]
  const hourly = useMemo(() => {
    const hours = insights?.hourly
    if (!hours?.data.length || !trend) return
    return {
      ...trend,
      kind: 'bar' as const,
      title: '日内阅读时段',
      unit: '小时',
      data: [...hours.data].sort(
        (a, b) => Number.parseInt(a.label, 10) - Number.parseInt(b.label, 10),
      ),
      scope: hours.scope,
      description: '',
    }
  }, [insights, trend])
  const peak = hourly?.data.reduce((a, b) => (a.value > b.value ? a : b))
  const high = trend?.data.reduce((max, row) => Math.max(max, row.value), 0)
  const leaders = trend?.data
    .filter((d) => d.value === high)
    .map((d) => monthLabel(d.label, range.key === 'recent'))
  const showMonth = (label: string) => {
    const key = label.slice(0, 7)
    if (insights?.months?.some((m) => m.month === key)) setMonth(key)
  }
  const detailButton = (m: Module) => (
    <button type="button" onClick={() => setDetail(m)}>
      <Table2 size={15} />
      明细
    </button>
  )
  return (
    <div className="rhythm">
      <section className="study-summary rhythm-summary" aria-label="阅读统计">
        <dl>
          {totals.map(([label, value, unit]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <strong>{value}</strong> {unit}
              </dd>
            </div>
          ))}
        </dl>
        <img alt="" src={`${import.meta.env.BASE_URL}study/lamp.webp`} />
      </section>
      <div className="rhythm-charts">
        {trend && (
          <section className="study-panel">
            <header>
              <h2>{trend.title}</h2>
              {!allTime && !short && (
                <div className="reading-segments">
                  {trends.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      aria-pressed={m.id === metric}
                      onClick={() => setMetric(m.id)}
                    >
                      {m.id === 2 ? '时长' : m.id === 3 ? '天数' : '累计'}
                    </button>
                  ))}
                </div>
              )}
            </header>
            {trend.data.length ? (
              <>
                <small>
                  {trend.unit}
                  {trend.status === 'partial' && ' · 部分覆盖'}
                </small>
                <ReportChart module={trend} view="trend" onSelect={showMonth} />
                <div className="chart-tail">
                  <span>
                    {!short && !allTime && !!high && (
                      <>
                        {metric === 6
                          ? '本期累计'
                          : `${leaders?.join('、')}${metric === 2 ? '读得最久' : '阅读天数最多'}`}

                        <b>
                          {number(high)} {trend.unit}
                        </b>
                      </>
                    )}
                  </span>
                  {detailButton(trend)}
                </div>
              </>
            ) : (
              <p className="scope-note">{trend.coverage.reason || trend.description}</p>
            )}
          </section>
        )}
        <section className="study-panel">
          <header>
            <h2>日内阅读时段</h2>
            {hourly && detailButton(hourly)}
          </header>
          {hourly && peak ? (
            <>
              <small>小时{range.key === 'recent' && ` · ${hourly.scope}`}</small>
              <ReportChart module={hourly} view="hours" />
              <div className="chart-tail">
                {peak.value > 0 && (
                  <>
                    <span>
                      <b>
                        {Number.parseInt(peak.label, 10)}:00 – {Number.parseInt(peak.label, 10) + 1}
                        :00
                      </b>{' '}
                      读得最多
                    </span>
                    <b>{number(peak.value)} 小时</b>
                  </>
                )}
              </div>
            </>
          ) : (
            <p className="scope-note">{insights?.hourly.reason || '暂无时段记录。'}</p>
          )}
        </section>
      </div>
      {calendar && !allTime && (
        <section className="study-panel rhythm-calendar">
          <header>
            <h2>{calendar.title}</h2>
            {detailButton(calendar)}
          </header>
          {calendar.status === 'partial' && (
            <p className="scope-note">
              部分覆盖 · {calendar.coverage.reason || calendar.description}
            </p>
          )}
          {calendar.data.length ? (
            <ReportChart module={calendar} onSelect={showMonth} />
          ) : (
            <p className="scope-note">{calendar.coverage.reason || calendar.description}</p>
          )}
        </section>
      )}
      {insights && (
        <details className="method-details">
          <summary>阅读节律与计算口径</summary>
          <TimeInsights insights={insights} />
        </details>
      )}
      {detail && (
        <DetailDialog title={detail.title} close={() => setDetail(undefined)}>
          <p className="scope-note">{detail.scope}</p>
          {detail.description && <p>{detail.description}</p>}
          <DataTable module={detail} monthPath={monthPath} />
        </DetailDialog>
      )}
      {month && (
        <MonthDialog
          study={study}
          monthPath={monthPath}
          month={month}
          close={() => setMonth(undefined)}
        />
      )}
    </div>
  )
}

function MonthCompare({
  months,
  study,
  monthPath,
  compared,
  onCompare,
}: Pick<Props, 'study' | 'monthPath' | 'compared' | 'onCompare'> & { months: Month[] }) {
  const { report } = study
  const [detail, setDetail] = useState<string>()
  const latest = months[0]
  const prior = months
    .slice(1)
    .reduce((best, m) => ((m.period.seconds ?? -1) > (best.period.seconds ?? -1) ? m : best))
  const left = months.find((m) => m.month === compared?.[0]) ?? prior
  const right =
    months.find((m) => m.month === compared?.[1] && m !== left) ??
    (left === latest ? prior : latest)
  const crossYear = report.range.key === 'recent'
  const label = (key: string) => monthLabel(key, crossYear)
  const diff = periodDifference(right.period, left.period, 'seconds')
  const days = report.modules.find((m) => m.kind === 'heatmap')?.data ?? []
  const minutes = new Map(days.map((d) => [d.label, d.value]))
  const max = Math.max(60, Math.ceil(Math.max(...days.map((day) => day.value)) / 60) * 60)
  const swap = () => onCompare([right.month, left.month])
  return (
    <section className="compare">
      <div className="compare-tools">
        {diff && (
          <p>
            {label(left.month)}
            {diff.difference === 0 ? ' 与 ' : ' 比 '}
            {label(right.month)}
            {diff.difference === 0 ? (
              '阅读时长相同'
            ) : (
              <>
                {diff.difference > 0 ? '多' : '少'}读了{' '}
                <strong>{readingTime(Math.abs(diff.difference))}</strong>
              </>
            )}
          </p>
        )}
        <button type="button" onClick={swap}>
          <ArrowLeftRight size={15} />
          交换月份
        </button>
      </div>
      <div className="compare-pages">
        {[left, right].map((m, i) => {
          const { period, month } = m
          const scoped = report.notes.filter((note) => note.date?.startsWith(month))
          const quote = scoped.find((n) => n.type === 'highlight') ?? scoped[0]
          const count = new Date(
            Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0),
          ).getUTCDate()
          const last = Number(period.end.slice(-2))
          const cells = periodCells(period)
          return (
            <article className="compare-sheet" key={i === 0 ? 'left' : 'right'}>
              <header>
                <select
                  aria-label={i === 0 ? '左侧月份' : '右侧月份'}
                  value={month}
                  onChange={(e) => {
                    const value = e.target.value
                    if (value === (i ? left : right).month) swap()
                    else onCompare(i ? [left.month, value] : [value, right.month])
                  }}
                >
                  {months.map((row) => (
                    <option key={row.month} value={row.month}>
                      {label(row.month)}
                    </option>
                  ))}
                </select>
                {last < count && <small>截至 {period.end}</small>}
                <Link to={monthPath(month)}>
                  当月笔记
                  <ChevronRight size={15} />
                </Link>
              </header>
              <dl>
                {['阅读时长', '阅读天数', '读过', '笔记'].map((name, j) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{[readingTime(period.seconds), cells[1], cells[2], cells[4]][j]}</dd>
                  </div>
                ))}
              </dl>
              <h3>
                每日阅读时长 <small>分钟</small>
              </h3>
              <div className="comparison-bars">
                <div className="scale">
                  <span>{max}</span>
                  <span>{max / 2}</span>
                  <span>0</span>
                </div>
                {Array.from({ length: count }, (_, idx) => {
                  const day = idx + 1,
                    date = `${month}-${String(day).padStart(2, '0')}`
                  const value = minutes.get(date)
                  return (
                    <div
                      key={date}
                      title={
                        date +
                        ' · ' +
                        (day > last ? '范围外' : value == null ? '未取得' : `${number(value)} 分钟`)
                      }
                    >
                      {value != null ? (
                        <i style={{ height: `${(value / max) * 100}%` }} />
                      ) : (
                        day <= last && <span>—</span>
                      )}
                      {(day === 1 || day % 5 === 0) && <small>{day}</small>}
                    </div>
                  )
                })}
              </div>
              <div className="month-rank">
                <header>
                  <h3>当月阅读排行</h3>
                  <button type="button" onClick={() => setDetail(month)}>
                    月度明细
                    <ChevronRight size={15} />
                  </button>
                </header>
                <MonthRanking study={study} month={month} />
              </div>
              {quote && (
                <Link className="compare-quote" to={study.notesFor(quote.bookId, month)}>
                  <small>
                    <Quote size={14} />《{quote.title}》
                  </small>
                  <blockquote>{quote.text}</blockquote>
                </Link>
              )}
            </article>
          )
        })}
      </div>
      {detail && (
        <MonthDialog
          study={study}
          monthPath={monthPath}
          month={detail}
          close={() => setDetail(undefined)}
        />
      )}
    </section>
  )
}

function CategoryReport({
  study,
  module,
  onPage,
}: {
  study: Study
  module: Module
  onPage: Props['onPage']
}) {
  const { report, books, openBook } = study
  const [choice, setChoice] = useState('')
  const sorted = useMemo(
    () => ({ ...module, data: [...module.data].sort((a, b) => b.value - a.value) }),
    [module],
  )
  // 分类时长以小时返回，先还原为整秒再加总，避免 88.05 小时落到舍入线以下。
  const total = sorted.data.reduce((sum, d) => sum + Math.round(d.value * 3600), 0) / 3600
  const active = sorted.data.find((d) => d.label === choice) ?? sorted.data[0]
  const shelf = new Map<string, typeof books>()
  for (const book of books) {
    const rows = shelf.get(book.category) ?? []
    rows.push(book)
    shelf.set(book.category, rows)
  }
  const matches = (shelf.get(active.label) ?? []).sort(
    (a, b) => (b.seconds ?? -1) - (a.seconds ?? -1),
  )
  const [limit, setLimit] = useState(6)
  const select = (label: string) => {
    setChoice(label)
    setLimit(6)
  }
  return (
    <>
      <div className="category-view">
        <div className="category-pie">
          <ReportChart module={sorted} view="categories" onSelect={select} />
          <div>
            <strong>{number(total)}</strong>
            <small>分类合计（小时）</small>
          </div>
        </div>
        <div className="category-table">
          <div>
            <span>阅读分类</span>
            <span>时长</span>
            <span>占比</span>
            <span>书架条目</span>
          </div>
          {sorted.data.map((row, i) => (
            <button
              type="button"
              key={row.label}
              aria-pressed={active === row}
              onClick={() => select(row.label)}
            >
              <span>
                <i style={{ background: categoryPalette[i % categoryPalette.length] }} />
                {row.label}
              </span>
              <span>{number(row.value)} 小时</span>
              <span>{total ? `${number((100 * row.value) / total)}%` : '—'}</span>
              <span>
                {report.summary.shelfCount == null ? '—' : (shelf.get(row.label)?.length ?? 0)}
              </span>
            </button>
          ))}
        </div>
      </div>
      {report.summary.shelfCount != null && (
        <section className="category-books">
          <header>
            <h3>
              {active.label}
              <small>书架快照 · {matches.length} 项</small>
            </h3>
            <button type="button" onClick={() => onPage(9)}>
              单书时长排行
              <ChevronRight size={15} />
            </button>
          </header>
          <div className="shelf-covers">
            {matches.slice(0, limit).map((book) =>
              openBook(
                book,
                <>
                  <BookCover book={book} />
                  <strong>{shortTitle(book)}</strong>
                  <small>{book.seconds != null ? readingTime(book.seconds) : book.author}</small>
                </>,
                'category-book',
              ),
            )}
          </div>
          {matches.length > limit && (
            <button type="button" className="text-link" onClick={() => setLimit(limit + 12)}>
              加载更多
            </button>
          )}
        </section>
      )}
    </>
  )
}

export function DeepReport({
  study,
  page,
  onPage,
  monthPath,
  compared,
  onCompare,
  expanded,
  onExpand,
}: Props) {
  const { report, notesFor } = study
  const { modules, insights } = report
  const months = [...(insights?.months ?? [])].sort((a, b) => b.month.localeCompare(a.month))
  const groups = chapters.map(([section, Icon]) => {
    const entries: { id: ReportPage; title: string }[] = modules
      .filter((m) => m.section === section)
      .map(({ id, title }) => ({ id, title }))
    if (section === '时间') {
      if (months.length > 1) entries.unshift({ id: 'compare', title: '双月对照' })
      entries.unshift({
        id: 'rhythm',
        title: /^\d{4}$/.test(report.range.key) ? '全年节律' : '阅读节律',
      })
    }
    if (section === '笔记') {
      if (insights) entries.push({ id: 'density', title: '单书笔记密度' })
      entries.push({ id: 'selections', title: '划线精选' })
    }
    return { section, Icon, entries }
  })
  const pages = groups.flatMap((group) => group.entries)
  const current = pages.find((item) => item.id === page) ?? pages[0]
  const index = pages.indexOf(current)
  const group = groups.find((g) => g.entries.includes(current)) ?? groups[0]
  const module = modules.find((m) => m.id === current.id)
  const change = (id: ReportPage) => {
    onPage(id)
    if (window.scrollY > 0) window.scrollTo(0, 0)
  }
  return (
    <div className="report-layout">
      <fieldset className="report-index">
        <legend className="sr-only">报告章节</legend>
        {groups.map(({ section, Icon, entries }) => (
          <div key={section}>
            <button
              type="button"
              aria-expanded={group.section === section}
              onClick={() => change(section === '偏好' ? 11 : entries[0].id)}
            >
              <Icon size={17} />
              {section}
              <ChevronDown size={15} />
            </button>
            {group.section === section && (
              <div className="chapter-links">
                {entries.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    data-module={typeof item.id === 'number' ? item.id : undefined}
                    aria-current={item.id === current.id ? 'page' : undefined}
                    onClick={() => change(item.id)}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <img src={`${import.meta.env.BASE_URL}study/cat.webp`} alt="" />
      </fieldset>
      <div className="chapter-content">
        <div className="chapter-heading">
          <span>{group.section}</span>
          <ChevronRight size={15} />
          <strong>{current.title}</strong>
          <div className="steps">
            <button
              type="button"
              aria-label="上一图表"
              disabled={!index}
              onClick={() => change(pages[index - 1].id)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="下一图表"
              disabled={index === pages.length - 1}
              onClick={() => change(pages[index + 1].id)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        {current.id === 'rhythm' && <Rhythm study={study} monthPath={monthPath} />}
        {current.id === 'compare' && (
          <MonthCompare
            study={study}
            monthPath={monthPath}
            months={months}
            compared={compared}
            onCompare={onCompare}
          />
        )}
        {module && (
          <ReportModule
            key={module.id}
            module={module}
            expanded={expanded.includes(module.id)}
            onExpanded={(value) => onExpand(module.id, value)}
            scope={`${report.range.start || '起始日期未知'} — ${report.range.end}`}
            generatedAt={report.meta.generatedAt}
            monthPath={monthPath}
          >
            {module.id === 11 && module.data.length > 0 ? (
              <CategoryReport study={study} module={module} onPage={change} />
            ) : null}
          </ReportModule>
        )}
        {current.id === 'density' && insights && <NoteDensity insights={insights} />}
        {current.id === 'selections' && (
          <section className="selection-section" aria-label="划线精选">
            {report.portrait.selections.slice(0, 20).map((note) => (
              <article className="note-item" key={note.id}>
                <p className="note-meta">
                  {note.type === 'thought' ? '想法' : '划线'}
                  {note.demoText && ' · 演示文本'}
                </p>
                <blockquote className={note.type === 'highlight' ? 'highlight-text' : ''}>
                  {note.text}
                </blockquote>
                {note.abstract && (
                  <div className="note-abstract">
                    <span>关联划线</span>
                    <p>{note.abstract}</p>
                  </div>
                )}
                <p className="note-source">
                  {[`《${note.title}》`, note.author, note.chapter, note.date]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <Link className="text-link" to={notesFor(note.bookId)}>
                  查看这本书的笔记
                </Link>
              </article>
            ))}
            {!report.portrait.selections.length && (
              <p className="muted-copy">尚未取得可展示的精选正文。</p>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
