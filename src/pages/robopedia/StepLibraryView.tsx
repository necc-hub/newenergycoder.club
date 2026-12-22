import { useMemo, useState } from 'react'
import {
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FolderSearch,
} from 'lucide-react'
import type { CatalogPart, StepCatalogItem, StepCatalogResponse, StepOriginType } from '@/lib/robopedia'
import { PartSpecsPanel } from './shared'

const PAGE_SIZE = 24

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${Math.round(bytes / 1024)} KB`
}

function originBadgeClass(origin: StepOriginType): string {
  switch (origin) {
    case 'official':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    case 'gitee-official':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    case 'github':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/40'
    case 'zip':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/40'
    default:
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
  }
}

export default function StepLibraryView({
  catalog,
  loading,
  error,
  parts,
  assetNames,
  assetFilter,
  onAssetFilterChange,
  partFilter,
  onPartFilterChange,
  onRefresh,
  initialKeyword = '',
}: {
  catalog: StepCatalogResponse | null
  loading: boolean
  error: string | null
  parts: CatalogPart[]
  assetNames: Record<string, string>
  assetFilter: string | null
  onAssetFilterChange: (v: string | null) => void
  partFilter: string | null
  onPartFilterChange: (v: string | null) => void
  onRefresh: () => void
  initialKeyword?: string
}) {
  const [category, setCategory] = useState('all')
  const [origin, setOrigin] = useState<'all' | StepOriginType>('all')
  const [keyword, setKeyword] = useState(initialKeyword || '')
  const [sortBy, setSortBy] = useState<'default' | 'sizeAsc' | 'sizeDesc'>('default')
  const [page, setPage] = useState(1)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedPartKey, setExpandedPartKey] = useState<string | null>(null)
  const [showPathFor, setShowPathFor] = useState<string | null>(null)

  const partsById = useMemo(() => {
    const m = new Map<string, CatalogPart>()
    for (const p of parts) m.set(p.id, p)
    return m
  }, [parts])

  const partNamesById = useMemo(() => {
    const m = new Map<string, string>()
    for (const p of parts) m.set(p.id, `${p.model || p.title || p.id}`)
    return m
  }, [parts])

  const filtered = useMemo(() => {
    if (!catalog) return []
    const kw = keyword.trim().toLowerCase()
    const rows = catalog.items.filter((s) => {
      if (category !== 'all' && s.category !== category) return false
      if (origin !== 'all' && s.originType !== origin) return false
      if (assetFilter && !s.relatedAssetIds.includes(assetFilter)) return false
      if (partFilter && !s.relatedPartIds.includes(partFilter)) return false
      if (kw) {
        const relatedNames = s.relatedPartIds.map((id) => partNamesById.get(id) || '').join(' ')
        const hay = `${s.name} ${s.fileName} ${s.modelTags.join(' ')} ${s.sourceRef} ${s.categoryLabel} ${relatedNames}`.toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
    if (sortBy === 'sizeAsc') return [...rows].sort((a, b) => a.sizeBytes - b.sizeBytes)
    if (sortBy === 'sizeDesc') return [...rows].sort((a, b) => b.sizeBytes - a.sizeBytes)
    return rows
  }, [catalog, category, origin, assetFilter, partFilter, keyword, sortBy, partNamesById])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const copyPath = async (item: StepCatalogItem) => {
    try {
      await navigator.clipboard.writeText(item.localPath)
      setCopiedId(item.id)
      setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800)
    } catch {
      setShowPathFor(item.id)
    }
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-12 text-center text-zinc-400">
        正在从本地读取 STEP 模型目录索引…
      </div>
    )
  }

  if (error || !catalog) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6">
        <div className="font-semibold text-red-200">STEP 模型索引未就绪</div>
        <p className="mt-2 text-sm text-red-100/80">{error || '未找到索引'}</p>
        <pre className="mt-4 overflow-x-auto rounded bg-zinc-950 p-4 font-mono text-xs text-cyan-200">pnpm robopedia:steps</pre>
        <button onClick={onRefresh} className="mt-3 rounded border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:border-cyan-500">
          重试加载
        </button>
      </div>
    )
  }

  const s = catalog.summary

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-4 text-xs leading-relaxed text-cyan-100/90">
        <div className="font-semibold text-cyan-200">STEP / STP 三维模型库（全部本地文件索引，点击直接下载）</div>
        <p className="mt-1 text-cyan-100/80">
          汇总本机已有的电机、板卡、夹爪与底盘 STEP 文件、从本地压缩包中提取的型号模型，以及从 GitHub 公开模型仓按型号拉取的候选模型。
          点击「下载 STEP」可直接下载原文件；点击「复制本地路径」可粘贴到 SolidWorks / Fusion 360 / Creo 打开。所有文件只保存在本机 .robopedia 目录，不进 Git 或生产构建。
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: '索引 STEP 总数', value: s.total, sub: `本机散落模型 ${s.looseLocalScanned} 组` },
          { label: '电机 / 关节类', value: s.byCategory.actuator || 0, sub: `电机标准库另有 ${s.byCategory.motor_lib || 0} 个` },
          { label: '控制板与板卡附件', value: s.byCategory.board || 0, sub: `舵机/夹爪 ${s.byCategory.servo_gripper || 0} 个` },
          { label: '本次外部拉取入库', value: s.downloadedIncluded, sub: 'GitHub 公开模型仓按型号下载' },
          { label: '关联到目录参数', value: s.linkedToParts, sub: '可展开 RoboWiki 参数卡' },
          { label: '关联到自有资产', value: s.linkedToAssets, sub: '可直接在自有设备卡跳转' },
        ].map((c) => (
          <div key={c.label} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
            <div className="text-xs text-zinc-400">{c.label}</div>
            <div className="mt-1 font-mono text-xl font-semibold text-zinc-100">{c.value}</div>
            <div className="mt-1 text-[11px] text-zinc-500">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => {
                setCategory('all')
                setPage(1)
              }}
              className={`rounded px-2.5 py-1 text-xs ${
                category === 'all' ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40' : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              全部 ({s.total})
            </button>
            {Object.entries(catalog.categories).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setCategory(key)
                  setPage(1)
                }}
                className={`rounded px-2.5 py-1 text-xs ${
                  category === key ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40' : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {label} ({s.byCategory[key] || 0})
              </button>
            ))}
          </div>
          <button
            onClick={onRefresh}
            className="rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:border-cyan-500 hover:text-cyan-200"
          >
            刷新索引
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-6">
          <select
            value={origin}
            onChange={(e) => {
              setOrigin(e.target.value as 'all' | StepOriginType)
              setPage(1)
            }}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="all">全部来源</option>
            <option value="local">本机已有文件</option>
            <option value="zip">本地压缩包提取</option>
            <option value="official">达妙官方 GitHub 仓</option>
            <option value="github">GitHub 公开模型仓</option>
          </select>
          <select
            value={assetFilter || ''}
            onChange={(e) => {
              onAssetFilterChange(e.target.value || null)
              setPage(1)
            }}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="">全部关联自有设备</option>
            {Object.entries(assetNames).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={partFilter || ''}
            onChange={(e) => {
              onPartFilterChange(e.target.value || null)
              setPage(1)
            }}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="">全部关联目录部件</option>
            {Array.from(new Set(catalog.items.flatMap((i) => i.relatedPartIds))).map((id) => (
              <option key={id} value={id}>
                {partNamesById.get(id) || id}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="default">默认（自有相关优先）</option>
            <option value="sizeAsc">文件体积从小到大</option>
            <option value="sizeDesc">文件体积从大到小</option>
          </select>
          <div className="col-span-2">
            <input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="搜索型号 / 名称（如 4310、M3508、RMD、MC02、RS02、CyberGear）"
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600"
            />
          </div>
        </div>

        {(assetFilter || partFilter) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-cyan-300">
            <FolderSearch className="h-3.5 w-3.5" />
            已按关联项过滤：
            {assetFilter && <span className="rounded bg-cyan-500/15 px-2 py-0.5">{assetNames[assetFilter] || assetFilter}</span>}
            {partFilter && <span className="rounded bg-cyan-500/15 px-2 py-0.5">{partNamesById.get(partFilter) || partFilter}</span>}
            <button
              onClick={() => {
                onAssetFilterChange(null)
                onPartFilterChange(null)
              }}
              className="text-zinc-400 hover:text-white"
            >
              清除关联筛选 ×
            </button>
          </div>
        )}

        <div className="mt-2 text-xs text-zinc-400">
          筛选出 <span className="font-mono text-cyan-300">{filtered.length}</span> 个 STEP 模型
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pageItems.map((item) => (
          <div key={item.id} className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-cyan-300">
                  <Box className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="line-clamp-2 break-words text-sm font-semibold text-zinc-100" title={item.name}>
                    {item.name}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-zinc-500">
                    {item.fileName} · {formatSize(item.sizeBytes)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1">
              <span className={`rounded border px-1.5 py-0.5 text-[10px] ${originBadgeClass(item.originType)}`}>
                {item.originLabel}
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">{item.categoryLabel}</span>
              {item.modelTags.map((t) => (
                <span key={t} className="rounded bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
                  {t}
                </span>
              ))}
            </div>

            {item.relatedAssetIds.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px]">
                <span className="text-zinc-500">关联自有资产：</span>
                {item.relatedAssetIds.map((aid) => (
                  <button
                    key={aid}
                    onClick={() => {
                      onAssetFilterChange(aid)
                      setPage(1)
                    }}
                    className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-emerald-300 hover:bg-emerald-500/20"
                  >
                    {assetNames[aid] || aid}
                  </button>
                ))}
              </div>
            )}

            <p className="mt-2 line-clamp-2 break-all text-[11px] text-zinc-500" title={item.sourceRef}>
              来源：{item.sourceRef}
            </p>
            {showPathFor === item.id && (
              <input
                readOnly
                value={item.localPath}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-2 w-full rounded border border-zinc-700 bg-zinc-950 p-1.5 font-mono text-[10px] text-zinc-200"
              />
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3 text-xs">
              <a
                href={item.downloadUrl}
                download={item.fileName}
                className="inline-flex items-center gap-1 rounded-md bg-cyan-500/20 px-2.5 py-1.5 font-medium text-cyan-100 hover:bg-cyan-500/30"
              >
                <Download className="h-3.5 w-3.5" /> 下载 {item.ext.toUpperCase().replace('.', '')}
              </a>
              <button
                onClick={() => copyPath(item)}
                title="复制本地绝对路径，可直接粘贴到 SolidWorks / Fusion 360 打开"
                className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-2.5 py-1.5 text-zinc-200 hover:border-cyan-500"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> 已复制路径
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> 复制本地路径
                  </>
                )}
              </button>
              {item.sourceUrl && (
                <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-cyan-400 hover:underline">
                  来源页 <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {item.relatedPartIds.length > 0 && (
              <div className="mt-3 border-t border-zinc-800/80 pt-2.5">
                <div className="mb-1.5 text-[11px] text-zinc-500">关联目录参数（点击展开）：</div>
                <div className="flex flex-wrap gap-1.5">
                  {item.relatedPartIds.map((pid) => {
                    const key = `${item.id}::${pid}`
                    const p = partsById.get(pid)
                    return (
                      <button
                        key={pid}
                        onClick={() => setExpandedPartKey(expandedPartKey === key ? null : key)}
                        className={`rounded border px-2 py-0.5 text-[11px] ${
                          expandedPartKey === key
                            ? 'border-cyan-500 bg-cyan-500/15 text-cyan-100'
                            : 'border-zinc-700 text-zinc-300 hover:border-cyan-500'
                        }`}
                      >
                        {p?.model || p?.title || pid}
                      </button>
                    )
                  })}
                </div>
                {item.relatedPartIds.map((pid) => {
                  const key = `${item.id}::${pid}`
                  const p = partsById.get(pid)
                  if (expandedPartKey !== key || !p) return null
                  return (
                    <div key={key} className="mt-2">
                      <PartSpecsPanel part={p} compact />
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {pageItems.length === 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-14 text-center text-sm text-zinc-500">
          当前筛选条件下没有匹配的 STEP 模型，可清除关联筛选或放宽关键词。
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-400">
        <span>
          第 {safePage} / {totalPages} 页（每页 {PAGE_SIZE} 个）
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 disabled:opacity-40 hover:border-cyan-500"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> 上一页
          </button>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 disabled:opacity-40 hover:border-cyan-500"
          >
            下一页 <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
