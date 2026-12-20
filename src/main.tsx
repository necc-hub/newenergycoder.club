import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { performanceMonitor, observePageVisibility } from './lib/performance'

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
window.addEventListener('vite:preloadError', () => {
  window.location.reload()
})

// 初始化性能监控（容错保护）
try {
  performanceMonitor.init();
  observePageVisibility();
} catch (e) {
  console.warn('[Bootstrap] 性能监控初始化失败：', e);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
