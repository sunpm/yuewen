import { api } from '@client/api'
import { ARCHIVE_LIMIT, type ArchiveSummary } from '@shared/archive'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ArchiveLibrary } from '@/components/archive-library'
import { ConfirmRemoval } from '@/components/confirm-removal'
import { Button } from '@/components/ui/button'
import {
  archiveQuery,
  errorCode,
  flow,
  message,
  online,
  queries,
  stopPrivate,
  useAction,
  useConnections,
  write,
} from '@/lib/business'
import { WorkspaceContent } from '@/pages/workspace'

const date = (value: string) =>
  new Date(value).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
type ArchiveList = { items: ArchiveSummary[]; limit: number; maxBytes: number }

export default function Archives() {
  const { id } = useParams()
  const location = useLocation()
  const connections = useConnections()
  const instance = connections.data?.instance
  const context = instance?.context
  const enabled = !!context && !connections.isFetching && !connections.isError
  const snapshot = archiveQuery(context, id)
  const [confirmationId, setConfirmationId] = useState<string>()
  const [error, setError] = useState('')
  const action = useAction()
  const mounted = useRef(true)
  const list = useQuery({
    queryKey: ['private', context, 'archives', 'list'],
    enabled: enabled && !id,
    queryFn: ({ signal }) => api<ArchiveList>('/archives', { signal }),
  })
  const confirmation = list.data?.items.find((item) => item.id === confirmationId)
  const detail = useQuery({ ...snapshot, enabled: enabled && !!id })
  const currentError = connections.error ?? (id ? detail.error : list.error)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      stopPrivate()
    }
  }, [])

  async function remove(archiveId: string) {
    if (action.isPending || !enabled) return
    const run = flow.generation
    setError('')
    try {
      await action.run(async () => {
        await write(() => {
          if (!mounted.current || run !== flow.generation)
            throw new DOMException('页面已变化', 'AbortError')
          return api(`/archives/${archiveId}`, { method: 'DELETE' })
        })
        if (!mounted.current || run !== flow.generation) return
        setConfirmationId(undefined)
        await list.refetch()
        queries.removeQueries({ queryKey: ['private', context, 'archives', archiveId] })
      })
    } catch (value) {
      if (mounted.current && run === flow.generation) setError(message(value))
    }
  }
  async function readSnapshot() {
    online()
    const run = flow.generation
    try {
      const value = await queries.fetchQuery(snapshot)
      if (!mounted.current || run !== flow.generation)
        throw new DOMException('页面已变化', 'AbortError')
      return { id: value.id, version: 0, keyVersion: 0, report: value.report }
    } catch (value) {
      if (['ACCESS_REQUIRED', 'ARCHIVE_NOT_FOUND'].includes(errorCode(value))) {
        queries.removeQueries({ queryKey: snapshot.queryKey })
        setError(message(value))
      }
      throw value
    }
  }
  const heading = <h1 className="page-title">历史报告</h1>
  if (connections.isFetching || (enabled && (id ? detail.isPending : list.isPending)))
    return (
      <>
        {heading}
        <p className="route-loading" role="status">
          正在读取历史报告…
        </p>
      </>
    )
  if (currentError)
    return (
      <>
        {heading}
        <section className="empty-state">
          <p role="alert">{message(currentError)}</p>
          {errorCode(currentError) === 'ACCESS_REQUIRED' ? (
            <Link className="text-link" to={location.pathname + location.search}>
              重新通过部署访问保护
            </Link>
          ) : (
            <Button
              onClick={() =>
                void (connections.isError
                  ? connections.refetch()
                  : id
                    ? detail.refetch()
                    : list.refetch())
              }
            >
              重试
            </Button>
          )}
          {id && (
            <Link className="text-link" to="/archives">
              返回历史报告
            </Link>
          )}
        </section>
      </>
    )
  if (!instance)
    return (
      <>
        {heading}
        <section className="empty-state">
          <p>通过部署访问保护后查看已保存报告。</p>
          <Link className="text-link" to={location.pathname + location.search}>
            重新打开
          </Link>
        </section>
      </>
    )
  if (id) {
    const saved = detail.data
    if (!saved || error)
      return (
        <>
          {heading}
          <section className="empty-state">
            <p role="alert">{error || '存档不存在或已删除。'}</p>
            <Link className="text-link" to="/archives">
              返回历史报告
            </Link>
          </section>
        </>
      )
    return (
      <WorkspaceContent
        title="历史报告"
        status={
          <div className="data-panel archive-banner">
            <div className="archive-heading">
              <Link className="text-link" to="/archives">
                <ArrowLeft size={15} aria-hidden="true" />
                返回历史报告
              </Link>
              <div className="archive-chips">
                <span className="archive-chip">保存于 {date(saved.createdAt)}</span>
                <span className="archive-chip">
                  {saved.includeNotes ? '含笔记正文' : '未存笔记正文'}
                </span>
                <span className="archive-chip">
                  {saved.sourceStatus === 'completed' && saved.coverage.complete
                    ? '采集完成'
                    : '部分数据'}
                </span>
              </div>
            </div>
            <p className="archive-banner-meta">
              采集于 {date(saved.generatedAt)} · 笔记覆盖 {saved.coverage.loaded} /{' '}
              {saved.coverage.expected ?? '未知'} 本 · 只读快照
            </p>
          </div>
        }
        key={`${context}:${saved.id}:${location.key}`}
        report={saved.report}
        reading={{
          archive: { id: saved.id, includeNotes: saved.includeNotes },
          range: saved.range.key,
          sample: false,
          development: false,
          connection: 'instance',
          connections,
          task: null,
          busy: false,
          saving: false,
          completeReport: readSnapshot,
          bookDetail: async (bookId) => saved.report.books.find((book) => book.id === bookId) ?? {},
          touch: async () => {},
          loadNotes: async () => {},
        }}
      />
    )
  }

  return (
    <>
      <ArchiveLibrary
        items={list.data?.items ?? []}
        limit={list.data?.limit ?? ARCHIVE_LIMIT}
        context={instance.context}
        busy={action.isPending}
        onDelete={(saved) => {
          setError('')
          setConfirmationId(saved.id)
        }}
      />
      {confirmation && (
        <ConfirmRemoval
          title="删除这份存档？"
          description={`${confirmation.range.start || '起始日期未知'} — ${confirmation.range.end} · 保存于 ${date(confirmation.createdAt)}`}
          confirm="确认删除"
          busy={action.isPending}
          error={error}
          onClose={() => setConfirmationId(undefined)}
          onConfirm={() => remove(confirmation.id)}
        />
      )}
    </>
  )
}
