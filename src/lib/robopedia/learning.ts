import type { CatalogPart } from './types'

export interface PaidQuoteLike {
  partId: string | null
  priceCny: number
  priceKind: string
  sourceType: string
  reliableForBudget: boolean
  quotedAt?: string | null
}

export interface PaidPriceBenchmark {
  partId: string
  model: string
  category: string
  officialPriceCny: number
  sampleCount: number
  medianPaidCny: number
  minPaidCny: number
  maxPaidCny: number
  paidToListRatio: number
}

export interface PaidReferenceSummary {
  bySource: Array<{ sourceType: string; count: number }>
  unitPaidCount: number
  totalRecords: number
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const raw = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
  return Math.round(raw * 100) / 100
}

/**
 * 仅把明确的“单件实付单价”用于折扣学习参考：
 * - 淘宝成交记录的实付单价（排除红包/整批价歧义）；
 * - 付款表里明确写在“单价”列且通过小计校验的单价。
 * 发票单笔总额、金额÷数量均摊价绝不混入折扣率。
 */
export function isUnitPaidRecord(q: PaidQuoteLike): boolean {
  if (!(q.priceCny > 0)) return false
  if (q.sourceType === 'taobao_order') return q.priceKind === '淘宝实付单价' && q.reliableForBudget
  if (q.sourceType === 'payment_record') return q.priceKind === '单价' && q.reliableForBudget
  return false
}

export function comparePaidVsCatalog(
  parts: CatalogPart[],
  quotes: PaidQuoteLike[],
  minSamples = 1,
): PaidPriceBenchmark[] {
  const byPart = new Map<string, number[]>()
  for (const q of quotes) {
    if (!q.partId || !isUnitPaidRecord(q)) continue
    const list = byPart.get(q.partId) ?? []
    list.push(q.priceCny)
    byPart.set(q.partId, list)
  }

  const out: PaidPriceBenchmark[] = []
  for (const part of parts) {
    const official = typeof part.price_cny === 'number' && Number.isFinite(part.price_cny) && part.price_cny > 0
      ? part.price_cny
      : null
    if (official === null) continue
    const samples = byPart.get(part.id) ?? []
    if (samples.length < minSamples) continue
    const med = median(samples)!
    out.push({
      partId: part.id,
      model: String(part.model || part.title || part.id),
      category: part.category,
      officialPriceCny: official,
      sampleCount: samples.length,
      medianPaidCny: med,
      minPaidCny: Math.min(...samples),
      maxPaidCny: Math.max(...samples),
      paidToListRatio: Math.round((med / official) * 1000) / 1000,
    })
  }
  out.sort((a, b) => b.sampleCount - a.sampleCount || a.paidToListRatio - b.paidToListRatio || a.partId.localeCompare(b.partId))
  return out
}

export function summarizePaidReferences(quotes: PaidQuoteLike[]): PaidReferenceSummary {
  const counts = new Map<string, number>()
  for (const q of quotes) {
    counts.set(q.sourceType, (counts.get(q.sourceType) ?? 0) + 1)
  }
  return {
    bySource: [...counts.entries()]
      .map(([sourceType, count]) => ({ sourceType, count }))
      .sort((a, b) => b.count - a.count),
    unitPaidCount: quotes.filter(isUnitPaidRecord).length,
    totalRecords: quotes.length,
  }
}
