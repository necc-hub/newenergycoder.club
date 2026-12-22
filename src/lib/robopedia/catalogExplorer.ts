import type { CatalogPart } from './types'
import type { ProcurementLine, EducationDiscountRow } from './suppliers'

export interface CatalogPartLocalInfo {
  stepCount: number
  steps: Array<{ fileName: string; sizeBytes: number; downloadUrl: string }>
  orderCount: number
  totalQuantity: number
  avgUnitPriceCny: number | null
  educationPriceCny: number | null
  marketPriceCny: number | null
  primaryImage: string | null
  primaryImageRemote: string | null
  shopName: string | null
}

export const LOCAL_CAT_LABELS: Record<string, string> = {
  actuator: '关节电机',
  motor_bldc: '无刷电机',
  servo: '舵机',
  controller_high: '上位机',
  controller_low: '下位机',
  structural: '机械结构',
  imu: 'IMU 惯性',
  lidar: '激光雷达',
  camera: '深度相机/相机',
  battery: '电池',
  connector: '连接器/线束',
  module: '功能模块',
  chip: '芯片',
  open_hw: '开源硬件',
  motor_driver: '电机驱动',
  esc: '电调',
  sensor: '传感器',
  charger: '充电器',
  power: '电源模块',
  wheel: '轮子',
  referee: '裁判模块',
  equipment: '实验设备',
}

export const SPEC_FIELD_META: Record<string, { label: string; unit: string }> = {
  tau_rated_Nm: { label: '额定扭矩', unit: ' N·m' },
  tau_peak_Nm: { label: '峰值扭矩', unit: ' N·m' },
  speed_rated_rpm: { label: '额定转速', unit: ' rpm' },
  speed_noload_rpm: { label: '空载转速', unit: ' rpm' },
  voltage_V: { label: '额定电压', unit: ' V' },
  voltage_in_V: { label: '输入电压', unit: ' V' },
  mass_kg: { label: '质量', unit: ' kg' },
  gear: { label: '减速比', unit: ':1' },
  od_mm: { label: '外径', unit: ' mm' },
  l_mm: { label: '长度', unit: ' mm' },
  kt_Nm_per_A: { label: '转矩常数', unit: ' N·m/A' },
  current_cont_A: { label: '持续电流', unit: ' A' },
  i_peak_A: { label: '峰值电流', unit: ' A' },
  i_rated_A: { label: '额定电流', unit: ' A' },
  range_m: { label: '测距范围', unit: ' m' },
  range_min_m: { label: '最小测距', unit: ' m' },
  points_per_s: { label: '点频', unit: ' 点/秒' },
  fps: { label: '帧率', unit: ' FPS' },
  power_w: { label: '功耗', unit: ' W' },
  clock_mhz: { label: '主频', unit: ' MHz' },
  flash_kb: { label: 'Flash', unit: ' KB' },
  ram_kb: { label: 'RAM', unit: ' KB' },
  can: { label: 'CAN 路数', unit: '' },
  can_speed_mbps: { label: 'CAN 速率', unit: ' Mbps' },
  comm: { label: '通信接口', unit: '' },
  tau_basis: { label: '扭矩口径', unit: '' },
  rotor_inertia_kgm2: { label: '转子惯量', unit: ' kg·m²' },
  armature_kgm2: { label: '转子惯量(折算)', unit: ' kg·m²' },
  encoder: { label: '编码器', unit: '' },
  fov: { label: '视场角', unit: '' },
  ip: { label: '防护等级', unit: '' },
  capacity_mAh: { label: '电池容量', unit: ' mAh' },
}

export const CATEGORY_FACT_KEYS: Record<string, string[]> = {
  actuator: ['tau_peak_Nm', 'tau_rated_Nm', 'gear', 'mass_kg'],
  motor_bldc: ['tau_peak_Nm', 'tau_rated_Nm', 'kv_rpm_per_V', 'mass_kg'],
  servo: ['tau_peak_Nm', 'voltage_V', 'mass_kg', 'speed_rated_rpm'],
  controller_high: ['mcu', 'voltage_in_V', 'power_w', 'mass_kg'],
  controller_low: ['mcu', 'can', 'voltage_in_V', 'mass_kg'],
  battery: ['voltage_V', 'mass_kg', 'capacity_mAh', 'voltage_range_V'],
  esc: ['current_cont_A', 'voltage_in_V', 'comm', 'mass_kg'],
  motor_driver: ['current_cont_A', 'voltage_in_V', 'comm', 'mass_kg'],
  camera: ['fov', 'range_m', 'mass_kg', 'fps'],
  lidar: ['range_m', 'points_per_s', 'fps', 'mass_kg'],
  imu: ['comm', 'voltage_V', 'mass_kg', 'dims'],
  sensor: ['comm', 'voltage_V', 'mass_kg', 'package'],
}

export const GENERIC_FACT_KEYS = ['voltage_V', 'voltage_in_V', 'comm', 'mcu', 'current_cont_A', 'mass_kg', 'gear', 'tau_peak_Nm', 'tau_rated_Nm', 'dims', 'package']

export function specFieldLabel(key: string): { label: string; unit: string } {
  return SPEC_FIELD_META[key] || { label: key, unit: '' }
}

export function formatFactValue(key: string, raw: unknown): string | null {
  if (raw === null || raw === undefined || raw === '') return null
  if (typeof raw === 'boolean') return raw ? '支持' : '否'
  const meta = specFieldLabel(key)
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const num = Number.isInteger(raw) ? String(raw) : String(Number(raw.toFixed(4)))
    return `${num}${meta.unit}`
  }
  return String(raw)
}

export function partFactItems(part: CatalogPart, max = 4): Array<{ key: string; label: string; value: string }> {
  const specs = part.specs || {}
  const preferred = [...(CATEGORY_FACT_KEYS[part.category] || []), ...GENERIC_FACT_KEYS, ...Object.keys(specs)]
  const out: Array<{ key: string; label: string; value: string }> = []
  const seen = new Set<string>()
  for (const k of preferred) {
    if (seen.has(k)) continue
    seen.add(k)
    const val = formatFactValue(k, specs[k])
    if (val === null) continue
    out.push({ key: k, label: specFieldLabel(k).label, value: val })
    if (out.length >= max) break
  }
  return out
}

export function buildPartLocalIndex(
  lines: ProcurementLine[],
  steps: Array<{ fileName: string; sizeBytes: number; downloadUrl: string; relatedPartIds: string[] }>,
  educationDiscounts: EducationDiscountRow[] = [],
): Map<string, CatalogPartLocalInfo> {
  const map = new Map<string, CatalogPartLocalInfo>()
  const ensure = (pid: string): CatalogPartLocalInfo => {
    let rec = map.get(pid)
    if (!rec) {
      rec = {
        stepCount: 0, steps: [], orderCount: 0, totalQuantity: 0,
        avgUnitPriceCny: null, educationPriceCny: null, marketPriceCny: null,
        primaryImage: null, primaryImageRemote: null, shopName: null,
      }
      map.set(pid, rec)
    }
    return rec
  }

  const linesByPart = new Map<string, ProcurementLine[]>()
  for (const ln of lines) {
    const pid = ln.matchedPart?.id
    if (!pid) continue
    const arr = linesByPart.get(pid)
    if (arr) arr.push(ln)
    else linesByPart.set(pid, [ln])
  }
  for (const [pid, arr] of linesByPart) {
    const rec = ensure(pid)
    rec.orderCount = new Set(arr.map((l) => l.orderId)).size
    rec.totalQuantity = arr.reduce((s, l) => s + (l.quantity || 0), 0)
    const prices = arr.map((l) => l.unitPriceCny).filter((v): v is number => v !== null && v !== undefined)
    rec.avgUnitPriceCny = prices.length ? Math.round((prices.reduce((s, v) => s + v, 0) / prices.length) * 100) / 100 : null
    const newest = [...arr].sort((a, b) => b.orderTime.localeCompare(a.orderTime))[0]
    rec.primaryImage = newest.imageLocal || null
    rec.primaryImageRemote = newest.imageRemote || null
    rec.shopName = newest.shopName || null
  }

  const seenStepKey = new Map<string, Set<string>>()
  for (const s of steps) {
    for (const pid of s.relatedPartIds || []) {
      const rec = ensure(pid)
      const set = seenStepKey.get(pid) || new Set<string>()
      if (set.has(s.downloadUrl)) continue
      set.add(s.downloadUrl)
      seenStepKey.set(pid, set)
      rec.steps.push({ fileName: s.fileName, sizeBytes: s.sizeBytes, downloadUrl: s.downloadUrl })
    }
  }
  for (const rec of map.values()) rec.stepCount = rec.steps.length

  for (const ed of educationDiscounts) {
    const pid = ed.matchedPart?.id
    if (!pid) continue
    const rec = ensure(pid)
    if (rec.educationPriceCny === null && ed.eduPriceCny !== null) {
      rec.educationPriceCny = ed.eduPriceCny
      rec.marketPriceCny = ed.marketPriceCny ?? rec.marketPriceCny
    }
  }

  return map
}

export interface RangeAxis {
  key: string
  label: string
  unit: string
  min: number
  max: number
}

export function extractRangeAxes(pool: CatalogPart[], minCoverage = 0.2): RangeAxis[] {
  if (!pool.length) return []
  const valuesByKey = new Map<string, number[]>()
  for (const p of pool) {
    for (const [k, v] of Object.entries(p.specs || {})) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        const arr = valuesByKey.get(k) || []
        arr.push(v)
        valuesByKey.set(k, arr)
      }
    }
  }
  const axes: RangeAxis[] = []
  for (const [key, vals] of valuesByKey) {
    if (vals.length / pool.length < minCoverage) continue
    if (vals.every((v) => v === vals[0])) continue
    const min = Math.min(...vals)
    const max = Math.max(...vals)
    axes.push({ key, label: specFieldLabel(key).label, unit: specFieldLabel(key).unit, min, max })
  }
  const priorityOrder = Object.keys(SPEC_FIELD_META)
  axes.sort((a, b) => {
    const ia = priorityOrder.indexOf(a.key)
    const ib = priorityOrder.indexOf(b.key)
    if (ia >= 0 && ib >= 0) return ia - ib
    if (ia >= 0) return -1
    if (ib >= 0) return 1
    return a.label.localeCompare(b.label, 'zh-CN')
  })
  return axes.slice(0, 12)
}

export interface CatalogFilterCriteria {
  category?: string
  subtype?: string
  brand?: string
  keyword?: string
  ranges?: Record<string, [number, number]>
  offerOnly?: boolean
  purchasedOnly?: boolean
  modelOnly?: boolean
  sortKey?: string
  sortDir?: 'asc' | 'desc'
}

export interface CatalogViewItem {
  part: CatalogPart
  local: CatalogPartLocalInfo
  bestPriceCny: number | null
  referencePriceCny: number | null
  hasOffer: boolean
}

export function buildCatalogViewItems(pool: CatalogPart[], localMap: Map<string, CatalogPartLocalInfo>): CatalogViewItem[] {
  const emptyLocal: CatalogPartLocalInfo = {
    stepCount: 0, steps: [], orderCount: 0, totalQuantity: 0,
    avgUnitPriceCny: null, educationPriceCny: null, marketPriceCny: null,
    primaryImage: null, primaryImageRemote: null, shopName: null,
  }
  return pool.map((part) => {
    const local = localMap.get(part.id) || emptyLocal
    const ref = part.price_cny ?? null
    const edu = local.educationPriceCny
    const avg = local.avgUnitPriceCny
    // best known favorable price: education discount first, else cheaper purchase price, else catalog price
    let best: number | null = ref
    if (edu !== null && (best === null || edu < best)) best = edu
    if (avg !== null && (best === null || avg < best)) best = avg
    const hasOffer = (edu !== null && ref !== null && edu < ref) || (avg !== null && ref !== null && avg < ref) || edu !== null
    return { part, local, bestPriceCny: best, referencePriceCny: ref, hasOffer }
  })
}

export function filterAndSortCatalogItems(
  items: CatalogViewItem[],
  criteria: CatalogFilterCriteria,
): CatalogViewItem[] {
  const kw = (criteria.keyword || '').trim().toLowerCase()
  const activeRanges = Object.entries(criteria.ranges || {}).filter(
    (entry) => Array.isArray(entry[1]) && entry[1].length === 2 && Number.isFinite(entry[1][0]) && Number.isFinite(entry[1][1]),
  )

  const filtered = items.filter((it) => {
    const p = it.part
    if (criteria.category && p.category !== criteria.category) return false
    if (criteria.subtype && (p.subtype || '') !== criteria.subtype) return false
    if (criteria.brand && (p.vendor || '') !== criteria.brand) return false
    if (criteria.offerOnly && !it.hasOffer) return false
    if (criteria.purchasedOnly && it.local.orderCount <= 0) return false
    if (criteria.modelOnly && it.local.stepCount <= 0) return false

    if (kw) {
      const hay = `${p.model || ''} ${p.title || ''} ${p.vendor || ''} ${p.vendor_cn || ''} ${p.id}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }

    for (const [key, [lo, hi]] of activeRanges) {
      const v = p.specs?.[key]
      // missing numeric spec is 'unknown', excluded from numeric range filter (never treated as 0)
      if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) return false
    }
    return true
  })

  const sortKey = criteria.sortKey || ''
  const sortDir = criteria.sortDir || (sortKey === 'price' || sortKey === 'bestPrice' ? 'asc' : 'desc')
  const numOrNull = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

  return [...filtered].sort((a, b) => {
    let av: number | null = null
    let bv: number | null = null
    if (sortKey === 'price') {
      av = numOrNull(a.part.price_cny)
      bv = numOrNull(b.part.price_cny)
    } else if (sortKey === 'bestPrice') {
      av = numOrNull(a.bestPriceCny)
      bv = numOrNull(b.bestPriceCny)
    } else if (sortKey === 'stepCount') {
      av = a.local.stepCount
      bv = b.local.stepCount
    } else if (sortKey && sortKey !== 'default') {
      av = numOrNull(a.part.specs?.[sortKey])
      bv = numOrNull(b.part.specs?.[sortKey])
    } else {
      // default: has model / offer preferred, then rated torque, then source tier
      const aScore = (a.local.stepCount > 0 ? 2 : 0) + (a.hasOffer ? 1 : 0)
      const bScore = (b.local.stepCount > 0 ? 2 : 0) + (b.hasOffer ? 1 : 0)
      if (aScore !== bScore) return bScore - aScore
      const at = numOrNull(a.part.specs?.tau_rated_Nm) ?? numOrNull(a.part.specs?.tau_peak_Nm) ?? -1
      const bt = numOrNull(b.part.specs?.tau_rated_Nm) ?? numOrNull(b.part.specs?.tau_peak_Nm) ?? -1
      return bt - at
    }
    // null always last regardless of direction
    if (av === null && bv === null) return 0
    if (av === null) return 1
    if (bv === null) return -1
    return sortDir === 'asc' ? av - bv : bv - av
  })
}
