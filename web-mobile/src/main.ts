import '@client/fonts.css'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { Locale } from 'vant'
import zhCN from 'vant/es/locale/lang/zh-CN'
import App from './App.vue'
import { reportScroll } from '@client/reportScroll'
import './style.css'

Locale.use('zh-CN', zhCN)
const reading = () => import('./pages/Reading.vue')
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: () => import('./pages/Home.vue') },
    { path: '/settings', component: () => import('./pages/Settings.vue') },
    ...['demo', 'overview', 'report', 'shelf', 'notes'].map((path) => ({
      path: `/${path}`,
      component: reading,
    })),
    { path: '/:pathMatch(.*)*', component: () => import('./pages/NotFound.vue') },
  ],
  scrollBehavior: reportScroll,
})
const viewTitles = new Map([
  ['overview', '阅读概览'],
  ['shelf', '我的书架'],
  ['notes', '阅读笔记'],
  ['report', '深度报告'],
])
router.beforeEach((to) => {
  // Normalize Vue Router's case-insensitive matches before a report can be requested.
  const matched = to.matched[0]?.path
  if (matched && !matched.includes(':') && matched !== to.path)
    return { path: matched, query: to.query, hash: to.hash, replace: true }
  const view = to.query.view
  if (
    to.path === '/demo' &&
    view !== undefined &&
    (typeof view !== 'string' || !viewTitles.has(view))
  )
    return { path: to.path, query: { ...to.query, view: 'overview' }, hash: to.hash, replace: true }
})
router.afterEach((to) => {
  const demo = to.path === '/demo'
  const view = demo ? String(to.query.view ?? 'overview') : to.path.slice(1)
  const title = viewTitles.get(view) ?? (view === 'settings' ? '连接设置' : '随身阅读档案')
  document.title = `${title}${demo ? ' · 示例' : ''} · 阅纹`
})
createApp(App).use(router).mount('#app')
