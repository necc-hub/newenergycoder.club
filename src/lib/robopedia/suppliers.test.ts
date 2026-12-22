import { describe, expect, it } from 'vitest'
import {
  aggregateSuppliers,
  buildSupplierDashboard,
  buildSupplierListCsv,
  defaultSupplierStage,
  filterAndSortSuppliers,
  resolveRedBlack,
  type ProcurementLine,
  type RedBlackEntry,
} from './suppliers'

function makeLine(overrides: Partial<ProcurementLine> = {}): ProcurementLine {
  return {
    key: 'k1',
    orderId: 'o1',
    orderDay: '2026-01-10',
    orderTime: '2026-01-10 10:00:00',
    status: '交易成功',
    refundStatus: null,
    shopName: '甲电机店',
    shopUrl: 'https://shop1.taobao.com',
    itemId: 'i100',
    title: '达妙关节电机',
    skuText: 'DM4310',
    quantity: 2,
    unitPriceCny: 100,
    listPriceCny: 120,
    lineGoodsCny: 200,
    itemUrl: 'https://item.taobao.com/item.htm?id=i100',
    imageRemote: 'https://img.alicdn.com/a.jpg',
    imageLocal: null,
    group: 'mechanical',
    subcategory: 'actuator',
    brand: '达妙',
    specChips: ['24V'],
    description: 'desc',
    orderActualFeeCny: 210,
    orderPostFeeCny: 10,
    matchedPart: null,
    matchToken: null,
    ...overrides,
  }
}

describe('supplier aggregation & repurchase', () => {
  it('counts distinct shop orders for purchaseCount and repurchaseCount, without double counting multi-line orders', () => {
    const lines = [
      makeLine({ key: 'a', orderId: 'o1', orderActualFeeCny: 500, lineGoodsCny: 200 }),
      makeLine({ key: 'b', orderId: 'o1', itemId: 'i200', title: '铝型材', lineGoodsCny: 300, orderActualFeeCny: 500 }),
      makeLine({ key: 'c', orderId: 'o2', orderDay: '2026-02-10', orderTime: '2026-02-10 09:00:00', lineGoodsCny: 200 }),
      makeLine({ key: 'd', orderId: 'o3', orderDay: '2026-03-10', orderTime: '2026-03-10 09:00:00', lineGoodsCny: 200 }),
    ]
    const res = aggregateSuppliers(lines)
    expect(res).toHaveLength(1)
    const s = res[0]
    expect(s.purchaseCount).toBe(3)
    expect(s.repurchaseCount).toBe(2)
    expect(s.totalGoodsCny).toBe(900)
    expect(s.totalOrderPaidCny).toBe(920)
    // i100 bought in 3 orders -> repeat item, 2 extra repurchase events; i200 once -> not repeat item
    expect(s.repeatItemKindCount).toBe(1)
    expect(s.itemRepurchaseEvents).toBe(2)
    expect(s.maxItemOrderCount).toBe(3)
    expect(s.firstOrderDay).toBe('2026-01-10')
    expect(s.lastOrderDay).toBe('2026-03-10')
  })

  it('counts same item ordered twice on different dates in same or different orders', () => {
    const lines = [
      makeLine({ key: 'a', orderId: 'o1' }),
      makeLine({ key: 'b', orderId: 'o2', orderDay: '2026-02-11', orderTime: '2026-02-11 12:00:00' }),
    ]
    const s = aggregateSuppliers(lines)[0]
    expect(s.repeatItemKindCount).toBe(1)
    expect(s.itemRepurchaseEvents).toBe(1)
    expect(s.defaultStage).toBe('repeat')
  })

  it('keeps single-purchase supplier at 0 repurchase', () => {
    const s = aggregateSuppliers([makeLine()])[0]
    expect(s.purchaseCount).toBe(1)
    expect(s.repurchaseCount).toBe(0)
    expect(s.repeatItemKindCount).toBe(0)
    expect(s.defaultStage).toBe('backup')
  })

  it('handles null price without treating as zero', () => {
    const s = aggregateSuppliers([
      makeLine({ unitPriceCny: null, lineGoodsCny: null, listPriceCny: null }),
    ])[0]
    expect(s.items[0].avgUnitPriceCny).toBeNull()
    expect(s.avgDiscountPct).toBeNull()
  })
})

describe('red/black list matching and stage rules', () => {
  const rb: RedBlackEntry[] = [
    { name: '优信电子', listing: '红榜', reason: '便宜好用', shopType: '电子元件' },
    { name: '黑店数码配件', listing: '黑榜', reason: '虚标参数' },
  ]

  it('matches exact and substring shop names with minimum length guard', () => {
    expect(resolveRedBlack('优信电子', rb)?.listing).toBe('红榜')
    expect(resolveRedBlack('黑店数码配件旗舰店', rb)?.listing).toBe('黑榜')
    expect(resolveRedBlack('一家普通店', rb)).toBeNull()
  })

  it('black-list supplier defaults to risk stage and manual override wins', () => {
    expect(defaultSupplierStage(5, 9999, '黑榜')).toBe('risk')
    expect(defaultSupplierStage(4, 100, null)).toBe('core')
    expect(defaultSupplierStage(2, 2500, null)).toBe('core')
    expect(defaultSupplierStage(2, 100, null)).toBe('repeat')
    expect(defaultSupplierStage(1, 99999, null)).toBe('backup')

    const lines = [makeLine({ shopName: '黑店数码配件' })]
    const s = aggregateSuppliers(lines, rb, { '黑店数码配件': { stageOverride: 'core', rating: 5 } })[0]
    expect(s.defaultStage).toBe('risk')
    expect(s.stage).toBe('core')
    expect(s.meta.rating).toBe(5)
  })
})

describe('filter, sort, dashboard and csv', () => {
  const rb: RedBlackEntry[] = [{ name: '红榜元件', listing: '红榜', reason: '好' }]
  const lines = [
    makeLine({ shopName: '红榜元件', orderId: 'a1', group: 'hardware', subcategory: 'sensor', lineGoodsCny: 100, unitPriceCny: 50 }),
    makeLine({ shopName: '红榜元件', orderId: 'a2', orderDay: '2026-05-01', lineGoodsCny: 100, unitPriceCny: 50 }),
    makeLine({ shopName: '机械大厂', orderId: 'b1', group: 'mechanical', lineGoodsCny: 5000, unitPriceCny: 2500, title: '谐波减速电机' }),
  ]
  const sups = aggregateSuppliers(lines, rb, { 机械大厂: { tags: ['铝材'], note: '交期快' } })

  it('filters by group, repeat-only, redBlack and keyword', () => {
    expect(filterAndSortSuppliers(sups, { group: 'hardware' })).toHaveLength(1)
    expect(filterAndSortSuppliers(sups, { onlyRepeat: true })).toHaveLength(1)
    expect(filterAndSortSuppliers(sups, { redBlack: '红榜' })).toHaveLength(1)
    expect(filterAndSortSuppliers(sups, { keyword: '谐波' })).toHaveLength(1)
    expect(filterAndSortSuppliers(sups, { tag: '铝材' })).toHaveLength(1)
    expect(filterAndSortSuppliers(sups, { keyword: '交期快' })).toHaveLength(1)
  })

  it('sorts by repurchaseCount desc and builds dashboard + escaped csv', () => {
    const sorted = filterAndSortSuppliers(sups, {}, 'repurchaseCount', 'desc')
    expect(sorted[0].shopName).toBe('红榜元件')
    const dash = buildSupplierDashboard(sups)
    expect(dash.supplierCount).toBe(2)
    expect(dash.repeatSupplierCount).toBe(1)
    expect(dash.repeatSupplierRatioPct).toBe(50)
    const csv = buildSupplierListCsv(sups)
    expect(csv.split('\n')[0]).toContain('复购下单次数')
    expect(csv).toContain('机械大厂')
  })
})
