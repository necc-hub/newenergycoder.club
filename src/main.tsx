import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Sentry 改为浏览器空闲时动态加载：避免 ~10KB 的 sentry chunk 被所有页面首屏 modulepreload
const scheduleSentry = () => {
  import('./lib/sentry')
    .then(({ initSentry }) => initSentry())
    .catch((e) => console.error('[Bootstrap] Sentry 初始化失败，继续启动：', e))
}
if (typeof window !== 'undefined') {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(scheduleSentry, { timeout: 3000 })
  } else {
    setTimeout(scheduleSentry, 1500)
  }
}

// 新版本部署后，旧标签页中的动态 import 会因 chunk 哈希变化而失败，
// 监听 vite:preloadError 自动刷新加载新版本，避免白屏错误页
window.addEventListener('vite:preloadError', (event) => {
  try {
    const key = 'nec:preload-reloaded'
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch {
    return // 无法持久化标记时不刷新，避免死循环
  }
  event.preventDefault()
  window.location.reload()
})

if (import.meta.env.DEV) {
  void import('./lib/performance').then(({ performanceMonitor, observePageVisibility }) => {
    performanceMonitor.init()
    observePageVisibility()
  }).catch(error => console.warn('[Bootstrap] 性能监控初始化失败：', error))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
