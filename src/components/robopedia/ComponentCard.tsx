import { useState } from 'react'
import {
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  Cpu,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Link2,
} from 'lucide-react'
import {
  buildComponentApiUrl,
  formatFileSize,
  type ComponentArtifact,
  type RegistryComponent,
} from '@/lib/robopedia'
import { ProductImage } from '@/pages/robopedia/shared'

const ART_FORMAT_STYLE: Record<string, string> = {
  step: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  stp: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  sldprt: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  pdf: 'bg-red-500/15 text-red-300 border-red-500/40',
  png: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
  jpg: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
  jpeg: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
  webp: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
}

function artifactBadgeCls(fmt: string): string {
  return ART_FORMAT_STYLE[fmt] || 'bg-zinc-800 text-zinc-300 border-zinc-700'
}

function KindIcon({ c }: { c: RegistryComponent }) {
  if (c.category === 'board' || c.domain === 'embedded') return <Cpu className="h-6 w-6" />
  if (c.kind === 'part_family') return <Layers className="h-6 w-6" />
  return <Box className="h-6 w-6" />
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function ComponentCard({
  component: c,
  detailed = false,
  onOpenDetail,
  onJumpToComponent,
  onFilterTag,
}: {
  component: RegistryComponent
  detailed?: boolean
  onOpenDetail?: (id: string) => void
  onJumpToComponent?: (id: string) => void
  onFilterTag?: (tag: string) => void
}) {
  const [showAllArtifacts, setShowAllArtifacts] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [descOpen, setDescOpen] = useState(false)

  const markCopied = (key: string) => {
    setCopiedKey(key)
    setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1600)
  }

  const handleCopyPath = async (a: ComponentArtifact) => {
    if (await copyText(a.localPath)) markCopied(`path-${a.artifactId}`)
  }

  const handleCopyJson = async () => {
    if (await copyText(JSON.stringify(c, null, 2))) markCopied('json')
  }

  const handleCopyApi = async () => {
    const url = buildComponentApiUrl(window.location.origin, c.id)
    if (await copyText(url)) markCopied('api')
  }

  const visibleArtifacts = detailed || showAllArtifacts ? c.artifacts : c.artifacts.slice(0, 3)
  const pr = c.pricing

  return (
    <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/45 p-4 transition hover:border-zinc-700">
      <div className="flex items-start gap-3">
        {c.primaryImage ? (
          <ProductImage
            localSrc={c.primaryImage}
            remoteSrc={null}
            alt={c.name}
            className="h-16 w-16"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-zinc-800 bg-gradient-to-br from-zinc-900 to-cyan-950/30 text-cyan-300/80">
            <KindIcon c={c} />
            <span className="mt-1 text-[9px] font-mono uppercase text-zinc-500">{c.category.slice(0, 6)}</span>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-300">{c.categoryLabel}</span>
            <span className="rounded bg-zinc-800/90 px-1.5 py-0.5 text-[10px] text-zinc-400">{c.kindLabel.split(' · ')[0]}</span>
            {c.brand && <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] text-cyan-200">{c.brand}</span>}
            {c.hasModelDownload && (
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">含三维模型下载</span>
            )}
          </div>
          <button
            onClick={() => onOpenDetail?.(c.id)}
            className="mt-1 block max-w-full text-left text-sm font-semibold leading-snug text-zinc-100 hover:text-cyan-200"
            title={c.name}
          >
            {c.name}
          </button>
          <div className="mt-0.5 truncate font-mono text-[11px] text-zinc-400" title={c.model}>
            型号：{c.model}
          </div>
        </div>
      </div>

      <p
        onClick={() => setDescOpen((v) => !v)}
        className={`mt-2.5 cursor-pointer text-xs leading-relaxed text-zinc-400 ${descOpen || detailed ? '' : 'line-clamp-2'}`}
        title="点击展开/收起描述"
      >
        {c.description}
      </p>

      {c.aliases.length > 0 && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px] text-zinc-500">
          <span>别名：</span>
          {c.aliases.map((al) => (
            <span key={al} className="rounded bg-zinc-950 px-1.5 py-0.5 font-mono text-zinc-300 ring-1 ring-zinc-800">
              {al}
            </span>
          ))}
        </div>
      )}

      {c.specList.length > 0 && (
        <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg border border-zinc-800/80 bg-zinc-950/70 p-2.5 text-xs">
          {c.specList.slice(0, detailed ? 12 : 4).map((s) => (
            <div key={`${s.key}-${s.label}`} className="flex flex-col">
              <span className="text-[10px] text-zinc-500">{s.label}</span>
              <span className="truncate font-mono text-xs text-zinc-200" title={s.value}>
                {s.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {(c.interfaces.bus.length > 0 || c.interfaces.voltageLabel) && (
        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px]">
          {c.interfaces.voltageLabel && (
            <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-amber-200">{c.interfaces.voltageLabel}</span>
          )}
          {c.interfaces.bus.map((b) => (
            <span key={b} className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono font-semibold uppercase text-sky-300">
              {b}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {c.tags.slice(0, 6).map((t) => (
          <button
            key={t}
            onClick={() => onFilterTag?.(t)}
            className="rounded bg-zinc-800/70 px-1.5 py-0.5 text-[10px] text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100"
          >
            #{t}
          </button>
        ))}
      </div>

      {(pr.catalogPriceCny !== null || pr.marketPriceCny !== null || pr.educationPriceCny !== null || pr.ownedAvgUnitPriceCny !== null) && (
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 border-t border-zinc-800/80 pt-2 text-[11px]">
          {pr.educationPriceCny !== null && (
            <span className="text-emerald-300">教育优惠价 <span className="font-mono font-semibold">¥{pr.educationPriceCny}</span></span>
          )}
          {pr.ownedAvgUnitPriceCny !== null && (
            <span className="text-cyan-300">实付均价 <span className="font-mono">¥{pr.ownedAvgUnitPriceCny}</span></span>
          )}
          {pr.marketPriceCny !== null && (
            <span className="text-zinc-400">市场参考 ¥{pr.marketPriceCny}</span>
          )}
          {pr.catalogPriceCny !== null && (
            <span className="text-zinc-500">目录参考 ¥{pr.catalogPriceCny}</span>
          )}
        </div>
      )}

      {c.supplier && (
        <div className="mt-1.5 text-[11px] text-zinc-500">
          主供应商：{c.supplier.shopName}（购买 {c.supplier.orderCount} 单 · 复购 {c.supplier.repurchaseCount} 次）
        </div>
      )}

      {c.compatibilityNotes.length > 0 && (
        <div className="mt-2 space-y-1 rounded-md border border-amber-500/20 bg-amber-500/5 p-2 text-[11px] leading-relaxed text-amber-100/90">
          {c.compatibilityNotes.slice(0, detailed ? undefined : 2).map((n, i) => (
            <div key={i}>· {n}</div>
          ))}
        </div>
      )}

      {c.familyInfo && (
        <div className="mt-2 flex items-center justify-between rounded bg-zinc-950/80 px-2 py-1.5 text-[11px] text-zinc-400">
          <span>完整规格 {c.familyInfo.partCount} 个（源目录可整体打开）</span>
          <button
            onClick={async () => {
              if (await copyText(c.familyInfo!.sourceDir)) markCopied('dir')
            }}
            className="text-cyan-300 hover:underline"
          >
            {copiedKey === 'dir' ? '已复制目录' : '复制源目录路径'}
          </button>
        </div>
      )}

      {/* Real verified local download artifacts */}
      <div className="mt-3 flex-1">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-zinc-300">
            本地下载文件（已校验存在 · {c.artifacts.length} 个）
          </span>
          {c.externalDownloads.length > 0 && (
            <a href={c.externalDownloads[0].url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-cyan-400 hover:underline">
              官方资料页 <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {c.artifacts.length === 0 ? (
          <div className="rounded-md border border-zinc-800 bg-zinc-950/50 px-2.5 py-2 text-[11px] text-zinc-500">
            该条暂无本地直链文件（仅有参数/官方资料链接），可开启上方「仅看可下载模型」筛选带文件组件。
          </div>
        ) : (
          <div className="space-y-1.5">
            {visibleArtifacts.map((a) => (
              <div key={a.artifactId} className="rounded-md border border-zinc-800 bg-zinc-950/80 p-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className={`shrink-0 rounded border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${artifactBadgeCls(a.format)}`}>
                      {a.format}
                    </span>
                    <span className="truncate text-[11px] text-zinc-300" title={a.label}>
                      {a.label}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-zinc-500">{formatFileSize(a.sizeBytes)}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <a
                    href={a.downloadUrl}
                    download
                    className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-2 py-0.5 text-[11px] font-medium text-cyan-100 hover:bg-cyan-500/35"
                  >
                    <Download className="h-3 w-3" /> 下载文件
                  </a>
                  <button
                    onClick={() => handleCopyPath(a)}
                    className="inline-flex items-center gap-1 rounded border border-zinc-700 px-1.5 py-0.5 text-[10px] text-zinc-300 hover:border-cyan-500"
                    title={`复制完整本机路径：${a.localPath}`}
                  >
                    {copiedKey === `path-${a.artifactId}` ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" /> 已复制路径
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> 复制本机路径
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
            {c.artifacts.length > 3 && !detailed && (
              <button
                onClick={() => setShowAllArtifacts((v) => !v)}
                className="inline-flex items-center gap-1 pt-0.5 text-[11px] text-cyan-400 hover:underline"
              >
                {showAllArtifacts ? (
                  <>
                    收起下载列表 <ChevronUp className="h-3 w-3" />
                  </>
                ) : (
                  <>
                    展开其余 {c.artifacts.length - 3} 个下载文件 <ChevronDown className="h-3 w-3" />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {detailed && c.relations.length > 0 && (
        <div className="mt-3 rounded-md border border-zinc-800 bg-zinc-950/60 p-2.5 text-xs">
          <div className="mb-1 text-zinc-400">配套组合关系：</div>
          {c.relations.map((r, i) => (
            <button
              key={i}
              onClick={() => onJumpToComponent?.(r.targetId)}
              className="mt-1 block text-left text-cyan-300 hover:underline"
            >
              {r.note}
            </button>
          ))}
        </div>
      )}

      {/* AI collaboration actions */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-zinc-800 pt-2.5 text-[11px]">
        <button
          onClick={handleCopyJson}
          className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2 py-1 text-zinc-300 hover:border-cyan-500 hover:text-cyan-200"
          title="复制该组件完整 JSON 对象，可直接粘贴给 AI 解析"
        >
          {copiedKey === 'json' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copiedKey === 'json' ? '已复制 JSON' : '复制 JSON 给 AI'}
        </button>
        <button
          onClick={handleCopyApi}
          className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2 py-1 text-zinc-300 hover:border-cyan-500 hover:text-cyan-200"
          title="复制该组件的 HTTP 调用 URL，AI 可通过 curl / fetch 实时拉取"
        >
          {copiedKey === 'api' ? <Check className="h-3 w-3 text-emerald-400" /> : <Link2 className="h-3 w-3" />}
          {copiedKey === 'api' ? '已复制 API 链接' : '复制 API 链接'}
        </button>
        {onOpenDetail && !detailed && (
          <button
            onClick={() => onOpenDetail(c.id)}
            className="ml-auto text-cyan-300 hover:text-cyan-200"
          >
            详情 / 关联
          </button>
        )}
      </div>
    </div>
  )
}

export default ComponentCard
