import { useCallback, useEffect, useState } from 'react'
import {
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  FileJson,
  Search,
  Terminal,
  X,
} from 'lucide-react'
import {
  buildRegistryQueryString,
  type ComponentRegistryMetaResponse,
  type RegistryComponent,
  type RegistryQueryParams,
} from '@/lib/robopedia'
import ComponentCard from '@/components/robopedia/ComponentCard'

const PAGE_LIMIT = 18

export default function ComponentRegistryView() {
  const [metaInfo, setMetaInfo] = useState<ComponentRegistryMetaResponse | null>(null)
  const [metaError, setMetaError] = useState<string | null>(null)

  const [keyword, setKeyword] = useState('')
  const [keywordInput, setKeywordInput] = useState('')
  const [domain, setDomain] = useState('')
  const [kind, setKind] = useState('')
  const [format, setFormat] = useState('')
  const [bus, setBus] = useState('')
  const [onlyModelDl, setOnlyModelDl] = useState(true)
  const [page, setPage] = useState(1)

  const [items, setItems] = useState<RegistryComponent[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [detailComponent, setDetailComponent] = useState<RegistryComponent | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [aiPanelOpen, setAiPanelOpen] = useState(true)

  const copyVal = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(key)
      setTimeout(() => setCopiedField((cur) => (cur === key ? null : cur)), 1600)
    } catch {
      // ignore clipboard errors
    }
  }

  useEffect(() => {
    fetch('/__robopedia/registry/meta')
      .then(async (r) => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!ok || !body.ok) setMetaError(body?.message || '注册库元数据接口未就绪')
        else setMetaInfo(body as ComponentRegistryMetaResponse)
      })
      .catch((e) => setMetaError(String(e)))
  }, [])

  const loadItems = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    const qp: RegistryQueryParams = {
      q: keyword || undefined,
      domain: domain || undefined,
      kind: kind || undefined,
      format: format || undefined,
      bus: bus || undefined,
      hasModelDownload: onlyModelDl || undefined,
      limit: PAGE_LIMIT,
      offset: (page - 1) * PAGE_LIMIT,
    }
    fetch('/__robopedia/registry/components' + buildRegistryQueryString(qp))
      .then(async (r) => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!ok || body?.ok === false) {
          setLoadError(body?.message || '组件查询失败')
        } else {
          setItems(body.items || [])
          setTotal(body.total || 0)
        }
      })
      .catch((e) => setLoadError(String(e)))
      .finally(() => setLoading(false))
  }, [keyword, domain, kind, format, bus, onlyModelDl, page])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  const openDetail = async (id: string) => {
    setDetailLoading(true)
    try {
      const r = await fetch('/__robopedia/registry/components/' + encodeURIComponent(id))
      const body = await r.json()
      if (body?.component) setDetailComponent(body.component as RegistryComponent)
    } finally {
      setDetailLoading(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT))
  const safePage = Math.min(page, totalPages)
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5199'
  const sampleCurl = `curl -s "${origin}/__robopedia/registry/components?q=4310&hasModelDownload=1&format=step&limit=5"`

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs leading-relaxed text-cyan-100/90">
        <div className="flex items-center gap-2 font-semibold text-cyan-200">
          <Bot className="h-4 w-4" /> NEC 组件注册库（Component Registry v1.0）——人类可辨认 · 真实下载直链 · AI 可组合调用
        </div>
        <p className="mt-1.5 text-cyan-100/80">
          每个组件按「型号 / 零件族」聚合：中文名称 + 型号别名 + 参数表 + 通信接口 + 价格与供应商 + 本地已验证下载文件。
          成员可直接点击卡片里的「下载文件」或「复制本机路径」给 SolidWorks 打开；AI 可通过 HTTP API、SQLite 数据库或 JSONL 文件做结构化组合查询。下方「复制 JSON 给 AI」与「复制 API 链接」可一键交给模型调用。
        </p>
      </div>

      {metaError && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          注册库元数据提示：{metaError}
          <button onClick={() => window.location.reload()} className="ml-3 underline">
            刷新
          </button>
        </div>
      )}

      {metaInfo && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50">
          <button
            onClick={() => setAiPanelOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-zinc-100"
          >
            <span className="flex items-center gap-2">
              <Database className="h-4 w-4 text-cyan-400" /> AI 数据库与机器可读文件出口（JSON / JSONL / SQLite / Schema）
            </span>
            <span className="text-xs font-normal text-cyan-300">{aiPanelOpen ? '收起 ▲' : '展开 ▼'}</span>
          </button>
          {aiPanelOpen && (
            <div className="border-t border-zinc-800 p-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['注册组件总数', metaInfo.meta.componentCount],
                  ['带本地下载组件', metaInfo.meta.componentsWithLocalDownload],
                  ['带三维模型组件', metaInfo.meta.componentsWithModelDownload],
                  ['验证本地文件总数', metaInfo.meta.uniqueArtifactCount],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
                    <div className="text-xs text-zinc-400">{label}</div>
                    <div className="mt-1 font-mono text-xl font-semibold text-cyan-200">{val}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                {[
                  ['SQLite 组合查询数据库（推荐 AI 多表 join）', metaInfo.files.sqlite, 'Database'],
                  ['JSONL 流式入库文件（每行一个组件，适合 RAG/向量库）', metaInfo.files.jsonl, 'jsonl'],
                  ['完整 JSON 数据集', metaInfo.files.json, 'json'],
                  ['AI 使用说明 README-AI.md（含 SQL 示例）', metaInfo.files.readme, 'readme'],
                ].map(([label, filePath, key]) => (
                  <div key={key} className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-950 p-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="text-zinc-300">{label}</div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500" title={filePath}>
                        {filePath}
                      </div>
                    </div>
                    <button
                      onClick={() => copyVal(filePath, `file-${key}`)}
                      className="shrink-0 rounded border border-zinc-700 px-2 py-1 text-[11px] text-zinc-300 hover:border-cyan-500"
                    >
                      {copiedField === `file-${key}` ? '已复制' : '复制路径'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950 p-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-zinc-300">
                    <Terminal className="h-3.5 w-3.5 text-cyan-400" /> HTTP 查询示例（可直接执行或交给 AI）
                  </span>
                  <button
                    onClick={() => copyVal(sampleCurl, 'curl')}
                    className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300 hover:border-cyan-500"
                  >
                    {copiedField === 'curl' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copiedField === 'curl' ? '已复制' : '复制命令'}
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] text-emerald-200">{sampleCurl}</pre>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 text-[11px] text-zinc-400 md:grid-cols-2">
                <div>
                  <div className="mb-1 font-medium text-zinc-300">字段字典（AI 读这段即可理解字段语义）</div>
                  <ul className="space-y-1">
                    {Object.entries(metaInfo.meta.fieldDictionary).slice(0, 8).map(([k, v]) => (
                      <li key={k}>
                        <span className="font-mono text-cyan-300">{k}</span>：{v}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-1 font-medium text-zinc-300">AI 组合规则提示</div>
                  <ul className="space-y-1.5 leading-relaxed">
                    {metaInfo.meta.compatibilityGuide.map((g, i) => (
                      <li key={i}>· {g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
          <div className="col-span-2">
            <label className="mb-1 block text-[11px] text-zinc-400">关键词 / 型号 / 别名 / 中文描述</label>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setKeyword(keywordInput)
                setPage(1)
              }}
              className="flex gap-1.5"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-zinc-500" />
                <input
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="如 4310、达妙、轴承、DM-MC02、C620"
                  className="w-full rounded border border-zinc-800 bg-zinc-950 py-1.5 pl-7 pr-2 text-xs text-zinc-100"
                />
              </div>
              <button type="submit" className="rounded bg-cyan-500/20 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/30">
                查询
              </button>
            </form>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">所属领域</label>
            <select
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value)
                setPage(1)
              }}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-200"
            >
              <option value="">全部领域</option>
              <option value="mechanical">机械结构与传动</option>
              <option value="hardware">硬件电子与电源</option>
              <option value="embedded">嵌入式与控制</option>
              <option value="vision">视觉与感知</option>
              <option value="equipment">工具与仪器</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">组件类型</label>
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value)
                setPage(1)
              }}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-200"
            >
              <option value="">全部类型</option>
              <option value="catalog_part">目录参数部件</option>
              <option value="owned_equipment">NEC 自有/合作设备</option>
              <option value="step_model">本地三维模型件</option>
              <option value="part_family">标准件零件族</option>
              <option value="procured_item">淘宝实购部件</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">下载格式</label>
            <select
              value={format}
              onChange={(e) => {
                setFormat(e.target.value)
                setPage(1)
              }}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-200"
            >
              <option value="">全部格式</option>
              <option value="step">STEP (.stp/.step)</option>
              <option value="sldprt">SLDPRT 零件</option>
              <option value="pdf">PDF 说明书</option>
              <option value="jpg">商品/设备原图</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">总线接口（组合筛选）</label>
            <select
              value={bus}
              onChange={(e) => {
                setBus(e.target.value)
                setPage(1)
              }}
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-200"
            >
              <option value="">不限总线</option>
              <option value="canfd">CANFD</option>
              <option value="can">CAN</option>
              <option value="rs485">RS-485</option>
              <option value="pwm">PWM</option>
              <option value="usb">USB</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="flex items-center gap-2 text-zinc-200">
            <input
              type="checkbox"
              checked={onlyModelDl}
              onChange={(e) => {
                setOnlyModelDl(e.target.checked)
                setPage(1)
              }}
              className="accent-cyan-500"
            />
            仅看含三维模型（STEP/SLDPRT）下载文件的组件（保证每张卡都有可下载模型）
          </label>
          <div className="text-zinc-400">
            命中 <span className="font-mono font-semibold text-cyan-300">{total}</span> 个组件 · 第 {safePage}/{totalPages} 页
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 py-14 text-center text-sm text-zinc-400">正在查询本地组件注册库…</div>
      ) : loadError ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">{loadError}</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-14 text-center text-sm text-zinc-500">
          未找到匹配的组件，可取消「仅看三维模型」或更换关键词。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => (
            <ComponentCard
              key={c.id}
              component={c}
              onOpenDetail={openDetail}
              onFilterTag={(tag) => {
                setKeyword(tag)
                setKeywordInput(tag)
                setPage(1)
              }}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-400">
        <span>分页浏览（每页 {PAGE_LIMIT} 个，服务端实时过滤）</span>
        <div className="flex items-center gap-2">
          <button
            disabled={safePage <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 disabled:opacity-40 hover:border-cyan-500"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> 上一页
          </button>
          <button
            disabled={safePage >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 disabled:opacity-40 hover:border-cyan-500"
          >
            下一页 <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {(detailComponent || detailLoading) && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setDetailComponent(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                <FileJson className="h-3.5 w-3.5 text-cyan-400" />
                组件详情（含完整参数、全部真实下载文件与配套关系）
              </span>
              <button onClick={() => setDetailComponent(null)} className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            {detailLoading || !detailComponent ? (
              <div className="py-12 text-center text-sm text-zinc-400">加载中…</div>
            ) : (
              <ComponentCard
                component={detailComponent}
                detailed
                onJumpToComponent={(targetId) => openDetail(targetId)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
