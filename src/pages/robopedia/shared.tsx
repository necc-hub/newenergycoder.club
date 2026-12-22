import { useEffect, useState } from 'react'
import { ExternalLink, ImageOff, X } from 'lucide-react'
import type { CatalogPart, ProcurementGroup } from '@/lib/robopedia'

export function formatCny(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '未报价'
  return `¥${v.toLocaleString('zh-CN', { minimumFractionDigits: v % 1 !== 0 ? 2 : 0, maximumFractionDigits: 2 })}`
}

export const GROUP_BADGE: Record<ProcurementGroup, string> = {
  hardware: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  mechanical: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  embedded: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  vision: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  equipment: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
}

const SPEC_LABELS: Record<string, string> = {
  tau_peak_Nm: '峰值扭矩 (N·m)',
  tau_rated_Nm: '额定扭矩 (N·m)',
  tau_basis: '扭矩口径',
  speed_rated_rpm: '额定转速 (rpm)',
  speed_noload_rpm: '空载转速 (rpm)',
  voltage_V: '额定电压 (V)',
  voltage_range_V: '电压范围',
  voltage_in_V: '输入电压 (V)',
  voltage_range: '电压范围',
  mass_kg: '质量 (kg)',
  od_mm: '外径 (mm)',
  l_mm: '长度 (mm)',
  gear: '减速比',
  kt_Nm_per_A: '转矩常数 (N·m/A)',
  kv_rpm_per_V: 'KV 值',
  i_peak_A: '峰值电流 (A)',
  i_rated_A: '额定电流 (A)',
  current_cont_A: '持续电流 (A)',
  comm: '通信接口',
  mcu: 'MCU',
  clock_mhz: '主频 (MHz)',
  flash_kb: 'Flash (KB)',
  ram_kb: 'RAM (KB)',
  can: 'CAN 路数',
  canfd: '支持 CANFD',
  can_speed_mbps: 'CAN 速率 (Mbps)',
  iface: '接口',
  dims: '尺寸 (mm)',
  size_mm: '尺寸',
  encoder: '编码器',
  ip: '防护等级',
  range_m: '测距范围 (m)',
  fov: '视场角',
  points_per_s: '点频 (点/秒)',
  fps: '帧率 (FPS)',
  accuracy: '精度',
  sl_am_accuracy: 'SLAM 精度',
  slam_accuracy: 'SLAM 精度',
  power_w: '功耗 (W)',
  range_note: '测距说明',
  current_loop_khz: '电流环频率 (kHz)',
  package: '封装',
  category_cn: '器件类型',
}

function fmtSpecVal(v: unknown): string {
  if (typeof v === 'boolean') return v ? '是' : '否'
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(5)))
  return String(v)
}

export function PartSpecsPanel({
  part,
  paidUnitPrice,
  onModelPart,
  compact = false,
}: {
  part: CatalogPart
  paidUnitPrice?: number | null
  onModelPart?: (part: CatalogPart) => void
  compact?: boolean
}) {
  const specs = part.specs || {}
  const entries = Object.entries(specs).filter(([k, v]) => {
    if (v === null || v === undefined || v === '') return false
    if (['doc_pdf', 'image_url', 'image_source', 'price_tiers', 'tags', 'params', 'stock', 'jlc_library', 'lead_time', 'stock_lead', 'coupon'].includes(k)) return false
    if (typeof v === 'object') return false
    return true
  })
  const docPdf = typeof specs.doc_pdf === 'string' ? specs.doc_pdf : null
  const refPrice = part.price_cny ?? null
  const deltaPct =
    refPrice && paidUnitPrice && refPrice > 0 ? ((paidUnitPrice - refPrice) / refPrice) * 100 : null

  return (
    <div className="rounded-md border border-cyan-500/20 bg-zinc-950/80 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-cyan-200">匹配目录部件：{part.model || part.title || part.id}</span>
          {part.vendor_cn && <span className="text-zinc-500">（{part.vendor_cn}）</span>}
          {part.source_tier && (
            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
              来源 {part.source_tier} 级
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {docPdf && (
            <a
              href={docPdf}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
            >
              说明书 PDF <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {onModelPart && part.category === 'actuator' && (
            <button
              onClick={() => onModelPart(part)}
              className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-cyan-200 hover:bg-cyan-500/20"
            >
              用于参数建模
            </button>
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-zinc-300">
        <span>
          目录参考价：<span className="font-mono text-zinc-100">{formatCny(refPrice)}</span>
        </span>
        {paidUnitPrice !== undefined && paidUnitPrice !== null && (
          <span>
            订单实付单价：<span className="font-mono text-emerald-300">{formatCny(paidUnitPrice)}</span>
          </span>
        )}
        {deltaPct !== null && (
          <span className={deltaPct <= 0 ? 'text-emerald-400' : 'text-amber-300'}>
            相对参考价 {deltaPct >= 0 ? '+' : ''}
            {deltaPct.toFixed(1)}%
          </span>
        )}
      </div>
      <div className={`mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 ${compact ? 'max-h-32 overflow-y-auto' : ''}`}>
        {entries.slice(0, compact ? 12 : 24).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 border-b border-zinc-900 pb-1">
            <span className="text-zinc-500">{SPEC_LABELS[k] || k}</span>
            <span className="truncate font-mono text-zinc-200" title={fmtSpecVal(v)}>
              {fmtSpecVal(v)}
            </span>
          </div>
        ))}
      </div>
      {part.url && (
        <div className="mt-2 text-[11px] text-zinc-500">
          目录参数来源（仅参数，未加载上游图片）：
          <a href={part.url} target="_blank" rel="noreferrer" className="ml-1 text-cyan-500 hover:underline">
            查看原始资料链接
          </a>
        </div>
      )}
    </div>
  )
}

export function ProductImage({
  localSrc,
  remoteSrc,
  alt,
  className = 'h-16 w-16',
  enablePreview = true,
}: {
  localSrc?: string | null
  remoteSrc?: string | null
  alt: string
  className?: string
  enablePreview?: boolean
}) {
  const [useRemote, setUseRemote] = useState(false)
  const [bothFailed, setBothFailed] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    setUseRemote(false)
    setBothFailed(false)
  }, [localSrc, remoteSrc])

  const activeSrc = !useRemote ? localSrc || remoteSrc : remoteSrc
  const openPreview = () => {
    if (enablePreview && activeSrc && !bothFailed) setPreviewOpen(true)
  }

  return (
    <>
      {activeSrc && !bothFailed ? (
        <img
          src={activeSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onClick={openPreview}
          onError={() => {
            if (!useRemote && remoteSrc && localSrc && activeSrc === localSrc) {
              setUseRemote(true)
            } else {
              setBothFailed(true)
            }
          }}
          className={`${className} shrink-0 rounded-md border border-zinc-800 bg-zinc-900 object-cover ${
            enablePreview ? 'cursor-zoom-in transition hover:border-cyan-500/50' : ''
          }`}
        />
      ) : (
        <div
          className={`${className} flex shrink-0 flex-col items-center justify-center rounded-md border border-zinc-800 bg-zinc-900/80 text-zinc-600`}
          title={alt}
        >
          <ImageOff className="h-5 w-5" />
          <span className="mt-1 text-[9px]">无图</span>
        </div>
      )}
      {previewOpen && activeSrc && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="max-w-lg rounded-xl border border-zinc-800 bg-zinc-950 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <p className="text-sm font-medium text-zinc-200">{alt}</p>
              <button onClick={() => setPreviewOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={activeSrc}
              alt={alt}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] w-auto rounded-lg object-contain"
            />
            <p className="mt-2 text-xs text-zinc-500">本地缓存商品图，点击空白处关闭</p>
          </div>
        </div>
      )}
    </>
  )
}
