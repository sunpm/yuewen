import { api } from '@client/api'
import {
  Archive,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  KeyRound,
  Link2,
  Link2Off,
  LoaderCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ConfirmRemoval } from '@/components/confirm-removal'
import { Button } from '@/components/ui/button'
import { message, refreshConnections, useConnections } from '@/lib/business'

export default function Settings() {
  const connection = useConnections()
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [cleared, setCleared] = useState(false)
  const configured = connection.data?.instance.status === 'valid'
  const checking = connection.isFetching
  const StatusIcon = checking
    ? LoaderCircle
    : connection.error
      ? CircleAlert
      : configured
        ? KeyRound
        : Link2Off
  async function clear() {
    setBusy(true)
    setError('')
    try {
      await api('/session/reports', { method: 'DELETE' })
      setConfirm(false)
      setCleared(true)
      await refreshConnections()
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="reading-page settings-page">
      <header className="flex items-end justify-between">
        <h1 className="page-title">连接设置</h1>
        <img src={`${import.meta.env.BASE_URL}study/cat.webp`} alt="" />
      </header>
      <div className="setting-row">
        <Link2 />
        <div>
          <h2>微信读书连接</h2>
          <p>
            {connection.error
              ? message(connection.error)
              : !checking && !configured
                ? '请联系部署者添加微信读书读取授权。'
                : '微信读书授权由实例部署者管理。'}
          </p>
        </div>
        <div className="setting-actions">
          <span
            className={connection.error ? 'text-destructive' : 'text-primary'}
            role={connection.error ? 'alert' : 'status'}
          >
            <StatusIcon size={15} className={checking ? 'motion-safe:animate-spin' : ''} />
            {checking
              ? '正在检查连接…'
              : connection.error
                ? '连接检查失败'
                : configured
                  ? '已配置（尚未验证有效性）'
                  : '尚未配置'}
          </span>
          <Button variant="outline" disabled={checking} onClick={() => void connection.refetch()}>
            <RefreshCw />
            {checking ? '正在检查…' : '重新检查'}
          </Button>
        </div>
      </div>
      <div className="setting-row">
        <KeyRound />
        <h2>读取授权</h2>
        <div className="setting-actions">
          <a
            className="text-link"
            href="https://weread.qq.com/r/weread-skills"
            target="_blank"
            rel="noreferrer"
          >
            获取微信读书读取授权
            <ExternalLink size={14} />
          </a>
          <a
            className="text-link"
            href="https://read.sunpm.me/docs/connection/"
            target="_blank"
            rel="noreferrer"
          >
            连接指南
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
      <div className="setting-row">
        <BookOpen />
        <div>
          <h2>当前报告</h2>
          <p>采集结果保留两小时，阅读统计自动保存。</p>
        </div>
        <Button variant={configured && !connection.error ? 'default' : 'outline'} asChild>
          <Link to="/overview?connection=instance">
            查看报告
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="setting-row">
        <Archive />
        <div>
          <h2>历史报告</h2>
          <p>要保留整份报告，请在阅读概览中保存或下载。</p>
        </div>
        <Link className="text-link" to="/archives">
          查看历史报告
          <ChevronRight size={15} />
        </Link>
      </div>
      <div className="setting-row">
        <Trash2 />
        <div>
          <h2>清除当前报告</h2>
          <p>阅读统计和已保存的报告将保留。</p>
        </div>
        {cleared ? (
          <span role="status" className="text-sm text-muted-foreground">
            已清除
          </span>
        ) : (
          <Button
            variant="outline"
            className="border-destructive/40 text-destructive hover:text-destructive"
            onClick={() => {
              setError('')
              setConfirm(true)
            }}
          >
            清除
          </Button>
        )}
      </div>
      {confirm && (
        <ConfirmRemoval
          title="确认清除当前报告？"
          description="阅读统计和已保存的报告将保留。"
          confirm={busy ? '正在清除…' : '确认清除当前报告'}
          busy={busy}
          error={error}
          onClose={() => setConfirm(false)}
          onConfirm={clear}
        />
      )}
    </section>
  )
}
