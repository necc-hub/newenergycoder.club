import { test, expect } from '@playwright/test'

const routes = ['/', '/team', '/projects', '/resources', '/join', '/learning']

for (const route of routes) {
  test(`${route} mounts without console errors`, async ({ page }) => {
    const errors: string[] = []
    const failedRequests: string[] = []
    const requestErrors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      // Third-party image hosts are outside the app's control. Fail on app
      // exceptions below; keep network diagnostics for actionable errors.
      if (msg.type() === 'error' && !msg.text().startsWith('Failed to load resource')) {
        errors.push(msg.text())
      }
    })
    page.on('requestfailed', (request) => {
      const url = request.url()
      // @vercel/analytics 与 @vercel/speed-insights 注入的 /_vercel/* 脚本只在
      // Vercel 运行时存在，本地 preview / CI 中必然 404（ERR_ABORTED），不属于故障
      if (url.includes('/_vercel/')) return
      if (url.startsWith('http://127.0.0.1:4173') || url.includes('cdn.newenergycoder.club')) {
        requestErrors.push(`${request.method()} ${url}: ${request.failure()?.errorText}`)
      }
    })
    page.on('response', (res) => {
      // 同上：Vercel 注入脚本在非 Vercel 环境的 404 不计入
      if (res.status() === 404 && !res.url().includes('/_vercel/')) failedRequests.push(res.url())
    })

    await page.goto(route)
    await expect(page.locator('#root')).not.toBeEmpty()
    await page.waitForTimeout(2500) // allow lazy chunks + entrance animations
    expect(errors, `console errors on ${route}; 404s: ${failedRequests.join(', ')}`).toEqual([])
    expect(requestErrors, `local/CDN request failures on ${route}`).toEqual([])
    if (route === '/projects') {
      expect(failedRequests, 'unexpected 404s on /projects').toEqual([])
    }
  })
}

test('member cards navigate to a shareable profile', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/team')
  await expect(page.locator('#root')).not.toBeEmpty()
  await page.locator('.team-card').first().locator('.member-avatar-zoom').click()
  await expect(page).toHaveURL(/\/team\/member\/darrenpig$/)
  await expect(page.locator('body')).toContainText('DarrenPig', { timeout: 10_000 })
  expect(errors).toEqual([])
})

test('recruit roster preview mounts', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/team/roster')
  await expect(page.locator('#root')).not.toBeEmpty()
  await page.waitForTimeout(2500)
  expect(errors).toEqual([])
})

test('data hub mounts with shared navigation and links', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/data')
  await expect(page.locator('h1').first()).toContainText('数据与选型中心', { timeout: 15_000 })
  await expect(page.getByRole('navigation', { name: '数据站导航' })).toBeVisible()
  expect(errors).toEqual([])
})

test('technical docs load markdown and syntax highlighting', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/docs/technical/development-guide')
  await expect(page.locator('h1').first()).toContainText('开发指南', {
    timeout: 15_000,
  })
  expect(await page.locator('pre').count()).toBeGreaterThan(10)
  expect(errors).toEqual([])
})

test('light and dark themes apply distinct background colors', async ({ page }) => {
  await page.goto('/')

  await page.evaluate(() => {
    localStorage.setItem('theme', 'dark')
    location.reload()
  })
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.waitForTimeout(1500)
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)

  await page.evaluate(() => {
    localStorage.setItem('theme', 'light')
    location.reload()
  })
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.waitForTimeout(1500)
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)

  expect(darkBg).not.toEqual(lightBg)
  // 品牌规范 v1.0：暗黑端深墨青 #070A1D，浅色端雾灰蓝 hsl(220 33% 97%)
  expect(darkBg).toBe('rgb(7, 10, 29)')
  expect(lightBg).toBe('rgb(245, 247, 250)')
})

test('SPA navigation to team renders without a full reload error', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/')
  await expect(page.locator('#root')).not.toBeEmpty()
  await page.goto('/team')
  await expect(page.locator('#root')).not.toBeEmpty()
  await page.waitForTimeout(2000)
  expect(errors).toEqual([])
})

test('sponsor evidence and media archive keep source relationships clear', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('language')) localStorage.setItem('language', 'zh')
  })
  await page.goto('/sponsors')
  await expect(page.getByRole('heading', { name: '媒体报道与案例视频' })).toBeVisible()
  await expect(page.locator('#rt-thread')).toContainText('RT-Thread 官方项目视频')
  await expect(page.locator('#rt-thread')).toContainText('不作为资金或实物赞助凭证')
  await expect(page.locator('#unitree')).toContainText('接触 / 洽谈中')
  await expect(page.locator('#benq')).toContainText('支持明细待确认')
  await expect(page.locator('#record-benq')).toContainText('支持物品与交付状态待双方确认')
  await expect(page.locator('#record-benq')).toContainText('案例成果')
  await expect(page.locator('#record-benq')).toContainText('明基显示器众测体验（CSDN）')
  await expect(page.locator('#record-benq')).toContainText('长期赞助明细仍待确认')
  await expect(page.locator('#record-ebaina')).toContainText('星闪手柄工程已在公开仓库开源')
  const anchorIds = await page.locator('main [id]').evaluateAll((elements) =>
    elements.map((element) => element.id),
  )
  expect(new Set(anchorIds).size).toBe(anchorIds.length)

  const archive = page.getByRole('region', { name: '媒体报道与案例视频' })
  const videos = archive.locator('video[preload="none"][loading="lazy"][controls]')
  await expect(videos).toHaveCount(3)
  await expect(archive.locator('article')).toHaveCount(9)
  await expect(archive.locator('ol > li')).toHaveCount(9)
  await expect(page.getByRole('link', { name: 'RT-Thread 官方项目视频' })).toHaveAttribute(
    'href',
    'https://www.bilibili.com/video/BV13vMczoEGP/',
  )
  await expect(page.getByText('【一个萝卜一个坑】常州工学院，临时起意？一拍即合！一声号响，八方来援！')).toBeVisible()

  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Media reports & project videos' })).toBeVisible()
  await expect(page.locator('#rt-thread')).toContainText('Official RT-Thread project video')
  await expect(page.locator('#unitree')).toContainText('In discussion')
})
