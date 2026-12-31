import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
test('示例书架筛选、详情、笔记和主题', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByRole('link', { name: '连接我的阅读' })).toBeVisible()
  await page.getByRole('link', { name: '先翻翻示例' }).click()
  await expect(page.getByRole('heading', { name: '2025 阅读年鉴' })).toBeVisible()
  await page.getByRole('link', { name: '我的书架', exact: true }).click()
  await page.getByLabel('搜索书名或作者').fill(' 三体全集　')
  await expect(page.locator('.book-item')).toHaveCount(1)
  await page.locator('.book-trigger').click()
  await expect(page.getByRole('dialog')).toContainText('三体全集')
  await page.getByRole('button', { name: '关闭书籍详情' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.locator('.book-trigger').click()
  await page.getByRole('link', { name: /翻看这本书的笔记/ }).click()
  await expect(page).toHaveURL(/book=/)
  const selectedBook = await page.getByLabel('笔记来源书籍').innerText()
  expect(selectedBook).toContain('三体全集')
  await page.reload()
  await expect(page.getByLabel('笔记来源书籍')).toHaveText(selectedBook)
  await page.getByRole('button', { name: '清除筛选' }).click()
  await expect(page.getByLabel('笔记来源书籍')).toHaveText('全部书籍')
  await page.getByLabel('搜索划线与想法').fill('不可能出现的示例文字')
  await expect(page.getByText(/没有找到匹配的笔记|没有匹配项/)).toBeVisible()
  await page.getByRole('button', { name: '清除筛选' }).click()
  await expect(page.locator('.note-item').first()).toBeVisible()
  await page.locator('.theme-option[title="深色"]').click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.locator('.theme-option[title="浅色"]')).toBeVisible()
  expect(errors).toEqual([])
})
test('27 个报告模块、周期变化和 JSON 下载', async ({ page }) => {
  await page.goto('/demo?view=report')
  let modules = 0
  for (const name of ['时间', '偏好', '书架', '笔记']) {
    await page
      .getByRole('group', { name: '报告章节' })
      .getByRole('button', { name: new RegExp(`^${name}`) })
      .click()
    modules += await page.locator('[data-module]').count()
  }
  expect(modules).toBe(27)
  await page.getByLabel('统计范围').click()
  await page.getByRole('option', { name: '本月', exact: true }).click()
  await page.locator('.download-preview summary').click()
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: 'JSON', exact: true }).click()
  const download = await pending
  const data = JSON.parse(await readFile((await download.path())!, 'utf8'))
  expect(data.meta.sampleReport).toBe(true)
  expect(data.range.key).toBe('monthly')
  expect(data.modules).toHaveLength(27)
  expect(data.notes).toHaveLength(0)
})
test('首页与报告没有横向溢出，主按钮文字有对比', async ({ page }, testInfo) => {
  for (const path of [
    '/',
    '/demo',
    '/demo?view=report',
    '/demo?view=shelf',
    '/demo?view=notes',
    '/settings',
  ]) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    const sizes = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      viewport: innerWidth,
    }))
    expect(sizes.scroll).toBeLessThanOrEqual(sizes.viewport + 1)
  }
  await page.goto('/')
  const button = page.getByRole('link', { name: '连接我的阅读' })
  const colors = await button.evaluate((el) => ({
    color: getComputedStyle(el).color,
    background: getComputedStyle(el).backgroundColor,
  }))
  expect(colors.color).not.toBe(colors.background)
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true })
  await page.goto('/demo')
  await expect(page.locator('.month-strip .day-bars').first()).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('overview.png'), fullPage: true })
})
test('连接设置无需应用登录', async ({ page }) => {
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: '微信读书连接' })).toBeVisible()
  await expect(page.locator('input[type=email], input[type=password]')).toHaveCount(0)
  await expect(page.getByText('尚未配置', { exact: false })).toBeVisible()
})

test('HTML 下载可以离线打开，正文与图表仍可读', async ({ page, context }) => {
  await page.goto('/demo')
  await page.locator('.download-preview summary').click()
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: 'HTML', exact: true }).click()
  const file = await pending
  const html = await readFile((await file.path())!, 'utf8')
  await context.setOffline(true)
  await page.setContent(html)
  await expect(page.getByRole('heading', { name: /阅读记录/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: '划线精选' })).toBeVisible()
  expect(await page.locator('svg').count()).toBeGreaterThan(15)
  expect(await page.locator('script, link[href], img[src]').count()).toBe(0)
})

test('桌面目标宽度和深色报告没有横向溢出', async ({ page }, testInfo) => {
  await page.goto('/demo?view=report')
  for (const width of [1920, 1440, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.locator('h1')).toBeVisible()
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      viewport: innerWidth,
    }))
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport + 1)
  }
  await page.locator('.theme-option[title="深色"]').click()
  await expect(page.locator('.report-chart svg').first()).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('report-desktop-dark.png'), fullPage: true })
})

test('窄屏概览保留跨年信息和键盘下载操作', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 })
  await page.goto('/demo')
  const months = page.locator('.month-strip button')
  await expect(months).toHaveCount(24)
  await expect(months.nth(1)).toHaveAccessibleName(/小时.*\d{4}.*月/)
  await page.evaluate(() => document.fonts.ready)
  expect(await page.locator('.site-header').evaluate((el) => el.clientHeight)).toBeLessThan(140)
  await page.getByRole('link', { name: '跳至主要内容' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
  const download = page.locator('.download-preview summary')
  await download.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.download-preview[open]')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(download).toBeFocused()
  await expect(page.locator('.download-preview[open]')).toHaveCount(0)
  for (const width of [320, 541, 961, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    const rows = await months.evaluateAll((buttons) => {
      const seen = new Set<number>()
      return buttons.every((button) => {
        const label = button.lastElementChild as HTMLElement
        const top = button.getBoundingClientRect().top
        const first = !seen.has(top)
        seen.add(top)
        return (!first || /\d{4}/.test(label.innerText)) && label.offsetHeight < 28
      })
    })
    expect(rows).toBe(true)
  }
})

test('示例链接大小写和尾斜线不触发实例请求', async ({ page }) => {
  const requests: string[] = []
  await page.route('**/api/**', (route) => {
    requests.push(new URL(route.request().url()).pathname)
    return route.abort()
  })
  for (const path of ['/DEMO', '/demo/']) {
    await page.goto(`${path}?view=shelf`)
    await expect(page.locator('.book-item').first()).toBeVisible()
    await page.reload()
    await expect(page.locator('.book-item').first()).toBeVisible()
  }
  expect(requests).toEqual([])
})
