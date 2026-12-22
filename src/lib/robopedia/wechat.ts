import type { CatalogPart } from './types'

export interface WechatLinkedBomItem {
  name: string
  amountCny: number
}

export interface WechatLinkedBom {
  title: string
  totalCny: number | null
  items: WechatLinkedBomItem[]
  matchNote: string
}

export interface WechatPaymentItem {
  key: string
  tradeTime: string
  day: string
  month: string
  tradeType: string
  counterparty: string
  title: string
  detailText: string
  amountCny: number
  netCny: number
  refundLabel: string
  payMethod: string
  status: string
  group: string | null
  groupLabel: string | null
  reason: string
  tradeNoTail: string | null
  sources: string[]
  linkedBom?: WechatLinkedBom
  unitEstimateNote?: string
}

export interface WechatMerchantSummaryItem {
  counterparty: string
  paymentCount: number
  activeDays: number
  totalNetCny: number
  avgPaymentCny: number
  groups: string[]
  sampleTitles: string[]
  lastDay: string
}

export interface WechatPaymentAnalysisData {
  summary: {
    generatedAt: string
    sourceFiles: Array<{ label: string; rawRows: number }>
    mergedUniqueTransactions: number
    confirmedCount: number
    confirmedNetCny: number
    pendingCount: number
    pendingTotalCny: number
    refundedExcludedCount: number
    refundedOriginalCny: number
    excludedNonRobotCount: number
    excludedByReason: Array<{ reason: string; count: number }>
    groupStats: Array<{ label: string; count: number; netCny: number }>
    monthly: Array<{ month: string; confirmedNetCny: number; pendingCny: number; count: number }>
    merchantCount: number
    eduRuleCount: number
    eduComparisonCount: number
    eduEntryCount: number
    privacyNote: string
  }
  confirmedPayments: WechatPaymentItem[]
  pendingPayments: WechatPaymentItem[]
  refundedPayments: WechatPaymentItem[]
  merchantSummary: WechatMerchantSummaryItem[]
  education: {
    rules: Array<{ id: string; title: string; vendor: string; discountLabel: string; detail: string; expiresOn: string | null }>
    comparisons: WechatEduComparison[]
    entries: Array<Record<string, unknown>>
  }
  wechatQuoteGroups: Array<{ sourceFile: string; rowCount: number; priceKinds: string[]; sampleNames: string[]; eduRowCount: number }>
}

export interface WechatEduComparison {
  canonicalKey: string
  label: string
  categoryLabel: string
  partId: string | null
  necSheetEduPriceCny: number | null
  rwEduPriceCny: number | null
  rwEventPriceCny: number | null
  wechatBomEduPriceCny: number | null
  wechatBomListPriceCny?: number | null
  marketRefPriceCny: number | null
  bestEduPriceCny: number
  bestChannelLabel: string
  minExternalEduPriceCny: number
  minExternalLabel: string
  variantNote: string | null
  verdictCode: 'paid_at_or_below_official' | 'paid_above_official' | 'no_paid_ref'
  verdictText: string
  savingsTips: string[]
  actualPaidSources: Array<{ label: string; unitPriceCny: number; note: string }>
  matchedPart?: CatalogPart | null
  sources: Array<{
    sourceLabel: string
    eduPriceCny: number | null
    marketPriceCny: number | null
    quantityText: string | null
    discountOffPct: number | null
    note: string
  }>
}

export function filterWechatPayments(
  items: WechatPaymentItem[],
  opts: { keyword?: string; group?: string },
): WechatPaymentItem[] {
  const kw = (opts.keyword || '').trim().toLowerCase()
  return items.filter((p) => {
    if (opts.group && opts.group !== 'all' && p.group !== opts.group) return false
    if (kw) {
      const bomNames = p.linkedBom ? p.linkedBom.items.map((i) => i.name).join(' ') : ''
      const hay = `${p.title} ${p.detailText} ${p.counterparty} ${p.groupLabel || ''} ${bomNames}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
}

export function summarizeEduVerdicts(rows: WechatEduComparison[]): {
  atOrBelow: number
  above: number
  noRef: number
} {
  return {
    atOrBelow: rows.filter((r) => r.verdictCode === 'paid_at_or_below_official').length,
    above: rows.filter((r) => r.verdictCode === 'paid_above_official').length,
    noRef: rows.filter((r) => r.verdictCode === 'no_paid_ref').length,
  }
}
