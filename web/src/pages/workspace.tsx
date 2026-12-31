import {
  type Book,
  type Datum,
  duration,
  mergeBookDetail,
  preferenceScope,
  type ReadingReport,
  shanghaiDate,
} from '@shared/report'
import { Copy, Download, Grid2X2, List, Search, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { MonthDetail, NoteDensity, TimeInsights } from '@/components/report-insights'
import { number, ReportHeading, ReportModule } from '@/components/report-module'
import { SaveArchive } from '@/components/save-archive'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useReading } from '@/hooks/use-reading'
import {
  analyticsDocument,
  enterPrivateDocument,
  privateEntryPending,
  rememberPublicView,
  restorePrivateEntry,
  resumedPublicView,
} from '@/lib/analytics'
import { flow, message, queries, useAction } from '@/lib/business'
import { overviewMonthChange } from '@/lib/overview-month-change'
import { lastMonthByRange, saveView, selectViewOwner, views, viewVersion } from '@/lib/view-memory'
import { pageTitle, readingPath, reportView } from '@/navigation'

const timeOrder = [2, 3, 1, 5, 4, 6, 7, 8, 15]
const sections = ['时间', '偏好', '书架', '笔记'] as const

function Choice({
  label,
  className,
  value,
  options,
  onChange,
}: {
  label: string
  className?: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function ReadingRhythm({
  days,
  months,
  selected,
  onSelect,
  recent,
}: {
  days: Datum[]
  months: Datum[]
  selected?: string
  onSelect: (month: string) => void
  recent: boolean
}) {
  const ceiling = Math.max(60, Math.ceil(Math.max(...days.map((day) => day.value)) / 60) * 60)
  const bars = (items: Datum[]) => (
    <span className="day-bars">
      {items.map((day) => (
        <span key={day.label} title={`${day.label} · ${number(day.value)} 分钟`}>
          <i style={{ height: `${(day.value / ceiling) * 100}%` }} />
        </span>
      ))}
    </span>
  )
  return (
    <>
      <p className="rhythm-key">
        每日 0–{ceiling} 分钟{months.length > 0 && ' · 数字为月合计（小时）'}
      </p>
      {months.length ? (
        <div className="month-strip">
          {months.map((month) => {
            const monthNumber = Number(month.label.slice(5))
            return (
              <button
                type="button"
                key={month.label}
                aria-pressed={month.label === selected}
                onClick={() => onSelect(month.label)}
              >
                <strong>
                  {number(month.value)}
                  <span className="sr-only"> 小时</span>
                </strong>
                {bars(days.filter((day) => day.label.startsWith(month.label)))}
                <span>
                  {recent && (
                    <span className={monthNumber === 1 ? 'year-start' : 'month-year'}>
                      {month.label.slice(0, 4)} ·{' '}
                    </span>
                  )}
                  {monthNumber} 月
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="short-period">
          {bars(days)}
          <div>
            {days.map((day) => (
              <span key={day.label}>{Number(day.label.slice(-2))} 日</span>
            ))}
          </div>
        </div>
      )}
      {months.length > 0 && (
        <details className="method-details daily-values">
          <summary>{selected} 每日明细</summary>
          <dl className="hour-grid">
            {days
              .filter((day) => day.label.startsWith(selected ?? ''))
              .map((day) => (
                <div key={day.label}>
                  <dt>{day.label}</dt>
                  <dd>{number(day.value)} 分钟</dd>
                </div>
              ))}
          </dl>
        </details>
      )}
    </>
  )
}

function BookCover({ book, imageOnly = false }: { book: Book; imageOnly?: boolean }) {
  const [failed, setFailed] = useState(false)
  const showImage = book.cover?.startsWith('https://') && !failed
  if (imageOnly && !showImage) return null
  return (
    <div className="book-cover" aria-hidden="true">
      {showImage ? (
        <img
          src={book.cover}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <strong>{book.title.split('：')[0]}</strong>
          <span>{book.author}</span>
        </>
      )}
    </div>
  )
}

type Reading = ReturnType<typeof useReading>
type ContentReading = Pick<
  Reading,
  | 'sample'
  | 'development'
  | 'connection'
  | 'range'
  | 'busy'
  | 'saving'
  | 'completeReport'
  | 'bookDetail'
  | 'touch'
  | 'loadNotes'
> & {
  connections: Pick<Reading['connections'], 'data'>
  task: Pick<NonNullable<Reading['task']>, 'id' | 'version' | 'keyVersion' | 'notesComplete'> | null
  archive?: { id: string; includeNotes: boolean }
}
const ranges = [
  { value: 'recent', label: '最近 24 个月' },
  { value: 'weekly', label: '本周' },
  { value: 'monthly', label: '本月' },
  ...[0, 1, 2].map((offset) => {
    const year = String(Number(shanghaiDate().slice(0, 4)) - offset)
    return { value: year, label: `${year} 年` }
  }),
  { value: 'overall', label: '全部历史' },
]
function rangeOptions(range: string) {
  return ranges.some((item) => item.value === range)
    ? ranges
    : [...ranges, { value: range, label: `${range} 年` }]
}

function noteBookOptions(report: ReadingReport) {
  const titles = new Map(report.books.map((book) => [book.id, book.title]))
  for (const note of [report.portrait.quote, ...report.portrait.selections, ...report.notes]) {
    if (note?.title && !titles.has(note.bookId)) titles.set(note.bookId, note.title)
  }
  return [
    { value: '全部', label: '全部书籍' },
    ...Array.from(titles, ([value, label]) => ({ value, label })),
  ]
}

function ReportRange({ range }: { range: string }) {
  const [params, setParams] = useSearchParams()
  return (
    <Choice
      label="统计范围"
      value={range}
      options={rangeOptions(range)}
      onChange={(value) => {
        const next = new URLSearchParams(params)
        next.set('range', value)
        next.delete('month')
        setParams(next)
      }}
    />
  )
}

export default function Workspace() {
  const reading = useReading()
  const location = useLocation()
  const title = pageTitle(location.pathname, location.search)
  const source = reading.sample
    ? '模拟示例 · 原创演示文本，非书中原文'
    : reading.development
      ? '本地开发数据'
      : '实例连接'
  const status = reading.restoring
    ? '正在核验并恢复报告…'
    : reading.busy
      ? reading.phase === 'notes'
        ? '正在补齐笔记'
        : (reading.task?.stage ?? '正在创建报告…')
      : reading.task
        ? {
            queued: '等待采集',
            running: '采集已暂停，可继续读取',
            completed: '采集完成',
            partial: '部分数据',
            cancelled: '已停止',
            failed: '采集失败',
          }[reading.task.status]
        : reading.report
          ? '历史统计'
          : '尚未读取'
  const statusContent = (
    <>
      <div className="collection-status">
        <p role="status" className="collection-status-line">
          <span>
            {source}
            {!reading.sample && ` · ${status}`}
          </span>
        </p>
        {!reading.sample && (
          <div className="connection-actions">
            {reading.valid && !reading.saving && (
              <>
                <Button
                  disabled={reading.restoring || reading.busy}
                  onClick={() => void reading.collect()}
                >
                  {reading.task
                    ? ['queued', 'running'].includes(reading.task.status)
                      ? '继续采集'
                      : '重新读取结果'
                    : '开始采集'}
                </Button>
                {reading.task && reading.busy && (
                  <Button variant="outline" onClick={() => void reading.changeTask('cancel')}>
                    {reading.phase === 'notes' ? '停止读取' : '停止采集'}
                  </Button>
                )}
                {reading.task?.retryAllowed &&
                  ['cancelled', 'partial', 'failed'].includes(reading.task.status) && (
                    <Button
                      variant="outline"
                      disabled={reading.busy}
                      onClick={() => void reading.changeTask('retry')}
                    >
                      重试未完成部分
                    </Button>
                  )}
                {reading.task?.continueAllowed &&
                  ['cancelled', 'partial', 'failed'].includes(reading.task.status) && (
                    <Button
                      variant="outline"
                      disabled={reading.busy || reading.restoring}
                      onClick={() => void reading.changeTask('continue')}
                    >
                      采集下一段
                    </Button>
                  )}
                {reading.task && (
                  <Button
                    variant="ghost"
                    disabled={reading.busy}
                    onClick={() => void reading.collect(true)}
                  >
                    重新生成此范围
                  </Button>
                )}
              </>
            )}
            {!reading.development && (
              <Link
                className="text-link"
                to={`/settings?connection=${reading.connection}&range=${encodeURIComponent(reading.range)}&next=${encodeURIComponent(location.pathname + location.search)}`}
              >
                {reading.connections.data?.[reading.connection] ? '管理连接' : '配置连接'}
              </Link>
            )}
            {reading.error && (
              <Button
                variant="ghost"
                onClick={() => {
                  if (reading.development)
                    void queries.invalidateQueries({ queryKey: ['development-connection'] })
                  else void reading.connections.refetch()
                }}
              >
                重新核验连接
              </Button>
            )}
          </div>
        )}
      </div>
      {reading.errorMessage && (
        <p role="alert" className="notice">
          {reading.errorMessage}
        </p>
      )}
      {reading.task && (
        <details className="method-details">
          <summary>采集与期限</summary>
          <p>
            {reading.task.stage} · 已读取正文 {reading.task.report.notes.length} /{' '}
            {reading.task.noteTotal} 条；覆盖 {reading.task.report.coverage.loaded} /{' '}
            {reading.task.report.coverage.expected ?? '未知'} 本。
          </p>
          <p>
            第 {reading.task.segment ?? 1} / {reading.task.segmentLimit ?? 4} 段
            {reading.task.requests != null && ` · 累计 ${reading.task.requests} 个请求`}。 每段最多
            600 个请求、10,000 条正文或 1.5 MB；续采保留已有结果和原期限。
          </p>
          <p>
            闲置截止：
            {new Date(reading.task.idleExpiresAt).toLocaleString('zh-CN', {
              timeZone: 'Asia/Shanghai',
            })}
            ；最晚截止：
            {new Date(reading.task.expiresAt).toLocaleString('zh-CN', {
              timeZone: 'Asia/Shanghai',
            })}
            （北京时间）。
          </p>
        </details>
      )}
      {reading.task?.issueCode && (
        <p role="alert" className="notice">
          {reading.task.report.issues.join('；') || '采集已停止，已有结果仍可下载。'}
        </p>
      )}
      {reading.conflict && (
        <div className="notice">
          <p>实例已有当前报告。替换会停止并清除原报告，历史存档不受影响。</p>
          <div className="connection-actions">
            <Button onClick={() => void reading.collect(true, true)}>确认替换并生成</Button>
            <Button variant="outline" onClick={reading.dismissConflict}>
              取消，保留原报告
            </Button>
          </div>
        </div>
      )}
      {reading.task && !reading.development && !reading.sample && !reading.saving && (
        <div className="archive-save">
          <SaveArchive
            key={`${reading.task.id}:${reading.task.version}:${reading.connections.data?.instance?.context ?? ''}`}
            task={reading.task}
            connection={reading.connection}
            disabled={reading.busy || reading.restoring}
          />
        </div>
      )}
    </>
  )
  if (reading.report)
    return (
      <WorkspaceContent
        key={`${reading.task?.id ?? 'sample'}:${reading.task?.keyVersion ?? 0}`}
        reading={reading}
        report={reading.report}
        title={title}
        status={statusContent}
      />
    )
  return (
    <>
      <div className="report-toolbar">
        <h1 className="page-title">{title}</h1>
        <div className="range-group">
          <ReportRange range={reading.range} />
        </div>
        <div className="report-status">{statusContent}</div>
      </div>
      <section className="empty-state">
        <p>
          {reading.restoring
            ? '请稍候，核验通过后显示当前连接的报告。'
            : reading.saving
              ? '正在处理保存意图；采集已暂停。'
              : reading.valid
                ? '选择范围后开始采集。刷新和重连只恢复已有结果。'
                : '配置微信读书读取授权并通过部署访问保护后即可采集和下载。'}
        </p>
      </section>
    </>
  )
}
export function WorkspaceContent({
  reading,
  report,
  title,
  status,
}: {
  title: string
  status: ReactNode
  reading: ContentReading
  report: ReadingReport
}) {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const range = reading.range
  const view = reportView(location.pathname, location.search)
  const historyOnly = !reading.sample && !reading.archive && !reading.task
  const shelfLoaded = report.summary.shelfCount != null
  const owner = `${reading.development ? 'development' : reading.sample ? 'sample' : reading.connections.data?.[reading.connection]?.context}:${reading.archive?.id ?? reading.task?.id ?? 'demo'}`
  const viewKey = `${owner}:${location.key}`
  const [saved] = useState(() => {
    selectViewOwner(owner)
    return views.get(viewKey) ?? (reading.sample ? resumedPublicView() : undefined)
  })
  const [memoryVersion] = useState(viewVersion)
  const [section, setSection] = useState<(typeof sections)[number]>(
    saved?.section ??
      report.modules.find((module) => location.hash === `#module-${module.id}`)?.section ??
      '时间',
  )
  const [search, setSearch] = useState(saved?.search ?? '')
  const [category, setCategory] = useState(saved?.category ?? '全部')
  const [sort, setSort] = useState(saved?.sort ?? 'recent')
  const [list, setList] = useState(saved?.list ?? false)
  const [noteType, setNoteType] = useState(saved?.noteType ?? '全部')
  const [noteLimit, setNoteLimit] = useState(saved?.noteLimit ?? 24)
  const [includeNotes, setIncludeNotes] = useState(saved?.includeNotes ?? false)
  const [selectedMonth, setSelectedMonth] = useState(
    saved?.selectedMonth ?? lastMonthByRange.get(range),
  )
  const [expandedModules, setExpandedModules] = useState(saved?.expandedModules ?? [])
  function expandModule(id: number, expanded: boolean) {
    setExpandedModules((current) =>
      expanded ? [...new Set([...current, id])] : current.filter((item) => item !== id),
    )
  }
  const [downloadError, setDownloadError] = useState('')
  const [copyMessage, setCopyMessage] = useState('')
  const downloading = useAction()
  const mounted = useRef(true)
  const content = useRef<HTMLElement>(null)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  async function downloadReport(type: 'html' | 'json') {
    if (downloading.isPending) return
    const run = flow.generation
    setDownloadError('')
    try {
      await downloading.run(async () => {
        const current = await reading.completeReport(includeNotes)
        const { download, exportData, makeHtml } = await import('@client/export')
        const content =
          type === 'html'
            ? await makeHtml(current.report, includeNotes, 'pine')
            : JSON.stringify(exportData(current.report, includeNotes), null, 2)
        if (!mounted.current || run !== flow.generation) return
        if (!reading.sample) {
          const checked = await reading.completeReport(false)
          if (
            checked.id !== current.id ||
            checked.keyVersion !== current.keyVersion ||
            checked.version !== current.version
          )
            throw new Error('报告已更新，请重新生成下载文件。')
        }
        if (mounted.current && run === flow.generation) download(content, type, reading.sample)
      })
    } catch (error) {
      if (mounted.current && run === flow.generation) setDownloadError(message(error))
    }
  }
  async function copyNote(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      if (mounted.current) setCopyMessage('已复制笔记。')
    } catch {
      if (mounted.current) setCopyMessage('复制失败，请选择正文手动复制。')
    }
  }
  const snapshot = useRef({
    section,
    search,
    category,
    sort,
    list,
    noteType,
    noteLimit,
    includeNotes,
    expandedModules,
    selectedMonth,
    scroll: 0,
  })
  useEffect(() => {
    snapshot.current = {
      section,
      search,
      category,
      sort,
      list,
      noteType,
      noteLimit,
      includeNotes,
      expandedModules,
      selectedMonth,
      scroll: window.scrollY,
    }
    rememberPublicView(snapshot.current)
  }, [
    section,
    search,
    category,
    sort,
    list,
    noteType,
    noteLimit,
    includeNotes,
    expandedModules,
    selectedMonth,
  ])
  useEffect(() => {
    let frame = 0
    let restoring = !!saved || !!location.hash || privateEntryPending()
    const stopRestoring = () => {
      restoring = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
    const restore = () => {
      if (!restoring || content.current?.querySelector('[data-visual-pending]')) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (saved) window.scrollTo(0, saved.scroll)
        else if (location.hash) {
          try {
            document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
          } catch {
            /* Ignore malformed URL fragments. */
          }
        }
        restorePrivateEntry()
        stopRestoring()
      })
    }
    const observer = new MutationObserver(restore)
    if (restoring && content.current) {
      observer.observe(content.current, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['data-visual-pending'],
      })
      restore()
    }
    const remember = () => {
      snapshot.current.scroll = window.scrollY
    }
    // A failed/slow chart must not leave the requested feedback control waiting forever.
    const entryTimer = privateEntryPending() ? setTimeout(restorePrivateEntry, 10_000) : undefined
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('wheel', stopRestoring, { passive: true, once: true })
    window.addEventListener('pointerdown', stopRestoring, { once: true })
    window.addEventListener('keydown', stopRestoring, { once: true })
    return () => {
      clearTimeout(entryTimer)
      stopRestoring()
      window.removeEventListener('scroll', remember)
      window.removeEventListener('wheel', stopRestoring)
      window.removeEventListener('pointerdown', stopRestoring)
      window.removeEventListener('keydown', stopRestoring)
      saveView(viewKey, snapshot.current, memoryVersion)
    }
  }, [viewKey, saved, location.hash, memoryVersion])
  const shortRange = range === 'weekly' || range === 'monthly'
  const calendar = report.modules.find((module) => module.kind === 'heatmap')
  const daily =
    view === 'overview' &&
    calendar?.status === 'ready' &&
    calendar.data.length &&
    range !== 'overall'
      ? calendar
      : undefined
  const yearly = report.modules.find((module) => module.id === 8)
  const monthlyModule = report.modules.find((module) => module.id === 2)
  const trend =
    shortRange && daily
      ? daily
      : range === 'overall' && yearly?.data.length
        ? yearly
        : monthlyModule
  const months = !shortRange && daily && monthlyModule?.status === 'ready' ? monthlyModule.data : []
  const activeMonth = months.find((item) => item.label === selectedMonth) ?? months.at(-1)
  const detail = report.insights?.months?.find((item) => item.month === activeMonth?.label)
  const quote = activeMonth
    ? report.notes.find(
        (note) => note.type === 'highlight' && note.date?.startsWith(activeMonth.label),
      )
    : report.portrait.quote
  const annual = /^\d{4}$/.test(range)
  const overview = view === 'overview'
  const monthChange = view === 'overview' ? overviewMonthChange(report.insights?.comparison) : null
  const month = params.get('month') ?? ''
  const bookId = params.get('book') ?? '全部'
  const selectedBook =
    view === 'notes' && bookId !== '全部'
      ? report.books.find((book) => book.id === bookId)
      : undefined
  const pathFor = (target: string) => readingPath(location.pathname, location.search, target)
  const monthPath = (month: string) => {
    const target = pathFor('notes')
    const next = new URLSearchParams(target.search)
    next.set('month', month)
    next.delete('book')
    return { ...target, search: `?${next}` }
  }
  const notesFor = (id: string, withinMonth?: string) => {
    const target = pathFor('notes')
    const next = new URLSearchParams(target.search)
    next.set('book', id)
    if (withinMonth) next.set('month', withinMonth)
    else next.delete('month')
    return { ...target, search: `?${next}` }
  }
  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (key === 'month' && value) lastMonthByRange.set(range, value)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }
  function clearFilters() {
    setSearch('')
    setCategory('全部')
    setNoteType('全部')
    setNoteLimit(24)
    const next = new URLSearchParams(params)
    next.delete('book')
    next.delete('month')
    if (params.has('book') || params.has('month')) setParams(next, { replace: true })
  }
  const keyword = search.trim()
  const books = report.books
    .filter(
      (book) =>
        (!keyword || `${book.title}${book.author}`.includes(keyword)) &&
        (category === '全部' || book.category === category),
    )
    .sort((a, b) =>
      sort === 'title'
        ? a.title.localeCompare(b.title, 'zh-CN')
        : sort === 'progress'
          ? (b.progress ?? -1) - (a.progress ?? -1)
          : (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''),
    )
  const notes = report.notes.filter(
    (note) =>
      (!keyword || `${note.text}${note.title}${note.abstract ?? ''}`.includes(keyword)) &&
      (bookId === '全部' || note.bookId === bookId) &&
      (noteType === '全部' || note.type === noteType) &&
      (!month || note.date?.startsWith(month)),
  )
  const hasMoreNotePages = reading.task?.notesComplete === false
  const hasNoteFilters = Boolean(search || bookId !== '全部' || month || noteType !== '全部')
  function emptyNotesMessage() {
    if (reading.archive?.includeNotes === false) return '保存这份报告时未包含笔记正文。'
    if (hasMoreNotePages) return '已读入的笔记中暂无匹配。'
    if (!report.coverage.complete) return '本次已采集的笔记中没有匹配项。'
    if (hasNoteFilters) return '没有找到匹配的笔记，请调整或清除筛选。'
    return '当前报告没有可展示的笔记。'
  }
  const scope =
    section === '偏好'
      ? preferenceScope(report.range)
      : section === '书架'
        ? '当前书架快照'
        : section === '笔记'
          ? '已读取笔记'
          : `${report.range.start} — ${report.range.end}`

  function bookCard(book: Book) {
    return (
      <ShelfBook
        key={book.id}
        heading={overview ? 'h3' : 'h2'}
        book={book}
        reading={reading}
        notesPath={notesFor(book.id)}
      />
    )
  }

  return (
    <section
      ref={content}
      aria-label="报告内容"
      className={overview ? 'overview' : undefined}
      onPointerDown={() => void reading.touch()}
      onKeyDown={(event) => {
        void reading.touch()
        if (event.key === 'Escape') {
          const popover =
            event.currentTarget.querySelector<HTMLDetailsElement>('.download-preview[open]')
          if (popover) {
            popover.open = false
            popover.querySelector('summary')?.focus()
          }
        }
      }}
    >
      <div className="report-toolbar">
        <h1 className="page-title">
          {overview && annual && !reading.archive ? `${range} 阅读年鉴` : title}
        </h1>
        <div className="range-group">
          {reading.archive ? <span>{report.range.label}</span> : <ReportRange range={range} />}
          <span className="date-range">
            {report.range.start || '起始日期未知'} — {report.range.end}
          </span>
        </div>
        {!historyOnly && (
          <details className="download-preview" name="report-actions">
            <summary>
              <Download size={16} aria-hidden="true" />
              下载报告
            </summary>
            <div>
              <p>下载当前范围的整份报告；月份、单书、分类和搜索不改变下载范围。</p>
              <p>默认文件也可能包含书名和划线精选，请确认内容后再分享。</p>
              <label>
                <input
                  type="checkbox"
                  checked={includeNotes}
                  disabled={reading.archive?.includeNotes === false}
                  onChange={(event) => setIncludeNotes(event.target.checked)}
                />{' '}
                包含全部已采集笔记
              </label>
              <div className="connection-actions">
                <Button
                  disabled={downloading.isPending || reading.busy || reading.saving}
                  onClick={() => void downloadReport('html')}
                >
                  HTML
                </Button>
                <Button
                  variant="outline"
                  disabled={downloading.isPending || reading.busy || reading.saving}
                  onClick={() => void downloadReport('json')}
                >
                  JSON
                </Button>
              </div>
              {downloading.isPending && (
                <p role="status">
                  {includeNotes && !reading.archive
                    ? '正在补齐已采集分页并生成下载文件…'
                    : '正在生成下载文件…'}
                </p>
              )}
              {downloadError && <p role="alert">{downloadError}</p>}
            </div>
          </details>
        )}
        <div className="report-status">{status}</div>
      </div>
      {overview && (
        <>
          <section className="reading-totals" aria-label="阅读核心指标">
            <span>
              <span>阅读与收听</span>
              <strong>
                {report.summary.seconds == null ? '—' : number(report.summary.seconds / 3600)}
              </strong>{' '}
              小时
            </span>
            <span>
              <span>有效阅读</span> <strong>{report.summary.readDays ?? '—'}</strong> 天
            </span>
            <small>每日满 1 分钟计 1 天</small>
          </section>
          {trend ? (
            <ReportModule
              module={trend}
              expanded={expandedModules.includes(trend.id)}
              onExpanded={(expanded) => expandModule(trend.id, expanded)}
              scope={`${report.range.start} — ${report.range.end}`}
              generatedAt={report.meta.generatedAt}
              monthPath={monthPath}
              overview={{
                change: monthChange,
                range: report.range.key,
                reportPath: pathFor('report'),
              }}
            >
              {shortRange && !daily && trend.data.length === 1 ? (
                <p className="scope-note">尚未取得完整的每日记录。</p>
              ) : (
                daily &&
                (shortRange || activeMonth) && (
                  <ReadingRhythm
                    days={daily.data}
                    months={months}
                    selected={activeMonth?.label}
                    onSelect={(month) => {
                      lastMonthByRange.set(range, month)
                      setSelectedMonth(month)
                    }}
                    recent={range === 'recent'}
                  />
                )
              )}
            </ReportModule>
          ) : (
            <ReportHeading title="月度比较" change={monthChange} monthPath={monthPath} />
          )}
          {(activeMonth || quote) && (
            <div className="reading-spread">
              {activeMonth && (
                <section>
                  <div className="section-heading">
                    <h2>{activeMonth.label.replace('-', ' 年 ')} 月阅读排行</h2>
                    <Link className="text-link" to={monthPath(activeMonth.label)}>
                      查看当月明细与笔记
                    </Link>
                  </div>
                  {detail?.books?.length ? (
                    <ol className="monthly-books" aria-label="当月阅读时长排行">
                      {detail.books.slice(0, 4).map((entry, index) => {
                        // 月榜只提供书名，重名时保留原始排行，避免关联到另一本书。
                        const matches = report.books.filter((book) => book.title === entry.title)
                        const book = matches.length === 1 ? matches[0] : undefined
                        return (
                          // biome-ignore lint/suspicious/noArrayIndexKey: The upstream ranking can contain duplicate titles.
                          <li key={`${activeMonth.label}:${index}:${entry.title}`}>
                            {book ? bookCard(book) : <div>{entry.title}</div>}
                            <span>{duration(entry.seconds)}</span>
                          </li>
                        )
                      })}
                    </ol>
                  ) : (
                    <p className="scope-note">
                      {detail?.books ? '当月没有上榜书籍。' : '尚未取得当月书榜。'}
                    </p>
                  )}
                </section>
              )}
              {quote && (
                <section className="quote-panel">
                  <div className="section-heading">
                    <h2>划线回顾{quote.demoText && ' · 演示文本'}</h2>
                    <time>{quote.date}</time>
                  </div>
                  <blockquote>{quote.text}</blockquote>
                  <p>
                    {[`《${quote.title}》`, quote.author, quote.chapter]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <Link className="text-link" to={notesFor(quote.bookId, activeMonth?.label)}>
                    {activeMonth ? '查看这本书当月的笔记' : '翻看这本书的笔记'}
                  </Link>
                </section>
              )}
            </div>
          )}
          {shelfLoaded && (
            <>
              <div className="section-heading">
                <h2>最近阅读</h2>
                <Link className="text-link" to={pathFor('shelf')}>
                  {reading.archive ? '存档书架' : '当前书架'} · {report.summary.shelfCount}{' '}
                  项（含有声内容）
                </Link>
              </div>
              <div className="book-grid">{books.slice(0, 4).map(bookCard)}</div>
            </>
          )}
          {report.summary.noteCount != null && !historyOnly && (
            <Link className="text-link note-total" to={pathFor('notes')}>
              {reading.archive?.includeNotes === false
                ? '未存笔记正文'
                : `本期已读取 ${report.notes.length} 条笔记`}
              　累计 {report.summary.noteCount} 条（含划线、想法和书签）
            </Link>
          )}
        </>
      )}
      {view === 'report' && (
        <>
          <fieldset className="chapter-tabs">
            <legend className="sr-only">报告章节</legend>
            {sections.map((item) => (
              <Button
                key={item}
                variant="ghost"
                aria-pressed={section === item}
                onClick={() => setSection(item)}
              >
                {item}
              </Button>
            ))}
          </fieldset>
          {section !== '时间' && <p className="scope-note">{scope}</p>}
          {section === '时间' && report.insights && <TimeInsights insights={report.insights} />}
          <div className="module-grid">
            {report.modules
              .filter((module) => module.section === section)
              .sort((a, b) => {
                if (section !== '时间') return 0
                return timeOrder.indexOf(a.id) - timeOrder.indexOf(b.id)
              })
              .map((module) => (
                <ReportModule
                  key={module.id}
                  module={module}
                  expanded={expandedModules.includes(module.id)}
                  onExpanded={(expanded) => expandModule(module.id, expanded)}
                  scope={scope}
                  generatedAt={report.meta.generatedAt}
                  monthPath={monthPath}
                />
              ))}
          </div>
          {section === '笔记' && (
            <>
              {report.insights && <NoteDensity insights={report.insights} />}
              <section className="selection-section" aria-label="划线精选">
                <h2>划线精选</h2>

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
                        <span>关联划线{note.demoText && ' · 演示文本'}</span>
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
            </>
          )}
        </>
      )}
      {view === 'notes' && month && (
        <MonthDetail report={report} month={month} canDownload={!historyOnly} />
      )}
      {((view === 'shelf' && shelfLoaded) || (view === 'notes' && !historyOnly)) && (
        <div className="filter-toolbar">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              aria-label={view === 'shelf' ? '搜索书名或作者' : '搜索划线与想法'}
              placeholder={view === 'shelf' ? '搜索书名或作者' : '搜索划线与想法'}
              value={search}
              readOnly={analyticsDocument}
              onFocus={() => enterPrivateDocument('search')}
              onChange={(event) => {
                setSearch(event.target.value)
                setNoteLimit(24)
              }}
            />
          </label>
          {view === 'shelf' ? (
            <>
              <Choice
                label="书架分类"
                value={category}
                onChange={setCategory}
                options={['全部', ...new Set(report.books.map((book) => book.category))].map(
                  (value) => ({ value, label: value === '全部' ? '全部分类' : value }),
                )}
              />
              <Choice
                label="书架排序"
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'recent', label: '最近阅读' },
                  { value: 'title', label: '书名顺序' },
                  { value: 'progress', label: '阅读进度' },
                ]}
              />
              <fieldset className="shelf-view">
                <legend className="sr-only">书架视图</legend>
                {[
                  { label: '封面', icon: Grid2X2, isList: false },
                  { label: '列表', icon: List, isList: true },
                ].map(({ label, icon: Icon, isList }) => (
                  <label key={label}>
                    <input
                      className="sr-only"
                      type="radio"
                      name="shelf-view"
                      checked={list === isList}
                      onChange={() => setList(isList)}
                    />
                    <span>
                      <Icon size={16} aria-hidden="true" />
                      {label}
                    </span>
                  </label>
                ))}
              </fieldset>
            </>
          ) : (
            <>
              <Choice
                className="book-filter"
                label="笔记来源书籍"
                value={bookId}
                onChange={(value) => updateParam('book', value === '全部' ? '' : value)}
                options={noteBookOptions(report)}
              />
              <Choice
                label="笔记类型"
                value={noteType}
                onChange={(value) => {
                  setNoteType(value)
                  setNoteLimit(24)
                }}
                options={[
                  { value: '全部', label: '全部类型' },
                  { value: 'highlight', label: '划线' },
                  { value: 'thought', label: '想法' },
                ]}
              />
              {month && report.insights?.months?.some((item) => item.month === month) ? (
                <Choice
                  label="笔记月份"
                  value={month}
                  options={[
                    { value: '全部', label: '全部月份' },
                    ...report.insights.months.map((item) => ({
                      value: item.month,
                      label: item.month,
                    })),
                  ]}
                  onChange={(value) => updateParam('month', value === '全部' ? '' : value)}
                />
              ) : (
                month && (
                  <Button
                    variant="outline"
                    aria-label={`移除 ${month} 月份筛选`}
                    onClick={() => updateParam('month', '')}
                  >
                    {month} ×
                  </Button>
                )
              )}
            </>
          )}
          {(view === 'notes' ? hasNoteFilters : search || category !== '全部') && (
            <Button variant="ghost" onClick={clearFilters}>
              清除筛选
            </Button>
          )}
        </div>
      )}
      {view === 'shelf' && shelfLoaded && (
        <>
          <p className="result-count" role="status">
            {reading.archive ? '存档书架' : '当前书架'} · {books.length} 个条目
          </p>
          <div className={`book-grid${list ? ' book-list' : ''}`}>{books.map(bookCard)}</div>
          {!books.length && (search || category !== '全部') && (
            <p className="empty-state">没有找到匹配的书籍，请调整或清除筛选。</p>
          )}
        </>
      )}
      {view === 'notes' && !historyOnly && (
        <>
          <p
            className={notes.length || hasMoreNotePages ? 'result-count' : 'empty-state'}
            role="status"
          >
            {notes.length ? `已读取笔记 · ${notes.length} 条` : emptyNotesMessage()}
          </p>
          {copyMessage && <p role="status">{copyMessage}</p>}
          {hasMoreNotePages && (
            <Button
              variant="outline"
              disabled={reading.busy}
              onClick={() => void reading.loadNotes()}
            >
              补齐已采集笔记
            </Button>
          )}
          <div className="note-reading">
            {selectedBook && notes.length > 0 && (
              <aside className="note-book">
                <BookCover key={selectedBook.id} book={selectedBook} />
                <div>
                  <h2>{selectedBook.title}</h2>
                  <p>{selectedBook.author}</p>
                </div>
              </aside>
            )}
            <div className="note-list">
              {notes.slice(0, noteLimit).map((note) => (
                <article key={note.id} className="note-item">
                  <div className="note-meta">
                    <span>
                      {note.type === 'thought' ? '想法' : '划线'}
                      {note.demoText && ' · 演示文本'}
                    </span>
                    <time>{note.date}</time>
                    {bookId !== '全部' && !month && note.date && (
                      <Link className="text-link" to={monthPath(note.date.slice(0, 7))}>
                        查看 {Number(note.date.slice(5, 7))} 月明细
                      </Link>
                    )}
                  </div>
                  <blockquote className={note.type === 'highlight' ? 'highlight-text' : ''}>
                    {note.text}
                  </blockquote>
                  {note.abstract && (
                    <div className="note-abstract">
                      <span>关联划线{note.demoText && ' · 演示文本'}</span>
                      <p>{note.abstract}</p>
                    </div>
                  )}
                  <div className="note-footer">
                    <p className="note-source">
                      {selectedBook
                        ? note.chapter
                        : [`《${note.title}》`, note.author, note.chapter]
                            .filter(Boolean)
                            .join(' · ')}
                    </p>
                    <Button variant="ghost" onClick={() => void copyNote(note.text)}>
                      <Copy size={14} aria-hidden="true" />
                      复制笔记
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
          {notes.length > noteLimit && (
            <Button variant="outline" onClick={() => setNoteLimit(noteLimit + 24)}>
              加载更多笔记（{noteLimit} / {notes.length}）
            </Button>
          )}
        </>
      )}
    </section>
  )
}

function ShelfBook({
  heading: Heading,
  book,
  reading,
  notesPath,
}: {
  heading: 'h2' | 'h3'
  book: Book
  reading: ContentReading
  notesPath: ReturnType<typeof readingPath>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState<{ version: number; data: Partial<Book> }>()
  const [error, setError] = useState('')
  const action = useAction()
  const alive = useRef(true)
  const version = reading.task?.version ?? 0
  const selected = detail?.version === version ? mergeBookDetail(book, detail.data) : book
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])
  async function load() {
    if (reading.sample || reading.archive || detail?.version === version || action.isPending) return
    const run = flow.generation
    setError('')
    try {
      await action.run(async () => {
        const result = await reading.bookDetail(book.id)
        if (alive.current && run === flow.generation) setDetail({ version, data: result })
      })
    } catch (value) {
      if (alive.current && run === flow.generation) setError(message(value))
    }
  }
  return (
    <>
      <article className="book-item">
        <BookCover book={book} />
        <div className="book-copy">
          <Heading>
            <button
              type="button"
              className="book-trigger"
              aria-haspopup="dialog"
              onClick={() => {
                setOpen(true)
                void load()
              }}
            >
              {book.title}
            </button>
          </Heading>
          <p>{book.author}</p>
          <span>
            {book.imported ? '导入书籍' : book.category} ·{' '}
            {book.progress == null ? '进度未获取' : `已读 ${book.progress}%`}
          </span>
        </div>
      </article>
      {open && (
        <dialog
          ref={dialog}
          className="book-dialog"
          aria-labelledby="book-dialog-title"
          closedby="any"
          onClose={() => setOpen(false)}
        >
          <header className="book-dialog-heading">
            <BookCover book={selected} imageOnly />
            <div className="book-dialog-title">
              <h2 id="book-dialog-title">{selected.title}</h2>
              <p>
                {[selected.author, selected.category, selected.publisher]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <Button
              variant="ghost"
              className="size-11 p-0"
              aria-label="关闭书籍详情"
              onClick={() => dialog.current?.close()}
            >
              <X size={18} aria-hidden="true" />
            </Button>
          </header>
          {action.isPending && <p role="status">正在读取详情…</p>}
          {error && (
            <p role="alert">
              {error}{' '}
              <Button variant="ghost" onClick={() => void load()}>
                重试
              </Button>
            </p>
          )}
          {selected.description && <p className="book-description">{selected.description}</p>}
          <dl className="book-reading-stats">
            <div>
              <dt>阅读进度</dt>
              <dd>{selected.progress == null ? '未获取' : `${selected.progress}%`}</dd>
            </div>
            <div>
              <dt>本期阅读</dt>
              <dd>{duration(selected.seconds)}</dd>
            </div>
            <div>
              <dt>累计笔记</dt>
              <dd>{selected.noteCount == null ? '未知' : `${selected.noteCount} 条`}</dd>
            </div>
          </dl>
          <Link className="text-link" to={notesPath} onClick={() => dialog.current?.close()}>
            翻看这本书的笔记 →
          </Link>
        </dialog>
      )}
    </>
  )
}
