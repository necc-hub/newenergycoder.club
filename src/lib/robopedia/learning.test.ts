import { describe, expect, it } from 'vitest'
import { comparePaidVsCatalog, median, summarizePaidReferences } from './learning'
import type { CatalogPart } from './types'

const parts: CatalogPart[] = [
  { id: 'm3508', category: 'actuator', model: 'M3508', price_cny: 499 },
  { id: 'c620', category: 'actuator', model: 'C620', price_cny: 399 },
  { id: 'unpriced', category: 'actuator', model: 'X1', price_cny: null },
]

describe('历史已付价格学习参考', () => {
  it('中位数计算与抗异常值折扣比，发票总额和均摊价绝不混入', () => {
    expect(median([10, 20, 30])).toBe(20)
    expect(median([10, 20, 30, 100])).toBe(25)
    expect(median([])).toBeNull()

    const quotes = [
      { partId: 'm3508', priceCny: 299, priceKind: '淘宝实付单价', sourceType: 'taobao_order', reliableForBudget: true },
      { partId: 'm3508', priceCny: 299, priceKind: '淘宝实付单价', sourceType: 'taobao_order', reliableForBudget: true },
      { partId: 'm3508', priceCny: 3000, priceKind: '淘宝实付单价', sourceType: 'taobao_order', reliableForBudget: true },
      { partId: 'c620', priceCny: 999, priceKind: '报销发票金额(数量未核)', sourceType: 'payment_record', reliableForBudget: false },
      { partId: 'c620', priceCny: 60, priceKind: '实付均摊单价', sourceType: 'payment_record', reliableForBudget: false },
      { partId: 'unpriced', priceCny: 299, priceKind: '淘宝实付单价', sourceType: 'taobao_order', reliableForBudget: true },
    ]
    const res = comparePaidVsCatalog(parts, quotes)
    expect(res).toHaveLength(1)
    expect(res[0].partId).toBe('m3508')
    expect(res[0].medianPaidCny).toBe(299)
    expect(res[0].paidToListRatio).toBeCloseTo(299 / 499, 2)
    expect(res[0].maxPaidCny).toBe(3000)

    const summary = summarizePaidReferences(quotes)
    expect(summary.unitPaidCount).toBe(4)
    expect(summary.totalRecords).toBe(6)
  })
})
