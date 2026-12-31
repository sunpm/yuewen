import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test('独立 Vant 首页、书架搜索、详情和笔记筛选', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/m/')
  await expect(page.getByRole('button', { name: '查看我的阅读' })).toBeVisible()
  await page.getByRole('button', { name: '先翻翻示例' }).click()
  await expect(page.getByRole('heading', { name: '我的阅读档案', exact: true })).toBeVisible()
  await page.getByRole('tab', { name: '书架', exact: true }).click()
  await expect(page.getByRole('searchbox')).toHaveCSS('font-size', '16px')
  await page.getByRole('searchbox', { name: '搜索书名或作者' }).fill(' 三体全集　')
  await expect(page.locator('.mobile-book')).toHaveCount(1)
  await page.locator('.mobile-book').click()
  await expect(page.getByRole('dialog', { name: '书籍详情' })).toContainText('三体全集')
  await page.getByRole('button', { name: '关闭书籍详情' }).click()
  await expect(page.getByRole('dialog', { name: '书籍详情' })).toBeHidden()
  await page.locator('.mobile-book').click()
  await page.getByRole('button', { name: '翻看这本书的笔记' }).click()
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/m/demo' &&
      url.searchParams.get('view') === 'notes' &&
      !!url.searchParams.get('book'),
  )
  await page.reload()
  await expect(page.locator('.van-dropdown-menu')).toContainText('三体全集')
  await page.getByRole('button', { name: '清除筛选' }).first().click()
  await expect(page).not.toHaveURL(/book=/)
  await page
    .locator('.mobile-note footer')
    .first()
    .evaluate((el) => {
      el.textContent = 'Chapter0123456789'.repeat(9)
    })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => innerWidth),
  )
  await page.getByRole('searchbox', { name: '搜索划线与想法' }).fill('没有这句话的原创测试')
  await expect(page.getByText('已读取的笔记中没有匹配项')).toBeVisible()
  await page.getByRole('button', { name: '清除筛选' }).click()
  await expect(page.locator('.mobile-note').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('27 个移动端模块和独立章节切换', async ({ page }) => {
  await page.goto('/m/demo?view=report')
  for (const [name, count] of [
    ['时间', 9],
    ['偏好', 6],
    ['书架', 6],
    ['笔记', 6],
  ] as const) {
    await page.getByRole('tab', { name, exact: true }).first().click()
    await expect(page.locator('[data-module]:visible')).toHaveCount(count)
  }
  await page.getByRole('button', { name: /统计范围，最近 24 个月/ }).click()
  await page.getByRole('button', { name: '本月', exact: true }).click()
  await expect(page.getByRole('button', { name: '统计范围' })).toHaveText(/本月/)
})

test('移动端 JSON 导出范围与笔记开关', async ({ page }) => {
  await page.goto('/m/demo')
  await page.getByRole('button', { name: /统计范围，最近 24 个月/ }).click()
  await page.getByRole('button', { name: '本月', exact: true }).click()
  await page.getByRole('button', { name: '下载示例报告' }).click()
  await page.getByRole('switch', { name: '附上全部已读取笔记' }).click()
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '下载 JSON', exact: true }).click()
  const file = await pending
  const data = JSON.parse(await readFile((await file.path())!, 'utf8'))
  expect(data.meta.sampleReport).toBe(true)
  expect(data.range.key).toBe('monthly')
  expect(data.modules).toHaveLength(27)
  expect(data.notes.length).toBeGreaterThan(0)
})

test('移动端 HTML 在断网后可读', async ({ page, context }) => {
  await page.goto('/m/demo')
  await page.getByRole('button', { name: '下载示例报告' }).click()
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '下载 HTML', exact: true }).click()
  const file = await pending
  const html = await readFile((await file.path())!, 'utf8')
  await context.setOffline(true)
  await page.setContent(html)
  await expect(page.getByRole('heading', { name: '划线精选' })).toBeVisible()
  expect(await page.locator('svg').count()).toBeGreaterThan(15)
  expect(await page.locator('script, link[href], img[src]').count()).toBe(0)
})

test('连接设置无需应用登录', async ({ page }) => {
  await page.goto('/m/settings')
  await expect(page.getByRole('heading', { name: '微信读书连接' })).toBeVisible()
  await expect(page.locator('input[type=email], input[type=password]')).toHaveCount(0)
  await expect(page.getByText('尚未配置', { exact: false })).toBeVisible()
})

test('手机宽度、底栏和明暗主题验证', async ({ page }, testInfo) => {
  for (const path of [
    '/m/',
    '/m/demo',
    '/m/demo?view=report',
    '/m/demo?view=shelf',
    '/m/demo?view=notes',
    '/m/settings',
  ]) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    for (const width of [320, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 844 })
      const sizes = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        viewport: innerWidth,
      }))
      expect(sizes.scroll).toBeLessThanOrEqual(sizes.viewport + 1)
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/m/')
  await page.screenshot({ path: testInfo.outputPath('mobile-home.png'), fullPage: true })
  await page.goto('/m/demo')
  await expect(page.locator('.report-chart svg')).toBeVisible()
  await expect(page.getByRole('tab', { name: '档案', exact: true })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('mobile-overview.png'), fullPage: true })
  await page.screenshot({ path: testInfo.outputPath('mobile-overview-viewport.png'), scale: 'css' })
  await page.getByRole('button', { name: /选择主题/ }).click()
  await page.getByText('深色', { exact: true }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.screenshot({ path: testInfo.outputPath('mobile-overview-dark.png'), fullPage: true })
  await page.screenshot({
    path: testInfo.outputPath('mobile-overview-dark-viewport.png'),
    scale: 'css',
  })
})

test('失效的示例视图回到概览，保留周期和示例身份', async ({ page }) => {
  await page.goto('/m/demo?view=obsolete&range=2025')
  await expect(page.locator('.mobile-stats')).toBeVisible()
  await expect(page).toHaveTitle('阅读概览 · 示例 · 阅纹')
  await expect(page).toHaveURL(/range=2025/)
  await page.getByRole('tab', { name: '书架', exact: true }).click()
  await page.reload()
  await expect(page).toHaveTitle('我的书架 · 示例 · 阅纹')
})

test('示例链接大小写和尾斜线不触发实例请求', async ({ page }) => {
  const requests: string[] = []
  await page.route('**/api/**', (route) => {
    requests.push(new URL(route.request().url()).pathname)
    return route.abort()
  })
  for (const path of ['/m/demo/', '/m/DEMO']) {
    await page.goto(`${path}?view=shelf`)
    await expect(page.locator('.mobile-book').first()).toBeVisible()
    await page.reload()
    await expect(page.locator('.mobile-book').first()).toBeVisible()
  }
  expect(requests).toEqual([])
})
