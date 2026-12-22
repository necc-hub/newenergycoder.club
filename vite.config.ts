import path from "path"
import fs from "node:fs"
import type { IncomingMessage, ServerResponse } from "node:http"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { getManualChunk } from "./build/manualChunks.js"

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader("Content-Type", "application/json; charset=utf-8")
  res.setHeader("Cache-Control", "no-store")
  res.end(JSON.stringify(body))
}

function robopediaDevDataPlugin(): Plugin {
  let cachedParts: Array<Record<string, unknown>> | null = null

  const loadParts = (rootDir: string) => {
    if (cachedParts) return cachedParts
    const catalogDir = path.join(rootDir, ".robopedia", "snapshot", "data", "catalog")
    const files: string[] = []
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else if (entry.name.endsWith(".json")) files.push(full)
      }
    }
    walk(catalogDir)
    const items: Array<Record<string, unknown>> = []
    for (const file of files) {
      const data = JSON.parse(fs.readFileSync(file, "utf8"))
      if (!Array.isArray(data)) continue
      for (const item of data) {
        if (!item || typeof item !== "object") continue
        const specs = { ...((item.specs as Record<string, unknown>) || {}) }
        const compact: Record<string, unknown> = { ...item }
        delete specs.image_url
        delete specs.doc_pdf
        delete compact.notes
        delete compact.search
        delete compact.origin
        items.push({ ...compact, specs })
      }
    }
    cachedParts = items
    return items
  }

  return {
    name: "robopedia-dev-data",
    apply: "serve",
    configureServer(server) {
      const rootDir = server.config.root
      server.middlewares.use(
        (req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => {
          const url = (req.url || "").split("?")[0]
          if (url !== "/__robopedia/status" && url !== "/__robopedia/parts") return next()

          try {
            const pathsFile = path.join(rootDir, ".robopedia", "paths.json")
            const lockFile = path.join(rootDir, "robopedia.lock.json")
            if (!fs.existsSync(pathsFile)) {
              return sendJson(res, 503, {
                ok: false,
                message: "尚未生成本地快照，请先运行 pnpm robopedia:sync",
              })
            }
            const paths = JSON.parse(fs.readFileSync(pathsFile, "utf8"))
            const lock = JSON.parse(fs.readFileSync(lockFile, "utf8"))
            if (url === "/__robopedia/status") {
              return sendJson(res, 200, {
                ok: true,
                dataVersion: paths.dataVersion,
                semanticsVersion: paths.semanticsVersion,
                counts: paths.counts,
                dbPath: paths.dbPath,
                snapshotDir: paths.snapshotDir,
                license: lock.license || "AGPL-3.0",
              })
            }
            return sendJson(res, 200, loadParts(rootDir))
          } catch (err) {
            return sendJson(res, 500, { ok: false, message: String(err) })
          }
        },
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), robopediaDevDataPlugin()],
  base: '/',
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
    // 确保只加载单实例的 React，避免依赖中重复引入导致运行时异常
    dedupe: ["react", "react-dom"],
  },
  server: {
    // 配置静态文件服务
    fs: {
      allow: ['..']
    },
    proxy: {
      // 高德地图API代理配置
      '/_AMapService': {
        target: 'https://restapi.amap.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/_AMapService/, ''),
        configure: (proxy, __options) => {
          proxy.on('proxyReq', (proxyReq, __req, __res) => {
            // 添加安全密钥到请求参数
            const url = new URL(proxyReq.path || '', 'https://restapi.amap.com')
            url.searchParams.append('jscode', '56b9003040769f3afb14593ca6c4a8ae')
            proxyReq.path = url.pathname + url.search
          })
        }
      }
    }
  },
  // 配置静态文件服务
  publicDir: 'public',
  assetsInclude: ['**/*.md'],
  build: {
    // 启用代码分割
    rollupOptions: {
      output: {
        // Rolldown groups are evaluated by priority (higher first), then
        // declaration order. Monitoring stays in its own chunk instead of
        // being captured by the broad React group below.
        codeSplitting: {
          groups: [
            {
              name: "sentry",
              test: /node_modules[\\/].*@sentry[\\/]/,
              priority: 100,
            },
            {
              name: (id: string) => getManualChunk(id) ?? undefined,
              debugName: "app-vendor-groups",
              test: /node_modules[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
    // 启用压缩
    minify: 'terser',
    // 移除 console 和 debugger
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    // 启用 gzip 压缩提示
    reportCompressedSize: true,
    // 设置 chunk 大小警告限制 (KB) - 调整以适应当前文件大小
    chunkSizeWarningLimit: 1000,
    // 优化构建性能
    target: 'esnext',
    sourcemap: false,
    // CSS 代码分割
    cssCodeSplit: true,
    // 预加载模块
    modulePreload: {
      polyfill: true,
      // Markdown is only needed on docs routes. Keep these chunks out of the
      // entry preload list; they still load on demand when a docs page opens.
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (dep) =>
            !dep.includes("react-markdown") &&
            !dep.includes("markdown-processors"),
        ),
    },
    // 资源内联阈值
    assetsInlineLimit: 4096,
  }
})
