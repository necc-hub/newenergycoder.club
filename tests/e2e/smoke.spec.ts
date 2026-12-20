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
  await page.locator('.team-card').first().click()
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

test('markdown viewer renders code blocks on demand', async ({ page }) => {
  await page.goto('/markdown')
  await expect(page.locator('#root')).not.toBeEmpty()
  await expect(page.locator('pre').first()).toBeVisible({ timeout: 15_000 })
  expect(await page.locator('code').count()).toBeGreaterThan(0)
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
