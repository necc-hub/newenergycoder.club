import { describe, expect, it } from 'vitest'
import {
  buildCatalogViewItems,
  buildPartLocalIndex,
  extractRangeAxes,
  filterAndSortCatalogItems,
  partFactItems,
} from './catalogExplorer'
import type { CatalogPart } from './types'
import type { ProcurementLine } from './suppliers'

function mkPart(id: string, price: number | null, specs: Record<string, unknown>, category = 'actuator'): CatalogPart {
  return { id, category, model: id, price_cny: price, vendor: '达妙', specs } as CatalogPart
}

describe('catalog explorer pure logic (reference to robowiki catalog view)', () => {
  it('builds local info map with step count, order count, education price and image', () => {
    const lines = [
      { orderId: 'o1', orderTime: '2026-01-01', quantity: 2, unitPriceCny: 100, imageLocal: '/img1.jpg', imageRemote: 'r1', shopName: '店A', matchedPart: { id: 'p1', category: 'actuator' } },
      { orderId: 'o2', orderTime: '2026-02-01', quantity: 1, unitPriceCny: 120, imageLocal: '/img2.jpg', imageRemote: 'r2', shopName: '店A', matchedPart: { id: 'p1', category: 'actuator' } },
    ] as unknown as ProcurementLine[]
    const map = buildPartLocalIndex(
      lines,
      [{ fileName: 'a.stp', sizeBytes: 1000, downloadUrl: '/dl/1', relatedPartIds: ['p1'] }],
      [{ name: 'M1', category: '', marketPriceCny: 500, eduPriceCny: 299, discountOffPct: 40, quotaText: '', plannedQty: null, note: '', sourceLabel: '', matchedPart: { id: 'p1', category: 'actuator' } }],
    )
    const rec = map.get('p1')!
    expect(rec.stepCount).toBe(1)
    expect(rec.orderCount).toBe(2)
    expect(rec.totalQuantity).toBe(3)
    expect(rec.avgUnitPriceCny).toBe(110)
    expect(rec.educationPriceCny).toBe(299)
    expect(rec.primaryImage).toBe('/img2.jpg')
  })

  it('range filter excludes missing numeric specs instead of treating null as 0 and sorts null last', () => {
    const parts = [
      mkPart('p-low', 300, { tau_peak_Nm: 10 }),
      mkPart('p-high', 500, { tau_peak_Nm: 50 }),
      mkPart('p-null', 100, {}),
    ]
    const items = buildCatalogViewItems(parts, new Map())
    const filtered = filterAndSortCatalogItems(items, {
      ranges: { tau_peak_Nm: [0, 100] },
      sortKey: 'tau_peak_Nm',
      sortDir: 'desc',
    })
    // null excluded -> only p-low and p-high
    expect(filtered.map((x) => x.part.id)).toEqual(['p-high', 'p-low'])

    const noRangeSorted = filterAndSortCatalogItems(items, { sortKey: 'tau_peak_Nm', sortDir: 'asc' })
    expect(noRangeSorted[noRangeSorted.length - 1].part.id).toBe('p-null')
  })

  it('extracts range axes only for fields with sufficient coverage and non-constant values', () => {
    const pool = [
      mkPart('a', 1, { tau_peak_Nm: 10, gear: 10 }),
      mkPart('b', 2, { tau_peak_Nm: 20, gear: 10 }),
      mkPart('c', 3, { tau_peak_Nm: 30 }),
      mkPart('d', 4, { rare: 5 }),
    ]
    const axes = extractRangeAxes(pool, 0.5)
    const keys = axes.map((a) => a.key)
    expect(keys).toContain('tau_peak_Nm')
    expect(keys).not.toContain('gear') // constant value
    expect(keys).not.toContain('rare') // low coverage
  })

  it('computes best price with education discount and produces 4 key facts', () => {
    const items = buildCatalogViewItems(
      [mkPart('m', 499, { tau_peak_Nm: 10, tau_rated_Nm: 5, gear: 19, mass_kg: 0.4 })],
      new Map([['m', { stepCount: 0, steps: [], orderCount: 0, totalQuantity: 0, avgUnitPriceCny: null, educationPriceCny: 299, marketPriceCny: 499, primaryImage: null, primaryImageRemote: null, shopName: null }]]),
    )
    expect(items[0].bestPriceCny).toBe(299)
    expect(items[0].hasOffer).toBe(true)
    const facts = partFactItems(mkPart('m', 499, { tau_peak_Nm: 10, tau_rated_Nm: 5, gear: 19, mass_kg: 0.4 }), 4)
    expect(facts.map((f) => f.label)).toEqual(['峰值扭矩', '额定扭矩', '减速比', '质量'])
  })
})
