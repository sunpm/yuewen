import {
  Archive,
  BookOpen,
  ChartNoAxesCombined,
  Home,
  Library,
  NotebookPen,
  Settings,
} from 'lucide-react'

export const navigation = [
  { path: '/', title: '首页', icon: Home },
  { path: '/overview', title: '阅读概览', icon: BookOpen },
  { path: '/report', title: '深度报告', icon: ChartNoAxesCombined },
  { path: '/shelf', title: '我的书架', icon: Library },
  { path: '/notes', title: '阅读笔记', icon: NotebookPen },
] as const

export const instanceNavigation = [
  { path: '/archives', title: '历史报告', icon: Archive },
  { path: '/settings', title: '连接设置', icon: Settings },
] as const

export const reportViews = ['overview', 'report', 'shelf', 'notes'] as const

export const publicDemo = import.meta.env.BASE_URL === '/me/'

export function isDemoPath(pathname: string) {
  const path = pathname.replace(/\/+$/, '')
  if (publicDemo && path === '') return true
  try {
    return decodeURI(path).toLowerCase() === '/demo'
  } catch {
    return false
  }
}

export function reportView(pathname: string, search: string) {
  const path = pathname.replace(/\/+$/, '')
  const view =
    isDemoPath(path) || path.startsWith('/archives/')
      ? new URLSearchParams(search).get('view')
      : path.slice(1)
  return reportViews.find((item) => item === view) ?? 'overview'
}

export function readingPath(pathname: string, search: string, view: string) {
  const params = new URLSearchParams(search)
  for (const key of [...params.keys()])
    if (!['range', 'view', 'source', 'connection', 'book', 'month'].includes(key))
      params.delete(key)
  const demo = publicDemo || isDemoPath(pathname)
  const archive = !publicDemo && pathname.startsWith('/archives/')
  if (demo || archive) params.set('view', view)
  else params.delete('view')
  if (view !== 'notes') {
    params.delete('book')
    params.delete('month')
  }
  return {
    pathname: publicDemo ? '/' : archive ? pathname : demo ? '/demo' : `/${view}`,
    search: `?${params}`,
  }
}

export function pageTitle(pathname: string, search = '') {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (publicDemo && !isDemoPath(path)) return '页面未找到'
  if (path.startsWith('/archives/')) return '历史报告'
  if (isDemoPath(path))
    return (
      navigation.find((item) => item.path === `/${reportView(path, search)}`)?.title ?? '阅读概览'
    )
  return (
    [...navigation, ...instanceNavigation].find((item) => item.path === path)?.title ?? '页面未找到'
  )
}
