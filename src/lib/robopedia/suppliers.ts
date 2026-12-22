import type { CatalogPart } from './types'

export type ProcurementGroup = 'hardware' | 'mechanical' | 'embedded' | 'vision' | 'equipment'
export type SupplierStage = 'core' | 'repeat' | 'backup' | 'risk'

export const GROUP_LABELS: Record<ProcurementGroup, string> = {
  hardware: '硬件电子',
  mechanical: '机械结构',
  embedded: '嵌入式与主控',
  vision: '视觉与雷达',
  equipment: '工具与仪器',
}

export const STAGE_META: Record<SupplierStage, { label: string; desc: string }> = {
  core: { label: '核心优选', desc: '默认规则：下单≥4次，或复购且货值≥¥2,000' },
  repeat: { label: '稳定复购', desc: '默认规则：下单≥2次但未到核心优选' },
  backup: { label: '备选观察', desc: '默认规则：仅下过 1 单，尚无复购' },
  risk: { label: '风险关注', desc: '默认规则：命中 RoboWiki 红黑榜黑榜，或手动标记' },
}

export interface ProcurementLine {
  key: string
  orderId: string
  orderDay: string
  orderTime: string
  status: string
  refundStatus: string | null
  shopName: string
  shopUrl: string | null
  itemId: string | null
  title: string
  skuText: string
  quantity: number
  unitPriceCny: number | null
  listPriceCny: number | null
  lineGoodsCny: number | null
  itemUrl: string | null
  imageRemote: string | null
  imageLocal: string | null
  group: ProcurementGroup
  subcategory: string
  brand: string | null
  specChips: string[]
  description: string
  orderActualFeeCny: number | null
  orderPostFeeCny: number | null
  matchedPart: CatalogPart | null
  matchToken: string | null
}

export interface RedBlackEntry {
  name: string | null
  displayName?: string | null
  listing: '红榜' | '黑榜'
  channel?: string | null
  category?: string | null
  shopType?: string | null
  reason?: string | null
  services?: string[]
}

export interface RedBlackMatch {
  listing: '红榜' | '黑榜'
  reason: string
  shopType: string | null
  matchedName: string
}

export interface SupplierItemAgg {
  itemKey: string
  itemId: string | null
  title: string
  skuText: string
  imageLocal: string | null
  imageRemote: string | null
  itemUrl: string | null
  quantity: number
  orderCount: number
  repurchaseExtra: number
  totalGoodsCny: number
  avgUnitPriceCny: number | null
  minUnitPriceCny: number | null
  maxUnitPriceCny: number | null
  lastOrderDay: string
  sampleLine: ProcurementLine
}

export interface SupplierUserMeta {
  stageOverride?: SupplierStage
  tags?: string[]
  note?: string
  rating?: number
  pinned?: boolean
}

export interface SupplierSummary {
  shopName: string
  shopUrl: string | null
  groups: ProcurementGroup[]
  groupSpend: Partial<Record<ProcurementGroup, number>>
  primaryGroup: ProcurementGroup
  subcategoryBreakdown: Array<{ subcategory: string; lineCount: number; orderCount: number; goodsCny: number }>
  purchaseCount: number
  repurchaseCount: number
  totalQuantity: number
  itemKindCount: number
  repeatItemKindCount: number
  itemRepurchaseEvents: number
  maxItemOrderCount: number
  totalGoodsCny: number
  totalOrderPaidCny: number
  avgOrderGoodsCny: number
  avgDiscountPct: number | null
  firstOrderDay: string
  lastOrderDay: string
  activeMonths: number
  recencyDays: number | null
  isActive90d: boolean
  matchedCatalogCount: number
  redBlack: RedBlackMatch | null
  defaultStage: SupplierStage
  stage: SupplierStage
  meta: SupplierUserMeta
  items: SupplierItemAgg[]
  topItems: SupplierItemAgg[]
}

export interface SupplierFilter {
  group?: ProcurementGroup | 'all'
  subcategory?: string
  stage?: SupplierStage | 'all'
  redBlack?: 'all' | '红榜' | '黑榜'
  onlyRepeat?: boolean
  minPurchaseCount?: number
  minSpendCny?: number
  keyword?: string
  tag?: string
}

export type SupplierSortKey = 'totalGoodsCny' | 'purchaseCount' | 'repurchaseCount' | 'repeatItemKindCount' | 'lastOrderDay' | 'avgOrderGoodsCny' | 'rating'

export interface SubcategoryInfo {
  group: ProcurementGroup
  label: string
}

export interface NecAssetParam {
  label: string
  value: string
}

export interface NecAsset {
  id: string
  name: string
  model: string
  group: ProcurementGroup
  categoryLabel: string
  sourceType: string
  description: string
  params: NecAssetParam[]
  orderKeywords: string[]
  images: string[]
  projectImage?: string
  coverImage: string | null
  sourceRef: string
  catalogPart: CatalogPart | null
  catalogPartId: string | null
  kind?: string
  source_tier?: 'A' | 'B' | 'C' | null
  verified?: boolean | number | null
  last_checked?: string | null
  origin?: string | null
  url?: string | null
  sources?: Array<{ url: string; kind?: string; checked_on?: string }>
  license?: string | null
  notes?: string | null
  ownedEvidence: {
    orderCount: number
    repurchaseCount: number
    quantity: number
    totalGoodsCny: number
    avgUnitPriceCny: number | null
    lastOrderDay: string | null
    sampleImage: string | null
    topShops: string[]
  }
  nonOrderEvidence?: {
    quantity: number
    unitPriceCny: number
    listPriceCny: number | null
    discountLabel?: string
    channelNote: string
  }
}

export interface LabEquipmentItem {
  seq: number
  name: string
  spec: string
  qty: string
  refPrice: string
  subtotal: string
  note: string
}

export interface TaobaoDatasetSummary {
  generatedAt: string
  dateRange: { min: string | null; max: string | null }
  raw: {
    pagesRead: number
    allShopOrders: number
    closedOrders: number
    refundedLines: number
    nonRoboticsLines: number
    validRoboticsLines: number
  }
  roboticsOrderCount: number
  roboticsLineCount: number
  roboticsItemKindCount: number
  supplierCount: number
  roboticsGoodsCny: number
  roboticsOrderPaidCny: number
  matchedCatalogLineCount: number
  images?: { downloaded: number; failed: number; alreadyCached: number }
  byGroup: Record<ProcurementGroup, { label: string; lineCount: number; orderCount: number; quantity: number; goodsCny: number }>
  monthly: Array<{ month: string; goodsCny: number; orderCount: number; lineCount: number }>
}

export interface EducationDiscountRow {
  name: string
  category: string
  marketPriceCny: number | null
  eduPriceCny: number | null
  discountOffPct: number | null
  quotaText: string
  plannedQty: number | null
  note: string
  sourceLabel: string
  matchedPart: CatalogPart | null
}

export type StepOriginType = 'local' | 'zip' | 'gitee-official' | 'official' | 'github'

export interface StepCatalogItem {
  id: string
  name: string
  fileName: string
  ext: string
  category: string
  categoryLabel: string
  sizeBytes: number
  originType: StepOriginType
  originLabel: string
  localPath: string
  downloadUrl: string
  viewUrl: string
  sourceRef: string
  sourceUrl: string | null
  modelTags: string[]
  relatedPartIds: string[]
  relatedAssetIds: string[]
}

export interface StepCatalogResponse {
  summary: {
    total: number
    looseLocalScanned: number
    fromZipIncluded: number
    downloadedIncluded: number
    linkedToParts: number
    linkedToAssets: number
    byCategory: Record<string, number>
    byOrigin: Record<string, number>
  }
  categories: Record<string, string>
  items: StepCatalogItem[]
}

export interface TaobaoDataset {
  summary: TaobaoDatasetSummary
  educationDiscounts?: EducationDiscountRow[]
  groups: Record<string, string>
  subcategories: Record<string, SubcategoryInfo>
  lines: ProcurementLine[]
  orders: Array<{
    orderId: string
    orderDay: string
    orderTime: string
    status: string
    shopName: string
    shopUrl: string | null
    orderActualFeeCny: number | null
    orderPostFeeCny: number | null
    hasNonRobotItems: boolean
    roboticsLineCount: number
    roboticsGoodsCny: number
    lines: string[]
  }>
  redBlack: RedBlackEntry[]
  necAssets: NecAsset[]
  labEquipment: { items: LabEquipmentItem[]; sourceRef: string | null }
}

function daysBetween(fromDay: string, toDay: string): number | null {
  const a = Date.parse(`${fromDay}T00:00:00Z`)
  const b = Date.parse(`${toDay}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  return Math.round((b - a) / 86400000)
}

export function resolveRedBlack(shopName: string, redBlack: RedBlackEntry[]): RedBlackMatch | null {
  const clean = (s: string | null | undefined) => (s || '').trim().toLowerCase()
  const target = clean(shopName)
  if (!target) return null

  for (const entry of redBlack) {
    const n = clean(entry.name)
    if (n && n === target) {
      return { listing: entry.listing, reason: entry.reason || '', shopType: entry.shopType ?? null, matchedName: entry.name || shopName }
    }
  }
  for (const entry of redBlack) {
    for (const cand of [entry.name, entry.displayName]) {
      const c = clean(cand)
      const minLen = /[\u4e00-\u9fa5]/.test(c) ? 3 : 5
      if (c.length >= minLen && (target.includes(c) || c.includes(target))) {
        return { listing: entry.listing, reason: entry.reason || '', shopType: entry.shopType ?? null, matchedName: entry.name || c }
      }
    }
  }
  return null
}

export function defaultSupplierStage(
  purchaseCount: number,
  totalGoodsCny: number,
  redBlackListing: '红榜' | '黑榜' | null,
): SupplierStage {
  if (redBlackListing === '黑榜') return 'risk'
  if (purchaseCount >= 4 || (purchaseCount >= 2 && totalGoodsCny >= 2000)) return 'core'
  if (purchaseCount >= 2) return 'repeat'
  return 'backup'
}

export function aggregateSuppliers(
  lines: ProcurementLine[],
  redBlack: RedBlackEntry[] = [],
  metaMap: Record<string, SupplierUserMeta> = {},
  referenceMaxDay?: string | null,
): SupplierSummary[] {
  const byShop = new Map<string, ProcurementLine[]>()
  let maxDay = referenceMaxDay || ''
  for (const ln of lines) {
    if (ln.orderDay > maxDay) maxDay = ln.orderDay
    const arr = byShop.get(ln.shopName)
    if (arr) arr.push(ln)
    else byShop.set(ln.shopName, [ln])
  }

  const out: SupplierSummary[] = []
  for (const [shopName, shopLines] of byShop) {
    const orderIds = new Set<string>()
    const orderPaid = new Map<string, number>()
    const days = new Set<string>()
    const months = new Set<string>()
    const groupSpend: Partial<Record<ProcurementGroup, number>> = {}
    const groupLines = new Map<ProcurementGroup, number>()
    const subMap = new Map<string, { lines: number; orders: Set<string>; goods: number }>()
    const itemMap = new Map<string, ProcurementLine[]>()
    const matchedIds = new Set<string>()
    const discountPcts: number[] = []

    let totalQty = 0
    let totalGoods = 0
    let firstDay = ''

    for (const ln of shopLines) {
      orderIds.add(ln.orderId)
      if (!orderPaid.has(ln.orderId)) orderPaid.set(ln.orderId, ln.orderActualFeeCny ?? 0)
      if (ln.orderDay) {
        days.add(ln.orderDay)
        months.add(ln.orderDay.slice(0, 7))
        if (!firstDay || ln.orderDay < firstDay) firstDay = ln.orderDay
        if (!maxDay || ln.orderDay > maxDay) maxDay = ln.orderDay
      }
      totalQty += ln.quantity
      const goods = ln.lineGoodsCny ?? 0
      totalGoods += goods
      groupSpend[ln.group] = (groupSpend[ln.group] ?? 0) + goods
      groupLines.set(ln.group, (groupLines.get(ln.group) ?? 0) + 1)
      if (ln.matchedPart) matchedIds.add(ln.matchedPart.id)
      if (ln.listPriceCny && ln.unitPriceCny !== null && ln.listPriceCny > 0 && ln.unitPriceCny < ln.listPriceCny) {
        discountPcts.push(((ln.listPriceCny - ln.unitPriceCny) / ln.listPriceCny) * 100)
      }

      const sub = subMap.get(ln.subcategory) || { lines: 0, orders: new Set<string>(), goods: 0 }
      sub.lines += 1
      sub.orders.add(ln.orderId)
      sub.goods += goods
      subMap.set(ln.subcategory, sub)

      const itemKey = ln.itemId || `${ln.title}||${ln.skuText}`
      const arr = itemMap.get(itemKey)
      if (arr) arr.push(ln)
      else itemMap.set(itemKey, [ln])
    }

    let totalOrderPaid = 0
    for (const v of orderPaid.values()) totalOrderPaid += v

    const sortedShopLines = [...shopLines].sort((a, b) => b.orderTime.localeCompare(a.orderTime))
    const items: SupplierItemAgg[] = []
    for (const [itemKey, arr] of itemMap) {
      const itemOrderIds = new Set(arr.map((x) => x.orderId))
      const prices = arr.map((x) => x.unitPriceCny).filter((v): v is number => v !== null)
      const sampleLine = [...arr].sort((a, b) => b.orderTime.localeCompare(a.orderTime))[0]
      const quantity = arr.reduce((s, x) => s + x.quantity, 0)
      const lineGoods = arr.reduce((s, x) => s + (x.lineGoodsCny ?? 0), 0)
      items.push({
        itemKey,
        itemId: sampleLine.itemId,
        title: sampleLine.title,
        skuText: sampleLine.skuText,
        imageLocal: sampleLine.imageLocal,
        imageRemote: sampleLine.imageRemote,
        itemUrl: sampleLine.itemUrl,
        quantity,
        orderCount: itemOrderIds.size,
        repurchaseExtra: Math.max(0, itemOrderIds.size - 1),
        totalGoodsCny: Math.round(lineGoods * 100) / 100,
        avgUnitPriceCny: prices.length ? Math.round((prices.reduce((s, v) => s + v, 0) / prices.length) * 100) / 100 : null,
        minUnitPriceCny: prices.length ? Math.min(...prices) : null,
        maxUnitPriceCny: prices.length ? Math.max(...prices) : null,
        lastOrderDay: arr.reduce((acc, x) => (x.orderDay > acc ? x.orderDay : acc), ''),
        sampleLine,
      })
    }
    items.sort((a, b) => b.totalGoodsCny - a.totalGoodsCny || b.orderCount - a.orderCount)

    const topItems = [...items]
      .sort((a, b) => b.orderCount - a.orderCount || b.totalGoodsCny - a.totalGoodsCny)
      .slice(0, 8)

    const purchaseCount = orderIds.size
    const redBlackMatch = resolveRedBlack(shopName, redBlack)
    const meta = metaMap[shopName] || {}
    const defStage = defaultSupplierStage(purchaseCount, totalGoods, redBlackMatch?.listing ?? null)
    const lastOrderDay = sortedShopLines[0]?.orderDay || ''
    const recencyDays = maxDay && lastOrderDay ? daysBetween(lastOrderDay, maxDay) : null

    const subBreak = [...subMap.entries()]
      .map(([subcategory, v]) => ({
        subcategory,
        lineCount: v.lines,
        orderCount: v.orders.size,
        goodsCny: Math.round(v.goods * 100) / 100,
      }))
      .sort((a, b) => b.goodsCny - a.goodsCny)

    const groups = ([...groupLines.entries()] as Array<[ProcurementGroup, number]>)
      .sort((a, b) => b[1] - a[1])
      .map(([g]) => g)

    out.push({
      shopName,
      shopUrl: sortedShopLines[0]?.shopUrl || null,
      groups,
      groupSpend,
      primaryGroup: groups[0] || 'hardware',
      subcategoryBreakdown: subBreak,
      purchaseCount,
      repurchaseCount: Math.max(0, purchaseCount - 1),
      totalQuantity: totalQty,
      itemKindCount: items.length,
      repeatItemKindCount: items.filter((i) => i.orderCount >= 2).length,
      itemRepurchaseEvents: items.reduce((s, i) => s + i.repurchaseExtra, 0),
      maxItemOrderCount: items.reduce((m, i) => Math.max(m, i.orderCount), 0),
      totalGoodsCny: Math.round(totalGoods * 100) / 100,
      totalOrderPaidCny: Math.round(totalOrderPaid * 100) / 100,
      avgOrderGoodsCny: purchaseCount ? Math.round((totalGoods / purchaseCount) * 100) / 100 : 0,
      avgDiscountPct: discountPcts.length
        ? Math.round((discountPcts.reduce((s, v) => s + v, 0) / discountPcts.length) * 10) / 10
        : null,
      firstOrderDay: firstDay,
      lastOrderDay,
      activeMonths: months.size,
      recencyDays,
      isActive90d: recencyDays !== null && recencyDays <= 90,
      matchedCatalogCount: matchedIds.size,
      redBlack: redBlackMatch,
      defaultStage: defStage,
      stage: meta.stageOverride ?? defStage,
      meta: {
        ...meta,
        tags: meta.tags || [],
        rating: meta.rating || 0,
        note: meta.note || '',
        pinned: Boolean(meta.pinned),
      },
      items,
      topItems,
    })
  }

  out.sort((a, b) => {
    if (Boolean(a.meta.pinned) !== Boolean(b.meta.pinned)) return a.meta.pinned ? -1 : 1
    return b.totalGoodsCny - a.totalGoodsCny
  })
  return out
}

export function filterAndSortSuppliers(
  suppliers: SupplierSummary[],
  filter: SupplierFilter,
  sortBy: SupplierSortKey = 'totalGoodsCny',
  sortDir: 'asc' | 'desc' = 'desc',
): SupplierSummary[] {
  const kw = (filter.keyword || '').trim().toLowerCase()
  const filtered = suppliers.filter((s) => {
    if (filter.group && filter.group !== 'all' && !s.groups.includes(filter.group)) return false
    if (filter.subcategory && !s.subcategoryBreakdown.some((b) => b.subcategory === filter.subcategory)) return false
    if (filter.stage && filter.stage !== 'all' && s.stage !== filter.stage) return false
    if (filter.redBlack && filter.redBlack !== 'all') {
      if (!s.redBlack || s.redBlack.listing !== filter.redBlack) return false
    }
    if (filter.onlyRepeat && s.purchaseCount < 2) return false
    if (filter.minPurchaseCount !== undefined && filter.minPurchaseCount > 0 && s.purchaseCount < filter.minPurchaseCount) return false
    if (filter.minSpendCny !== undefined && filter.minSpendCny > 0 && s.totalGoodsCny < filter.minSpendCny) return false
    if (filter.tag && !(s.meta.tags || []).includes(filter.tag)) return false
    if (kw) {
      const hay = [
        s.shopName,
        s.meta.note || '',
        ...(s.meta.tags || []),
        ...s.topItems.map((i) => i.title),
        ...s.items.slice(0, 30).map((i) => i.title),
      ].join(' ').toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })

  return [...filtered].sort((a, b) => {
    if (Boolean(a.meta.pinned) !== Boolean(b.meta.pinned)) return a.meta.pinned ? -1 : 1
    let cmp = 0
    if (sortBy === 'lastOrderDay') cmp = a.lastOrderDay.localeCompare(b.lastOrderDay)
    else if (sortBy === 'rating') cmp = (a.meta.rating || 0) - (b.meta.rating || 0)
    else cmp = (a[sortBy] as number) - (b[sortBy] as number)
    return sortDir === 'asc' ? cmp : -cmp
  })
}

export interface SupplierDashboardStats {
  supplierCount: number
  repeatSupplierCount: number
  repeatSupplierRatioPct: number
  totalRepurchaseOrders: number
  totalRepeatItemEvents: number
  totalGoodsCny: number
  top10SpendSharePct: number
  redListCount: number
  blackListCount: number
  active90dCount: number
  stageCounts: Record<SupplierStage, number>
  groupStats: Array<{ group: ProcurementGroup; label: string; supplierCount: number; goodsCny: number; repeatSupplierCount: number }>
}

export function buildSupplierDashboard(suppliers: SupplierSummary[]): SupplierDashboardStats {
  const n = suppliers.length
  const repeatSuppliers = suppliers.filter((s) => s.purchaseCount >= 2)
  const totalGoods = suppliers.reduce((s, x) => s + x.totalGoodsCny, 0)
  const sortedByGoods = [...suppliers].sort((a, b) => b.totalGoodsCny - a.totalGoodsCny)
  const top10Goods = sortedByGoods.slice(0, 10).reduce((s, x) => s + x.totalGoodsCny, 0)
  const stageCounts: Record<SupplierStage, number> = { core: 0, repeat: 0, backup: 0, risk: 0 }
  for (const s of suppliers) stageCounts[s.stage] += 1

  const groups: ProcurementGroup[] = ['hardware', 'mechanical', 'embedded', 'vision', 'equipment']
  const groupStats = groups.map((g) => {
    const inGroup = suppliers.filter((s) => s.groups.includes(g))
    return {
      group: g,
      label: GROUP_LABELS[g],
      supplierCount: inGroup.length,
      goodsCny: Math.round(inGroup.reduce((sum, s) => sum + (s.groupSpend[g] ?? 0), 0) * 100) / 100,
      repeatSupplierCount: inGroup.filter((s) => s.purchaseCount >= 2).length,
    }
  })

  return {
    supplierCount: n,
    repeatSupplierCount: repeatSuppliers.length,
    repeatSupplierRatioPct: n ? Math.round((repeatSuppliers.length / n) * 1000) / 10 : 0,
    totalRepurchaseOrders: suppliers.reduce((s, x) => s + x.repurchaseCount, 0),
    totalRepeatItemEvents: suppliers.reduce((s, x) => s + x.itemRepurchaseEvents, 0),
    totalGoodsCny: Math.round(totalGoods * 100) / 100,
    top10SpendSharePct: totalGoods > 0 ? Math.round((top10Goods / totalGoods) * 1000) / 10 : 0,
    redListCount: suppliers.filter((s) => s.redBlack?.listing === '红榜').length,
    blackListCount: suppliers.filter((s) => s.redBlack?.listing === '黑榜').length,
    active90dCount: suppliers.filter((s) => s.isActive90d).length,
    stageCounts,
    groupStats,
  }
}

export function buildSupplierListCsv(suppliers: SupplierSummary[]): string {
  const esc = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return ''
    const s = String(v)
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const header = [
    '店铺名称', '主营域', '购买订单数', '复购下单次数', '复购率%', '同款复购商品款数', '累计商品件数',
    '商品货值(元)', '整单实付(元)', '平均客单价(元)', '红黑榜', '管理阶段', '星级评分', '标签', '备注',
    '首单日期', '最近下单日期', '店铺链接',
  ]
  const rows = suppliers.map((s) => [
    s.shopName,
    s.groups.map((g) => GROUP_LABELS[g]).join('/'),
    s.purchaseCount,
    s.repurchaseCount,
    s.purchaseCount ? Math.round((s.repurchaseCount / s.purchaseCount) * 1000) / 10 : 0,
    s.repeatItemKindCount,
    s.totalQuantity,
    s.totalGoodsCny,
    s.totalOrderPaidCny,
    s.avgOrderGoodsCny,
    s.redBlack?.listing ?? '',
    STAGE_META[s.stage].label,
    s.meta.rating || '',
    (s.meta.tags || []).join('、'),
    s.meta.note || '',
    s.firstOrderDay,
    s.lastOrderDay,
    s.shopUrl || '',
  ])
  return [header.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n')
}
