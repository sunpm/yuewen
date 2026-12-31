import type { ArchiveSummary } from '@shared/archive'
import type { ReadingRange, ReadingReport } from '@shared/report'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  FileText,
  Library,
  NotebookText,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { archiveQuery, message } from '@/lib/business'
import { number } from './report-module'
import { BookCover, booksWithTime, readingTime, shortTitle } from './study'
import { Button } from './ui/button'

type Props = {
  items: ArchiveSummary[]
  limit: number
  context: string
  busy: boolean
  onDelete: (saved: ArchiveSummary) => void
}

const savedTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  dateStyle: 'short',
  timeStyle: 'short',
})

function volume(range: ReadingRange) {
  const { key, start, end, label } = range
  const day = (s: string) => `${Number(s.slice(5, 7))} 月 ${Number(s.slice(-2))} 日`
  switch (key) {
    case 'weekly':
      return {
        kind: '周报',
        title: `${day(start)} – ${start.slice(0, 7) === end.slice(0, 7) ? `${Number(end.slice(-2))} 日` : day(end)}`,
        mark: start.slice(5).replace('-', '.'),
        name: '阅读周报',
      }
    case 'monthly':
      return {
        kind: '月报',
        title: `${end.slice(0, 4)} 年 ${Number(end.slice(5, 7))} 月`,
        mark: `${Number(end.slice(5, 7))} 月`,
        name: '阅读月报',
      }
    case 'recent':
      return { kind: '跨年', title: label, mark: '24 个月', name: '阅读合辑' }
    case 'overall':
      return { kind: '跨年', title: label, mark: '全卷', name: '阅读合辑' }
    default:
      return { kind: '年报', title: label, mark: key, name: '阅读年鉴' }
  }
}

function Jacket({ saved }: { saved: ArchiveSummary }) {
  const { mark, name, kind } = volume(saved.range)
  const month = Number(saved.range.end.slice(5, 7))
  const cloth =
    kind === '年报'
      ? Number(mark) % 2
        ? '#91402e'
        : '#4e655b'
      : kind === '月报'
        ? month % 3
          ? '#9e4d39'
          : '#395169'
        : kind === '周报'
          ? '#a66838'
          : '#58425c'
  return (
    <span className="archive-jacket" style={{ backgroundColor: cloth }} aria-hidden="true">
      <svg
        aria-hidden="true"
        viewBox="0 0 120 166"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
      >
        <path d="M19 11H112V156H19Z M40 29H89M40 79H89" opacity=".75" />
        <circle cx={kind === '月报' ? 30 : 84} cy="92" r="8" fill="currentColor" />
        <g opacity=".78" transform={kind === '月报' ? 'translate(120 0) scale(-1 1)' : undefined}>
          {Array.from({ length: 10 }, (_, i) => 112 + i * 4.2).map((y) => (
            <path key={y} d={`M-4 ${y} Q23 ${y - 24} 57 ${y} T124 ${y - 4}`} />
          ))}
        </g>
      </svg>
      <span>
        <strong>{mark}</strong>
        {name}
      </span>
    </span>
  )
}

function ArchiveStats({ report }: { report: ReadingReport }) {
  const { range, modules } = report
  const daily = range.key === 'weekly' || range.key === 'monthly'
  const yearly = range.key === 'overall'
  const trend = modules.find((m) => m.id === (daily ? 5 : yearly ? 8 : 2))
  const data = trend?.data ?? []
  const max = Math.max(0, ...data.map((d) => d.value))
  const books = booksWithTime(report)
    .filter((book) => book.seconds)
    .sort((a, b) => (b.seconds ?? 0) - (a.seconds ?? 0))
    .slice(0, 3)
  return (
    <>
      {trend && data.length > 0 && (
        <section className="archive-plot">
          <header className="flex justify-between">
            <h3>{daily ? '每日' : yearly ? '每年' : '每月'}阅读时长</h3>
            <small>
              {trend.status === 'partial' && '部分数据 · '}
              {trend.unit}
            </small>
          </header>
          <div className="archive-bars">
            {data.map(({ label, value }, i) => {
              const tick = daily
                ? Number(label.slice(-2))
                : yearly
                  ? label
                  : range.key === 'recent'
                    ? label.slice(2).replace('-', '/')
                    : `${Number(label.slice(5))}月`
              const peak = max > 0 && value === max
              return (
                <div key={label} title={`${label} · ${number(value)} ${trend.unit}`}>
                  {(data.length <= 12 || peak) && <b>{number(value)}</b>}
                  <i
                    className={peak ? 'peak' : ''}
                    style={{ height: max ? `${(value / max) * 78}%` : 0 }}
                  />
                  <span>{(data.length <= 12 || i % Math.ceil(data.length / 7) === 0) && tick}</span>
                </div>
              )
            })}
          </div>
        </section>
      )}
      {books.length > 0 && (
        <section className="archive-books">
          <h3>读得最久的书</h3>
          <ul>
            {books.map((book) => (
              <li key={book.id}>
                <BookCover book={book} />
                <div className="min-w-0">
                  <strong className="block truncate" title={book.title}>
                    {shortTitle(book)}
                  </strong>
                  <small>{readingTime(book.seconds)}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function Preview({ saved, context }: { saved: ArchiveSummary; context: string }) {
  const detail = useQuery(archiveQuery(context, saved.id))
  const { seconds, readDays, shelfCount } = saved.summary
  return (
    <div className="archive-inside">
      <dl>
        <div>
          <dt>阅读时长</dt>
          <dd>
            <strong>{number(seconds == null ? null : seconds / 3600)}</strong> 小时
          </dd>
        </div>
        <div>
          <dt>阅读天数</dt>
          <dd>
            <strong>{readDays ?? '—'}</strong> 天
          </dd>
        </div>
        <div>
          <dt>书架条目</dt>
          <dd>
            <strong>{shelfCount ?? '—'}</strong> 项
          </dd>
        </div>
      </dl>
      {detail.isPending ? (
        <p role="status" className="route-loading">
          正在读取历史报告…
        </p>
      ) : detail.error ? (
        <div className="flex items-center gap-4 py-4">
          <p role="alert">{message(detail.error)}</p>
          <Button variant="outline" onClick={() => void detail.refetch()}>
            重试
          </Button>
        </div>
      ) : (
        <ArchiveStats report={detail.data.report} />
      )}
    </div>
  )
}

export function ArchiveLibrary({ items, limit, context, busy, onDelete }: Props) {
  const [shelf, setShelf] = useState(false)
  const [selected, setSelected] = useState('')
  const [order, setOrder] = useState('最近保存')
  const [filter, setFilter] = useState('全部')
  const sorted = items.filter((s) => !shelf || filter === '全部' || volume(s.range).kind === filter)
  if (order === '最早保存') sorted.reverse()
  if (order === '阅读时长')
    sorted.sort((a, b) => (b.summary.seconds ?? -1) - (a.summary.seconds ?? -1))
  const active = sorted.find((s) => s.id === selected) ?? sorted[0]
  const quota = (
    <div className="archive-count">
      <span>
        已保存 <b>{items.length}</b> / {limit} 份
      </span>
      <span className="archive-marks" aria-hidden="true">
        {Array.from({ length: limit }, (_, i) => i + 1).map((n) => (
          <i key={n} className={n <= items.length ? 'bg-primary' : 'bg-border'} />
        ))}
      </span>
    </div>
  )
  const sort = (
    <select aria-label="报告排序" value={order} onChange={(e) => setOrder(e.target.value)}>
      <option>最近保存</option>
      <option>最早保存</option>
      <option>阅读时长</option>
    </select>
  )
  const partial = (s: ArchiveSummary) => s.sourceStatus !== 'completed' || !s.coverage.complete
  const notes = (s: ArchiveSummary) => (s.includeNotes ? '含笔记正文' : '未存笔记正文')
  function entry(saved: ArchiveSummary) {
    const { range, summary, includeNotes } = saved
    const { title, name } = volume(range)
    const url = `/archives/${saved.id}`
    const NoteIcon = includeNotes ? NotebookText : FileText
    const info = (
      <>
        <h2>{shelf ? <Link to={url}>{title}</Link> : title + name}</h2>
        <p>
          {range.start || '起始日期未知'} — {range.end}
        </p>
        {shelf && (
          <div className="archive-time">
            <b>{readingTime(summary.seconds ?? undefined)}</b>　·　{summary.readDays ?? '—'} 天
          </div>
        )}
        <div className="archive-flags">
          <span className={includeNotes ? 'text-[var(--brass)]' : ''}>
            <NoteIcon size={14} />
            {notes(saved)}
          </span>
          {partial(saved) && <b>部分数据</b>}
        </div>
      </>
    )
    return (
      <article key={saved.id} className={shelf ? 'archive-album' : 'archive-preview study-panel'}>
        {shelf ? (
          <>
            <Link className="archive-cover" to={url} aria-label={`打开${title}${name}`}>
              <Jacket saved={saved} />
            </Link>
            <div>{info}</div>
          </>
        ) : (
          <>
            <header>
              <div>{info}</div>
              <img src={`${import.meta.env.BASE_URL}study/desk.webp`} alt="" />
            </header>
            <Preview context={context} saved={saved} />
          </>
        )}
        <footer>
          <time dateTime={saved.createdAt}>
            保存于 {savedTime.format(new Date(saved.createdAt))}
          </time>
          <Button
            className="archive-delete"
            variant="ghost"
            disabled={busy}
            aria-label={`删除${title}${name}`}
            onClick={() => onDelete(saved)}
          >
            <Trash2 />
          </Button>
          {shelf ? (
            <Link className="text-link" to={url}>
              打开
              <ChevronRight size={14} />
            </Link>
          ) : (
            <Button asChild>
              <Link to={url}>
                打开报告
                <ArrowRight />
              </Link>
            </Button>
          )}
        </footer>
      </article>
    )
  }
  return (
    <section className="reading-page archive-page">
      <header className="archive-heading">
        <h1 className="page-title">历史报告</h1>
        {items.length > 0 ? (
          <>
            <fieldset className="shelf-view">
              <legend className="sr-only">历史报告视图</legend>
              {(
                [
                  [false, '选中预览', BookOpen],
                  [true, '年鉴藏架', Library],
                ] as const
              ).map(([grid, label, Icon]) => (
                <label key={label}>
                  <input
                    className="sr-only"
                    type="radio"
                    name="archive-view"
                    checked={shelf === grid}
                    onChange={() => setShelf(grid)}
                  />
                  <span>
                    <Icon size={16} />
                    {label}
                  </span>
                </label>
              ))}
            </fieldset>
            <Button variant="outline" className="ml-auto" asChild>
              <Link to="/overview">
                查看当前报告
                <ArrowRight />
              </Link>
            </Button>
          </>
        ) : (
          quota
        )}
      </header>
      {!items.length ? (
        <div className="empty-state">
          <img className="mx-auto w-56" src={`${import.meta.env.BASE_URL}study/cat.webp`} alt="" />
          <h2>还没有历史报告</h2>
          <p>在当前报告中选择「保存报告」，就能在这里回看。</p>
          <div className="welcome-actions">
            <Button asChild>
              <Link to="/overview">前往当前报告</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/demo">查看示例报告</Link>
            </Button>
          </div>
        </div>
      ) : shelf ? (
        <>
          <div className="archive-tools">
            <div className="flex flex-wrap">
              {['全部', '年报', '月报', '周报', '跨年'].map((k) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={k === filter}
                  onClick={() => setFilter(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            {quota}
            {sort}
          </div>
          {sorted.length ? (
            <div className="archive-albums">{sorted.map(entry)}</div>
          ) : (
            <div className="empty-state">
              <p>没有匹配的报告</p>
              <Button variant="ghost" onClick={() => setFilter('全部')}>
                查看全部
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="archive-split">
          <aside className="archive-picker">
            <header>
              {quota}
              {sort}
            </header>
            <div>
              {sorted.map((saved) => {
                const { kind, title } = volume(saved.range)
                return (
                  <button
                    type="button"
                    key={saved.id}
                    aria-pressed={active === saved}
                    onClick={() => setSelected(saved.id)}
                  >
                    <span className="archive-tag" data-kind={kind}>
                      {kind}
                    </span>
                    <span>
                      <b>{title}</b>
                      <small>
                        {readingTime(saved.summary.seconds ?? undefined)} ·{' '}
                        {partial(saved) ? '部分数据' : notes(saved)}
                      </small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                )
              })}
            </div>
          </aside>
          {entry(active)}
        </div>
      )}
    </section>
  )
}
