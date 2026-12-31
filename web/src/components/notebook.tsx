import type { Book, Note, ReadingReport } from '@shared/report'
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Highlighter,
  LayoutGrid,
  Library,
  PenLine,
  Quote,
  RefreshCw,
  X,
} from 'lucide-react'
import { type ReactNode, useMemo, useRef, useState } from 'react'
import { Link, type To } from 'react-router'
import type { NoteView } from '@/lib/view-memory'
import type { MonthPath } from './report-module'
import { BookCover, shortTitle } from './study'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

type Props = {
  report: ReadingReport
  view: NoteView
  onView: (next: NoteView) => void
  bookId: string
  month: string
  onFilter: (key: 'book' | 'month', value: string) => void
  keyword: string
  clearButton: ReactNode
  empty: string
  monthPath: MonthPath
  notesFor: (id: string) => To
  onCopy: (text: string) => Promise<void>
  copyMessage: string
  partial: boolean
}

export function NoteMode({
  value,
  onChange,
}: {
  value: NoteView
  onChange: (next: NoteView) => void
}) {
  return (
    <fieldset className="shelf-view note-mode">
      <legend className="sr-only">笔记视图</legend>
      {[
        { wall: false, label: '按书翻阅', Icon: BookOpen },
        { wall: true, label: '摘录墙', Icon: LayoutGrid },
      ].map(({ wall, label, Icon }) => (
        <label key={label}>
          <input
            className="sr-only"
            type="radio"
            name="note-view"
            checked={value.wall === wall}
            onChange={() => onChange({ ...value, wall, page: 0, feature: 0 })}
          />
          <span>
            <Icon size={16} />
            {label}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function byTurns(notes: Note[]) {
  const groups = new Map<string, Note[]>()
  for (const note of notes) {
    const rows = groups.get(note.bookId) ?? []
    rows.push(note)
    groups.set(note.bookId, rows)
  }
  const result: Note[] = []
  for (let index = 0; groups.size; index++) {
    for (const [key, rows] of groups) {
      result.push(rows[index])
      if (index + 1 === rows.length) groups.delete(key)
    }
  }
  return result
}

function NoteKind({ note }: { note: Note }) {
  return note.type === 'highlight' ? (
    <span className="note-kind">
      <Highlighter size={15} />
      划线
    </span>
  ) : (
    <span className="note-kind thought">
      <PenLine size={15} />
      想法
    </span>
  )
}

function TextNote({
  note,
  source,
  monthPath,
  copy,
}: {
  note: Note
  source: ReactNode
  monthPath?: MonthPath
  copy: ReactNode
}) {
  return (
    <article className="note-item">
      <div className="entry-info">
        <NoteKind note={note} />
        {monthPath && note.date ? (
          <Link
            className="note-date"
            to={monthPath(note.date.slice(0, 7))}
            title={`查看 ${Number(note.date.slice(5, 7))} 月明细`}
          >
            <time>{note.date}</time>
            <ArrowUpRight size={13} />
          </Link>
        ) : (
          <time>{note.date}</time>
        )}
        {source}
        {copy}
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
      {note.chapter && <p className="note-source">{note.chapter}</p>}
    </article>
  )
}

function BookHeading({
  book,
  title,
  author,
  entries,
}: {
  book?: Book
  title: ReactNode
  author?: string
  entries: Note[]
}) {
  const dates = entries.filter((note) => note.date)
  const first = dates.at(-1)?.date
  const last = dates[0]?.date
  return (
    <div className="book-heading">
      {book && <BookCover key={book.id} book={book} />}
      <div>
        <h2>{title}</h2>
        {author && <p>{author}</p>}
        <small>
          {entries.length > 0 && <span>{entries.length} 条笔记</span>}
          {first && (
            <span>
              <time>{first}</time>
              {last !== first && (
                <>
                  {' '}
                  至 <time>{last}</time>
                </>
              )}
            </span>
          )}
        </small>
      </div>
      <img alt="" src={`${import.meta.env.BASE_URL}study/desk.webp`} />
    </div>
  )
}

export function Notebook({
  report,
  view,
  onView,
  bookId,
  month,
  onFilter,
  keyword,
  clearButton,
  empty,
  monthPath,
  notesFor,
  onCopy,
  copyMessage,
  partial,
}: Props) {
  const { wall, page, order, feature, bookSort, type } = view
  const [opened, setOpened] = useState<Note>()
  const dialog = useRef<HTMLDialogElement>(null)
  const allBooks = useMemo(() => new Map(report.books.map((b) => [b.id, b])), [report.books])
  const { sources, months } = useMemo(() => {
    const sources = new Map<string, { title: string; author?: string; entries: Note[] }>()
    const months = new Set(report.insights?.months?.map((item) => item.month))
    for (const note of report.notes) {
      if (note.date) months.add(note.date.slice(0, 7))
      const group = sources.get(note.bookId)
      if (group) group.entries.push(note)
      else sources.set(note.bookId, { title: note.title, author: note.author, entries: [note] })
    }
    return { sources, months: [...months].sort().reverse() }
  }, [report.insights, report.notes])
  const books = Array.from(sources, ([id, row]) => ({ id, ...row, book: allBooks.get(id) }))
  if (bookSort === 'count') books.sort((a, b) => b.entries.length - a.entries.length)
  const selected = allBooks.get(bookId)
  const source = sources.get(bookId)
  const all = bookId === '全部'
  const entries = all ? report.notes : (source?.entries ?? [])
  const term = keyword.toLocaleLowerCase()
  const matches = entries.filter(
    (n) =>
      (type === '全部' || type === n.type) &&
      (!month || n.date?.startsWith(month)) &&
      (!term ||
        [n.title, n.author, n.text, n.abstract].some((t) => t?.toLocaleLowerCase().includes(term))),
  )
  if (order === 'oldest') matches.reverse()
  const highlights = wall ? matches.filter((n) => n.type === 'highlight') : []
  const pool = highlights.length ? highlights : matches
  const featured = wall && pool.length ? pool[feature % pool.length] : undefined
  const rest = featured ? matches.filter((n) => n !== featured) : matches
  const ordered = wall && order === 'rotate' ? byTurns(rest) : rest
  const size = wall ? 9 : 5
  const pages = Math.ceil(ordered.length / size)
  const current = Math.max(0, Math.min(page, pages - 1))
  const visible = ordered.slice(current * size, (current + 1) * size)
  const title = all
    ? '全部书籍'
    : (selected?.title ??
      source?.title ??
      report.portrait.selections.find((n) => n.bookId === bookId)?.title ??
      '所选书籍')
  const renderCopy = (n: Note) => (
    <button
      type="button"
      className="entry-copy"
      aria-label="复制笔记"
      title="复制笔记"
      onClick={() => void onCopy(n.text)}
    >
      <Copy size={15} />
    </button>
  )
  const open = (n: Note) => {
    setOpened(n)
    dialog.current?.showModal()
  }
  const update = (patch: Partial<NoteView>) => onView({ ...view, page: 0, feature: 0, ...patch })
  const toc = (
    <aside className="notebook-index">
      <header>
        <h2>笔记书目</h2>
        <select
          value={bookSort}
          aria-label="书目排序"
          onChange={(e) =>
            onView({ ...view, bookSort: e.target.value === 'recent' ? 'recent' : 'count' })
          }
        >
          <option value="count">笔记最多</option>
          <option value="recent">最近笔记</option>
        </select>
      </header>
      <button type="button" aria-pressed={all} onClick={() => onFilter('book', '')}>
        <Library size={19} />
        全部书籍<small>{report.notes.length}</small>
      </button>
      <div>
        {books.map((b) => (
          <button
            key={b.id}
            title={b.title}
            type="button"
            aria-pressed={bookId === b.id}
            onClick={() => onFilter('book', b.id)}
          >
            {b.book ? <BookCover book={b.book} /> : <BookOpen size={20} />}
            <span>
              <strong>{b.book ? shortTitle(b.book) : b.title}</strong>
              <small>{b.author}</small>
            </span>
            <small>{b.entries.length}</small>
          </button>
        ))}
      </div>
    </aside>
  )
  const bookMenu = (
    <Select value={bookId} onValueChange={(v) => onFilter('book', v === '全部' ? '' : v)}>
      <SelectTrigger className="note-picker" aria-label="笔记来源书籍">
        <SelectValue>{title}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="全部">全部书籍</SelectItem>
        {books.map((b) => (
          <SelectItem key={b.id} value={b.id}>
            {b.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
  const filters = (
    <div className="note-filters">
      <div className="reading-segments">
        {(
          [
            ['全部', '全部'],
            ['highlight', '划线'],
            ['thought', '想法'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={type === id}
            onClick={() => update({ type: id })}
          >
            {label}
          </button>
        ))}
      </div>
      <span
        role="status"
        className={!wall && !keyword && !month && type === '全部' && !partial ? 'sr-only' : ''}
      >
        {matches.length ? `已读取笔记 · ${matches.length} 条${partial ? '（部分）' : ''}` : ''}
      </span>
      {clearButton}
      {(months.length > 0 || month) && (
        <select
          aria-label="笔记月份"
          value={month}
          onChange={(e) => onFilter('month', e.target.value)}
        >
          <option value="">{report.range.key.match(/^\d{4}$/) ? '全年' : '全部月份'}</option>
          {month && !months.includes(month) && <option>{month}</option>}
          {months.map((m) => (
            <option value={m} key={m}>
              {m}
            </option>
          ))}
        </select>
      )}
      <select
        aria-label="笔记排序"
        value={!wall && order === 'rotate' ? 'recent' : order}
        onChange={(e) => update({ order: e.target.value as NoteView['order'] })}
      >
        {wall && <option value="rotate">按书轮换</option>}
        <option value="recent">最新在前</option>
        <option value="oldest">最早在前</option>
      </select>
    </div>
  )
  const flip = (next: number) => {
    onView({ ...view, page: next })
    window.scrollTo(0, 0)
  }
  const pagination = pages > 1 && (
    <div className="steps notebook-pages">
      <button
        type="button"
        aria-label="上一页"
        disabled={!current}
        onClick={() => flip(current - 1)}
      >
        <ChevronLeft size={16} />
      </button>
      {current + 1} / {pages}
      <button
        type="button"
        aria-label="下一页"
        disabled={current + 1 >= pages}
        onClick={() => flip(current + 1)}
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
  const error = !matches.length && (
    <p role="status" className="empty-state">
      {empty}
    </p>
  )
  return (
    <div className={wall ? 'notebook wall-mode' : 'notebook book-mode'}>
      {wall && (
        <div className="notebook-tools">
          {bookMenu}
          {filters}
        </div>
      )}
      {copyMessage && !opened && <p role="status">{copyMessage}</p>}
      {!wall ? (
        <div className="notebook-layout">
          {toc}
          <section className="journal">
            <BookHeading
              book={selected}
              title={bookMenu}
              author={selected?.author ?? source?.author}
              entries={entries}
            />
            {filters}
            {error}
            <div className="journal-entries">
              {visible.map((n) => (
                <TextNote
                  key={n.id}
                  note={n}
                  source={all && <Link to={notesFor(n.bookId)}>《{n.title}》</Link>}
                  monthPath={!all && !month ? monthPath : undefined}
                  copy={renderCopy(n)}
                />
              ))}
            </div>
            {pagination}
          </section>
        </div>
      ) : (
        <>
          {error}
          {featured && (
            <section className="wall-lead">
              <div>
                <header>
                  <h2>
                    <Quote size={18} fill="currentColor" />
                    {featured.type === 'highlight' ? '划线回顾' : '想法回顾'}
                  </h2>
                  {pool.length > 1 && (
                    <button
                      type="button"
                      onClick={() => update({ feature: (feature + 1) % pool.length })}
                    >
                      <RefreshCw size={14} />
                      换一条
                    </button>
                  )}
                </header>
                <button type="button" className="feature-text" onClick={() => open(featured)}>
                  {featured.text}
                </button>
                <Link to={notesFor(featured.bookId)}>
                  《{featured.title}》 {featured.author}　·　{featured.date}
                </Link>
              </div>
              <img src={`${import.meta.env.BASE_URL}study/lamp.webp`} alt="" />
            </section>
          )}
          {pagination}
          <div className="wall-entries">
            {visible.map((n) => {
              const book = allBooks.get(n.bookId)
              return (
                <article key={n.id} className="note-slip">
                  <header>
                    <NoteKind note={n} />
                    <time>{n.date}</time>
                    {renderCopy(n)}
                  </header>
                  <button type="button" className="slip-text" onClick={() => open(n)}>
                    {n.text}
                  </button>
                  <footer>
                    <Link to={notesFor(n.bookId)}>
                      {book && <BookCover book={book} />}
                      <span>
                        <strong>{book ? shortTitle(book) : n.title}</strong>
                        <small>{n.author}</small>
                      </span>
                    </Link>
                    <button type="button" aria-label="展开笔记" onClick={() => open(n)}>
                      <ArrowUpRight size={17} />
                    </button>
                  </footer>
                </article>
              )
            })}
          </div>
          <dialog
            className="book-dialog note-dialog"
            ref={dialog}
            closedby="any"
            aria-label="阅读笔记"
            onClose={() => setOpened(undefined)}
          >
            {opened && (
              <>
                <header>
                  <h2>{opened.title}</h2>
                  <button type="button" aria-label="关闭" onClick={() => dialog.current?.close()}>
                    <X size={18} />
                  </button>
                </header>
                <p className="note-source">{opened.author}</p>
                <TextNote note={opened} source={null} copy={renderCopy(opened)} />
                {copyMessage && <p role="status">{copyMessage}</p>}
                <footer>
                  {opened.date && (
                    <Link className="text-link" to={monthPath(opened.date.slice(0, 7))}>
                      查看 {Number(opened.date.slice(5, 7))} 月明细
                    </Link>
                  )}
                  <Link className="text-link" to={notesFor(opened.bookId)}>
                    同书笔记
                    <ChevronRight size={15} />
                  </Link>
                </footer>
              </>
            )}
          </dialog>
        </>
      )}
    </div>
  )
}
