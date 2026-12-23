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

function sniffImageContentType(buf: Buffer): string {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg"
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png"
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "image/webp"
  if (buf.length >= 3 && buf.toString("ascii", 0, 3) === "GIF") return "image/gif"
  return "application/octet-stream"
}

function serveLocalImage(req: IncomingMessage, res: ServerResponse, dir: string, fileName: string): void {
  if (!fileName || path.basename(fileName) !== fileName || fileName.includes("..")) {
    res.statusCode = 400
    res.end("bad filename")
    return
  }
  const full = path.join(dir, fileName)
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    res.statusCode = 404
    res.end("not found")
    return
  }
  const buf = fs.readFileSync(full)
  res.statusCode = 200
  res.setHeader("Content-Type", sniffImageContentType(buf))
  res.setHeader("Content-Length", String(buf.length))
  res.setHeader("Cache-Control", "public, max-age=86400")
  if (req.method === "HEAD") {
    res.end()
  } else {
    res.end(buf)
  }
}

function streamFileWithRange(
  req: IncomingMessage,
  res: ServerResponse,
  full: string,
  fileName: string,
  asDownload: boolean,
  contentType = "application/octet-stream",
): void {
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
    res.statusCode = 404
    res.end("file not found")
    return
  }
  const size = fs.statSync(full).size
  const asciiName = fileName.replace(/[^A-Za-z0-9._-]/g, "_") || "model.step"
  res.setHeader("Content-Type", contentType)
  res.setHeader("Accept-Ranges", "bytes")
  res.setHeader("Cache-Control", "no-store")
  if (asDownload) {
    res.setHeader("Content-Disposition", `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`)
  }

  const range = req.headers.range
  const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null
  if (m) {
    let start: number
    let end: number
    if (m[1] === "" && m[2] !== "") {
      const suffix = Number(m[2])
      start = Math.max(0, size - suffix)
      end = size - 1
    } else {
      start = Number(m[1] || 0)
      end = m[2] === "" ? size - 1 : Number(m[2])
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) {
      res.statusCode = 416
      res.setHeader("Content-Range", `bytes */${size}`)
      res.end()
      return
    }
    const cappedEnd = Math.min(end, size - 1)
    res.statusCode = 206
    res.setHeader("Content-Range", `bytes ${start}-${cappedEnd}/${size}`)
    res.setHeader("Content-Length", String(cappedEnd - start + 1))
    fs.createReadStream(full, { start, end: cappedEnd }).pipe(res)
    return
  }

  res.statusCode = 200
  res.setHeader("Content-Length", String(size))
  if (req.method === "HEAD") {
    res.end()
  } else {
    fs.createReadStream(full).pipe(res)
  }
}

function robopediaDevDataPlugin(): Plugin {
  let cachedParts: Array<Record<string, unknown>> | null = null
  let cachedTaobaoDataset: { mtimeMs: number; data: unknown } | null = null
  let cachedStepCatalog: {
    mtimeMs: number
    data: { items: Array<Record<string, unknown>> }
    byId: Map<string, Record<string, unknown>>
  } | null = null
  type RegistryRecord = {
    id: string
    searchText?: string
    name?: string
    model?: string
    domain?: string
    category?: string
    kind?: string
    brand?: string | null
    downloadFormats?: string[]
    interfaces?: { bus?: string[] }
    hasModelDownload?: boolean
    hasLocalDownload?: boolean
    [key: string]: unknown
  }
  type PartsLibFile = {
    families?: Array<{ items?: Array<{ id: string; localPath: string; fileName: string }> }>
    [key: string]: unknown
  }

  let cachedRegistry: {
    mtimeMs: number
    data: { meta: Record<string, unknown>; components: Array<RegistryRecord> }
    byId: Map<string, RegistryRecord>
  } | null = null
  let cachedArtifactMap: { mtimeMs: number; map: Record<string, { localPath: string; fileName: string; contentType: string }> } | null = null
  let cachedPartsLib: {
    mtimeMs: number
    data: PartsLibFile
    cadMap: Map<string, { localPath: string; fileName: string }>
  } | null = null
  let cachedWechatAnalysis: { mtimeMs: number; data: unknown } | null = null

  const loadPartsLib = (rootDir: string) => {
    const f = path.join(rootDir, ".robopedia", "parts_library.json")
    if (!fs.existsSync(f)) return null
    const st = fs.statSync(f)
    if (!cachedPartsLib || cachedPartsLib.mtimeMs !== st.mtimeMs) {
      const data: PartsLibFile = JSON.parse(fs.readFileSync(f, "utf8"))
      const cadMap = new Map<string, { localPath: string; fileName: string }>()
      for (const fam of data.families || []) {
        for (const it of fam.items || []) {
          cadMap.set(String(it.id), { localPath: String(it.localPath), fileName: String(it.fileName) })
        }
      }
      cachedPartsLib = { mtimeMs: st.mtimeMs, data, cadMap }
    }
    return cachedPartsLib
  }

  const loadRegistry = (rootDir: string) => {
    const f = path.join(rootDir, ".robopedia", "registry", "components.json")
    if (!fs.existsSync(f)) return null
    const st = fs.statSync(f)
    if (!cachedRegistry || cachedRegistry.mtimeMs !== st.mtimeMs) {
      const data: { meta: Record<string, unknown>; components: Array<RegistryRecord> } = JSON.parse(fs.readFileSync(f, "utf8"))
      const byId = new Map<string, RegistryRecord>()
      for (const c of data.components || []) byId.set(String(c.id), c)
      cachedRegistry = { mtimeMs: st.mtimeMs, data, byId }
    }
    return cachedRegistry
  }

  const loadArtifactMap = (rootDir: string) => {
    const f = path.join(rootDir, ".robopedia", "registry", "artifact_map.json")
    if (!fs.existsSync(f)) return null
    const st = fs.statSync(f)
    if (!cachedArtifactMap || cachedArtifactMap.mtimeMs !== st.mtimeMs) {
      cachedArtifactMap = { mtimeMs: st.mtimeMs, map: JSON.parse(fs.readFileSync(f, "utf8")) }
    }
    return cachedArtifactMap
  }

  const loadStepCatalog = (rootDir: string) => {
    const f = path.join(rootDir, ".robopedia", "step_catalog.json")
    if (!fs.existsSync(f)) return null
    const st = fs.statSync(f)
    if (!cachedStepCatalog || cachedStepCatalog.mtimeMs !== st.mtimeMs) {
      const data = JSON.parse(fs.readFileSync(f, "utf8"))
      const byId = new Map<string, Record<string, unknown>>()
      for (const it of data.items || []) byId.set(String(it.id), it)
      cachedStepCatalog = { mtimeMs: st.mtimeMs, data, byId }
    }
    return cachedStepCatalog
  }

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
          if (url === "/__robopedia/registry/meta") {
            const reg = loadRegistry(rootDir)
            if (!reg) {
              return sendJson(res, 503, {
                ok: false,
                message: "尚未生成组件注册库，请先运行 python scripts/robopedia/build_component_registry.py",
              })
            }
            const regDir = path.join(rootDir, ".robopedia", "registry")
            return sendJson(res, 200, {
              ok: true,
              schemaVersion: reg.data.meta?.schemaVersion,
              meta: reg.data.meta,
              files: {
                json: path.join(regDir, "components.json"),
                jsonl: path.join(regDir, "components.jsonl"),
                sqlite: path.join(regDir, "components.sqlite"),
                schema: path.join(regDir, "schema.json"),
                readme: path.join(regDir, "README-AI.md"),
              },
              http: {
                metaUrl: "/__robopedia/registry/meta",
                queryUrl: "/__robopedia/registry/components",
                fileUrlTemplate: "/__robopedia/registry/file/<artifactId>",
              },
            })
          }
          if (url === "/__robopedia/registry/components") {
            const reg = loadRegistry(rootDir)
            if (!reg) {
              return sendJson(res, 503, { ok: false, message: "组件注册库未就绪" })
            }
            const params = new URL(req.url || "/", "http://localhost").searchParams
            const q = (params.get("q") || "").trim().toLowerCase()
            const domain = params.get("domain") || ""
            const category = params.get("category") || ""
            const kind = params.get("kind") || ""
            const brand = params.get("brand") || ""
            const format = (params.get("format") || "").toLowerCase()
            const bus = (params.get("bus") || "").toLowerCase()
            const onlyModelDl = params.get("hasModelDownload") === "1" || params.get("hasModelDownload") === "true"
            const onlyLocalDl = params.get("hasLocalDownload") === "1" || params.get("hasLocalDownload") === "true"
            const limit = Math.min(200, Math.max(1, Number(params.get("limit") || 50) || 50))
            const offset = Math.max(0, Number(params.get("offset") || 0) || 0)

            const filtered = reg.data.components.filter((c) => {
              if (q && !(c.searchText || "").includes(q) && !(c.name || "").toLowerCase().includes(q) && !(c.model || "").toLowerCase().includes(q)) {
                return false
              }
              if (domain && c.domain !== domain) return false
              if (category && c.category !== category) return false
              if (kind && c.kind !== kind) return false
              if (brand && !(c.brand || "").includes(brand)) return false
              if (format && !(c.downloadFormats || []).includes(format)) return false
              if (bus && !(c.interfaces?.bus || []).includes(bus)) return false
              if (onlyModelDl && !c.hasModelDownload) return false
              if (onlyLocalDl && !c.hasLocalDownload) return false
              return true
            })
            return sendJson(res, 200, {
              ok: true,
              total: filtered.length,
              limit,
              offset,
              items: filtered.slice(offset, offset + limit),
            })
          }
          if (url.startsWith("/__robopedia/registry/components/")) {
            const reg = loadRegistry(rootDir)
            const cid = decodeURIComponent(url.slice("/__robopedia/registry/components/".length))
            const item = reg?.byId.get(cid)
            if (!item) {
              return sendJson(res, 404, { ok: false, message: "未找到该组件 ID" })
            }
            return sendJson(res, 200, { ok: true, component: item })
          }
          if (url.startsWith("/__robopedia/registry/file/")) {
            const aid = decodeURIComponent(url.slice("/__robopedia/registry/file/".length))
            if (!/^art_[a-f0-9]{14}$/.test(aid)) {
              res.statusCode = 400
              res.end("bad artifact id")
              return
            }
            const am = loadArtifactMap(rootDir)
            const entry = am?.map[aid]
            if (!entry) {
              res.statusCode = 404
              res.end("artifact id not in verified registry")
              return
            }
            const params = new URL(req.url || "/", "http://localhost").searchParams
            const asDownload = params.get("download") !== "0"
            streamFileWithRange(req, res, entry.localPath, entry.fileName, asDownload, entry.contentType)
            return
          }
          if (url === "/__robopedia/wechat-analysis") {
            const wf = path.join(rootDir, ".robopedia", "wechat_analysis.json")
            if (!fs.existsSync(wf)) {
              return sendJson(res, 503, {
                ok: false,
                message: "尚未生成微信付款与教育优惠分析数据，请先运行 python scripts/robopedia/build_wechat_analysis.py",
              })
            }
            const st = fs.statSync(wf)
            if (!cachedWechatAnalysis || cachedWechatAnalysis.mtimeMs !== st.mtimeMs) {
              cachedWechatAnalysis = { mtimeMs: st.mtimeMs, data: JSON.parse(fs.readFileSync(wf, "utf8")) }
            }
            return sendJson(res, 200, cachedWechatAnalysis.data)
          }
          if (url === "/__robopedia/parts-library") {
            const pl = loadPartsLib(rootDir)
            if (!pl) {
              return sendJson(res, 503, { ok: false, message: "尚未生成本地零件库索引，请先运行 python scripts/robopedia/build_parts_library.py" })
            }
            return sendJson(res, 200, pl.data)
          }
          if (url.startsWith("/__robopedia/cad-file/")) {
            const cid = decodeURIComponent(url.slice("/__robopedia/cad-file/".length))
            if (!/^[a-f0-9]{14}$/.test(cid)) {
              res.statusCode = 400
              res.end("bad cad id")
              return
            }
            const pl = loadPartsLib(rootDir)
            const entry = pl?.cadMap.get(cid)
            if (!entry) {
              res.statusCode = 404
              res.end("cad part not in local index")
              return
            }
            streamFileWithRange(req, res, entry.localPath, entry.fileName, true)
            return
          }
          if (url.startsWith("/__robopedia/part-preview/")) {
            const name = decodeURIComponent(url.slice("/__robopedia/part-preview/".length))
            if (!/^[a-f0-9]+\.jpg$/i.test(name)) {
              res.statusCode = 400
              res.end("bad part preview name")
              return
            }
            const fp = path.join(rootDir, ".robopedia", "part-previews", name)
            if (!fs.existsSync(fp)) {
              res.statusCode = 404
              res.end("part preview not found")
              return
            }
            streamFileWithRange(req, res, fp, name, false)
            return
          }
          if (url.startsWith("/__robopedia/cqupt-preview/")) {
            const name = decodeURIComponent(url.slice("/__robopedia/cqupt-preview/".length))
            if (!/^[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(name)) {
              res.statusCode = 400
              res.end("bad preview name")
              return
            }
            const fp = path.join(rootDir, ".robopedia", "cqupt-previews", name)
            if (!fs.existsSync(fp)) {
              res.statusCode = 404
              res.end("preview not found")
              return
            }
            streamFileWithRange(req, res, fp, name, false)
            return
          }
          if (url === "/__robopedia/steps") {
            const catalog = loadStepCatalog(rootDir)
            if (!catalog) {
              return sendJson(res, 503, {
                ok: false,
                message: "尚未生成 STEP 模型索引，请先运行 pnpm robopedia:steps",
              })
            }
            return sendJson(res, 200, catalog.data)
          }
          if (url.startsWith("/__robopedia/step-file/")) {
            const id = decodeURIComponent(url.slice("/__robopedia/step-file/".length))
            if (!/^[a-f0-9]{14}$/.test(id)) {
              res.statusCode = 400
              res.end("bad id")
              return
            }
            const catalog = loadStepCatalog(rootDir)
            const item = catalog?.byId.get(id)
            if (!item) {
              res.statusCode = 404
              res.end("step not found in local catalog")
              return
            }
            const localPath = String(item.localPath || "")
            const fileName = String(item.fileName || `${id}.step`)
            const query = new URLSearchParams((req.url || "").split("?")[1] || "")
            streamFileWithRange(req, res, localPath, fileName, query.get("download") === "1")
            return
          }
          if (url.startsWith("/__robopedia/tb-img/")) {
            serveLocalImage(
              req,
              res,
              path.join(rootDir, ".robopedia", "taobao-images"),
              decodeURIComponent(url.slice("/__robopedia/tb-img/".length)),
            )
            return
          }
          if (url.startsWith("/__robopedia/nec-asset/")) {
            serveLocalImage(
              req,
              res,
              path.join(rootDir, ".robopedia", "nec-assets"),
              decodeURIComponent(url.slice("/__robopedia/nec-asset/".length)),
            )
            return
          }
          if (url === "/__robopedia/taobao-suppliers") {
            const dsFile = path.join(rootDir, ".robopedia", "taobao_dataset.json")
            if (!fs.existsSync(dsFile)) {
              return sendJson(res, 503, {
                ok: false,
                message: "尚未生成淘宝供应商数据集，请先运行 python scripts/robopedia/build_taobao_dataset.py",
              })
            }
            try {
              const stat = fs.statSync(dsFile)
              if (!cachedTaobaoDataset || cachedTaobaoDataset.mtimeMs !== stat.mtimeMs) {
                cachedTaobaoDataset = {
                  mtimeMs: stat.mtimeMs,
                  data: JSON.parse(fs.readFileSync(dsFile, "utf8")),
                }
              }
              return sendJson(res, 200, cachedTaobaoDataset.data)
            } catch (err) {
              return sendJson(res, 500, { ok: false, message: String(err) })
            }
          }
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
