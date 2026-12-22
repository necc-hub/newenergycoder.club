import { describe, expect, it } from 'vitest'
import { actuatorBus, evaluateActuator, selectActuators, voltageInfoOf, buildBomCsv } from './standards'
import type { ActuatorSelectionCriteria, CatalogPart } from './types'

function makePart(id: string, overrides: Partial<CatalogPart> = {}, specs: Record<string, unknown> = {}): CatalogPart {
  return {
    id,
    category: 'actuator',
    subtype: 'qdd',
    model: id.toUpperCase(),
    source_tier: 'A',
    price_cny: 800,
    url: `https://example.com/${id}`,
    last_checked: '2026-12-01',
    specs: {
      tau_peak_Nm: 30,
      tau_rated_Nm: 12,
      tau_basis: 'peak',
      speed_rated_rpm: 200,
      speed_noload_rpm: 320,
      mass_kg: 0.5,
      voltage_V: 24,
      voltage_range_V: '20~30',
      comm: 'CANFD',
      kt_Nm_per_A: 0.12,
      ...specs,
    },
    ...overrides,
  }
}

const baseCriteria: ActuatorSelectionCriteria = {
  voltageClass: 24,
  minRatedTorqueNm: 10,
  minPeakTorqueNm: 25,
}

describe('NEC 选型标准', () => {
  it('C 级来源与来源不明的部件一律不进入推荐', () => {
    const parts = [
      makePart('good'),
      makePart('tier-c', { source_tier: 'C' }),
      makePart('tier-null', { source_tier: null }),
    ]
    const result = selectActuators(parts, baseCriteria)
    expect(result.recommended.map((r) => r.part.id)).toEqual(['good'])
    expect(result.rejected).toHaveLength(2)
    expect(result.stats.rejectedBySourceTier).toBe(2)
  })

  it('额定扭矩缺失时返回 conditional，绝不拿峰值扭矩冒充额定值', () => {
    const p = makePart('no-rated', {}, { tau_rated_Nm: null, tau_peak_Nm: 100 })
    const ev = evaluateActuator(p, baseCriteria)
    expect(ev.verdict).toBe('conditional')
    expect(ev.checks.find((c) => c.code === 'tau_rated')?.status).toBe('unknown')
    expect(ev.metrics.ratedTorqueNm).toBeNull()
  })

  it('tau_basis 非 peak 时不把 tau_peak_Nm 用于峰值合格判定', () => {
    const wrongBasis = makePart('basis-rated', {}, { tau_basis: 'rated', tau_peak_Nm: 50 })
    const ev = evaluateActuator(wrongBasis, baseCriteria)
    expect(ev.verdict).toBe('conditional')
    expect(ev.checks.find((c) => c.code === 'tau_peak')?.status).toBe('unknown')
  })

  it('电压按额定值定档、范围只作排除，不用输入范围上限硬凑高档位', () => {
    const wide = makePart('wide-24v', {}, { voltage_V: 24, voltage_range_V: '12–50V' })
    expect(voltageInfoOf(wide).voltageClass).toBe(24)
    expect(evaluateActuator(wide, { voltageClass: 48 }).verdict).toBe('reject')
    expect(evaluateActuator(wide, { voltageClass: 24 }).verdict).toBe('pass')

    const outOfRange = makePart('12v', {}, { voltage_V: 12, voltage_range_V: '10~14' })
    expect(evaluateActuator(outOfRange, { voltageClass: 48 }).verdict).toBe('reject')
  })

  it('总线匹配：CANFD 兼容 CAN 需求，反向不成立', () => {
    const canfd = makePart('canfd')
    expect(actuatorBus(canfd)).toBe('canfd')
    expect(evaluateActuator(canfd, { ...baseCriteria, requiredBus: 'can' }).verdict).toBe('pass')

    const canOnly = makePart('can-only', {}, { comm: 'CAN 2.0B' })
    expect(evaluateActuator(canOnly, { ...baseCriteria, requiredBus: 'canfd' }).verdict).toBe('reject')
  })

  it('额定转速不用空载转速替代；价格 null 不按 0 计入预算', () => {
    const noRatedSpeed = makePart('no-speed', {}, { speed_rated_rpm: null, speed_noload_rpm: 999 })
    expect(evaluateActuator(noRatedSpeed, { ...baseCriteria, minRatedSpeedRpm: 100 }).verdict).toBe('conditional')

    const noPrice = makePart('no-price', { price_cny: null })
    const ev = evaluateActuator(noPrice, { ...baseCriteria, budgetCny: 2000, qty: 4 })
    expect(ev.verdict).toBe('conditional')
    expect(ev.metrics.totalPriceCny).toBeNull()

    const overBudget = evaluateActuator(makePart('expensive'), { ...baseCriteria, budgetCny: 2000, qty: 4 })
    expect(overBudget.verdict).toBe('reject')
    expect(overBudget.metrics.totalPriceCny).toBe(3200)
  })

  it('B 级可用但需显式开启时拦截；排序 pass 优先于 conditional 且确定性稳定', () => {
    const bTier = makePart('b-tier', { source_tier: 'B', price_cny: 500 })
    expect(evaluateActuator(bTier, { ...baseCriteria, minSourceTier: 'A' }).verdict).toBe('reject')

    const parts = [
      makePart('cond', { price_cny: 100 }, { tau_rated_Nm: null }),
      makePart('pass-expensive', { price_cny: 900 }),
      makePart('pass-cheap', { price_cny: 700 }),
    ]
    const a = selectActuators(parts, baseCriteria)
    const b = selectActuators([...parts].reverse(), baseCriteria)
    expect(a.recommended.map((x) => x.part.id)).toEqual(['pass-cheap', 'pass-expensive'])
    expect(b.recommended.map((x) => x.part.id)).toEqual(a.recommended.map((x) => x.part.id))
    expect(a.conditional.map((x) => x.part.id)).toEqual(['cond'])
  })

  it('未指定预算时已知报价候选的排序分高于同规格未报价候选，但二者仍都算严格推荐', () => {
    const priced = makePart('priced', { price_cny: 500 })
    const unpriced = makePart('unpriced', { price_cny: null })
    const result = selectActuators([unpriced, priced], baseCriteria)
    expect(result.recommended).toHaveLength(2)
    expect(result.recommended.map((r) => r.part.id)).toEqual(['priced', 'unpriced'])
  })

  it('本地报价只在官方价格缺失时补位，绝不覆盖官方价；预算结论与依据可追溯', () => {
    const noOfficial = makePart('no-official', { price_cny: null })
    const criteria = { ...baseCriteria, maxUnitPriceCny: 1000, localPrices: { 'no-official': { priceCny: 650, label: 'CURC BOM 表' } } }
    const withLocal = evaluateActuator(noOfficial, criteria)
    expect(withLocal.verdict).toBe('pass')
    expect(withLocal.metrics.priceSource).toBe('local_quote')
    expect(withLocal.metrics.effectiveUnitPriceCny).toBe(650)
    expect(withLocal.metrics.unitPriceCny).toBeNull()
    expect(withLocal.checks.find((c) => c.code === 'price_unit')?.detail).toContain('CURC BOM 表')

    const withoutLocal = evaluateActuator(noOfficial, { ...baseCriteria, maxUnitPriceCny: 1000 })
    expect(withoutLocal.verdict).toBe('conditional')

    const officialPriced = makePart('official', { price_cny: 900 })
    const keptOfficial = evaluateActuator(officialPriced, {
      ...baseCriteria,
      maxUnitPriceCny: 1000,
      localPrices: { official: { priceCny: 100, label: '旧促销价' } },
    })
    expect(keptOfficial.metrics.priceSource).toBe('catalog')
    expect(keptOfficial.metrics.effectiveUnitPriceCny).toBe(900)

    const overBudget = evaluateActuator(noOfficial, {
      ...baseCriteria,
      maxUnitPriceCny: 500,
      localPrices: { 'no-official': { priceCny: 650, label: 'CURC BOM 表' } },
    })
    expect(overBudget.verdict).toBe('reject')
  })

  it('BOM CSV 正确转义并保留未报价空值', () => {
    const csv = buildBomCsv({
      currency: 'CNY',
      lines: [{ partId: 'a,1', name: '电机"X"', qty: 2, unitPriceCny: null, subtotalCny: null }],
      knownCny: 0,
      unpricedLineCount: 1,
    })
    expect(csv).toContain('"a,1","电机""X""",2,,,CNY')
  })
})
