import type {
  ActuatorBus,
  ActuatorSelectionCriteria,
  CandidateEvaluation,
  CandidateMetrics,
  CatalogPart,
  CheckStatus,
  SelectionCheck,
  SelectionResult,
  VoltageClass,
} from './types'

export const VOLTAGE_CLASSES: readonly VoltageClass[] = [12, 24, 48]

function numOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return null
}

export function parseNumericRange(value: unknown): [number, number] | null {
  if (typeof value === 'number' && Number.isFinite(value)) return [value, value]
  if (typeof value !== 'string') return null
  const nums = value.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? []
  if (nums.length === 0) return null
  if (nums.length === 1) return [nums[0], nums[0]]
  return [Math.min(nums[0], nums[1]), Math.max(nums[0], nums[1])]
}

export function voltageInfoOf(part: CatalogPart) {
  const specs = part.specs ?? {}
  const nominal = numOrNull(specs.voltage_V)
  const range = parseNumericRange(
    specs.voltage_range_V ?? specs.voltage_range ?? specs.voltage_in_V,
  )
  const basis = nominal ?? (range ? (range[0] + range[1]) / 2 : null)

  const inRangePool = range
    ? VOLTAGE_CLASSES.filter((c) => c >= range[0] - 0.5 && c <= range[1] + 0.5)
    : []
  const pool = inRangePool.length > 0 ? inRangePool : VOLTAGE_CLASSES
  let voltageClass: VoltageClass = pool[0]
  if (basis !== null) {
    for (const c of pool) {
      const bestDist = Math.abs(voltageClass - basis)
      const dist = Math.abs(c - basis)
      if (dist < bestDist || (dist === bestDist && c > voltageClass)) voltageClass = c
    }
  }

  return { voltageClass, nominal, range }
}

export function actuatorBus(part: CatalogPart): ActuatorBus {
  const specs = part.specs ?? {}
  const text = [specs.comm, specs.protocol, specs.iface]
    .filter((v): v is string => typeof v === 'string')
    .join(' ')
  if (specs.canfd === true || /CAN\s*FD|CANFD|FD\s*CAN/i.test(text)) return 'canfd'
  if (/CAN/i.test(text)) return 'can'
  if (/485/.test(text)) return 'rs485'
  if (/UART|串口|TTL/i.test(text)) return 'uart'
  return 'other'
}

function check(code: string, label: string, status: CheckStatus, detail: string, expected?: string | number, actual?: string | number | null): SelectionCheck {
  return { code, label, status, detail, expected, actual }
}

export const ACTUATOR_PRICE_REFERENCE_CNY = 2000

function computeScore(criteria: ActuatorSelectionCriteria, metrics: CandidateMetrics, sourceTier: string | null, ratedBasisOk: boolean): number {
  const weighted: Array<[number, number]> = []
  if (criteria.minRatedTorqueNm && metrics.ratedTorqueNm !== null) {
    weighted.push([2, Math.min(metrics.ratedTorqueNm / (criteria.minRatedTorqueNm * 2), 1)])
  }
  if (criteria.minPeakTorqueNm && metrics.peakTorqueNm !== null && ratedBasisOk) {
    weighted.push([1.5, Math.min(metrics.peakTorqueNm / (criteria.minPeakTorqueNm * 2), 1)])
  }
  if (metrics.ratedTorqueDensityNmPerKg !== null) {
    weighted.push([1, Math.min(metrics.ratedTorqueDensityNmPerKg / 30, 1)])
  }
  const priceRef = criteria.maxUnitPriceCny
    ?? (criteria.budgetCny ? criteria.budgetCny / Math.max(criteria.qty ?? 1, 1) : ACTUATOR_PRICE_REFERENCE_CNY)
  const priceForScore = metrics.effectiveUnitPriceCny !== undefined ? metrics.effectiveUnitPriceCny : metrics.unitPriceCny
  const costValue = priceForScore !== null
    ? Math.max(0, Math.min(1 - priceForScore / priceRef, 1))
    : 0.15
  weighted.push([1.5, costValue])
  weighted.push([1, sourceTier === 'A' ? 1 : sourceTier === 'B' ? 0.6 : 0])

  const totalWeight = weighted.reduce((s, [w]) => s + w, 0)
  const score = weighted.reduce((s, [w, v]) => s + w * v, 0) / totalWeight
  return Math.round(score * 10000) / 10000
}

export function evaluateActuator(
  part: CatalogPart,
  criteria: ActuatorSelectionCriteria,
): CandidateEvaluation {
  const specs = part.specs ?? {}
  const checks: SelectionCheck[] = []

  const tier = typeof part.source_tier === 'string' ? part.source_tier : null
  if (tier === 'C' || tier === null || (tier !== 'A' && tier !== 'B')) {
    checks.push(check('source_tier', '来源等级', 'fail', 'C 级或来源不明的数据只作线索，禁止进入 NEC 正式选型与对比', criteria.minSourceTier ?? 'B', tier))
  } else if (criteria.minSourceTier === 'A' && tier !== 'A') {
    checks.push(check('source_tier', '来源等级', 'fail', '要求 A 级逐项核对数据，当前为 B 级', 'A', tier))
  } else {
    checks.push(check('source_tier', '来源等级', tier === 'A' ? 'pass' : 'pass', `来源等级 ${tier}，符合要求`, criteria.minSourceTier ?? 'B', tier))
  }

  const { voltageClass, nominal, range } = voltageInfoOf(part)
  const targetClass = criteria.voltageClass
  if (range && (targetClass < range[0] - 0.5 || targetClass > range[1] + 0.5)) {
    checks.push(check('voltage', '母线电压', 'fail', `目标 ${targetClass}V 不在输入范围 ${range[0]}–${range[1]}V 内`, targetClass, `${range[0]}–${range[1]}V`))
  } else if (nominal !== null && voltageClass !== targetClass) {
    checks.push(check('voltage', '母线电压', 'fail', `额定电压 ${nominal}V 归入 ${voltageClass}V 档，与目标 ${targetClass}V 档不符`, targetClass, nominal))
  } else if (nominal === null && range === null) {
    checks.push(check('voltage', '母线电压', 'unknown', '额定电压与输入范围均未公布，需向厂商确认', targetClass, null))
  } else {
    checks.push(check('voltage', '母线电压', 'pass', `满足 ${targetClass}V 母线档位要求（额定按 voltage_V 定档，范围只作排除）`, targetClass, nominal ?? voltageClass))
  }

  const bus = actuatorBus(part)
  if (criteria.requiredBus) {
    if (bus === criteria.requiredBus || (criteria.requiredBus === 'can' && bus === 'canfd')) {
      checks.push(check('bus', '通信总线', 'pass', `总线 ${bus.toUpperCase()} 满足 ${criteria.requiredBus.toUpperCase()} 要求`, criteria.requiredBus, bus))
    } else if (bus === 'other') {
      checks.push(check('bus', '通信总线', 'unknown', '未公布通信协议，无法确认总线匹配', criteria.requiredBus, null))
    } else {
      checks.push(check('bus', '通信总线', 'fail', `总线 ${bus.toUpperCase()} 与要求 ${criteria.requiredBus.toUpperCase()} 不匹配`, criteria.requiredBus, bus))
    }
  }

  const ratedTorqueNm = numOrNull(specs.tau_rated_Nm)
  if (criteria.minRatedTorqueNm !== undefined) {
    if (ratedTorqueNm === null) {
      checks.push(check('tau_rated', '额定扭矩', 'unknown', '未公布额定扭矩；按口径禁止用峰值扭矩替代', `>= ${criteria.minRatedTorqueNm} N·m`, null))
    } else if (ratedTorqueNm < criteria.minRatedTorqueNm) {
      checks.push(check('tau_rated', '额定扭矩', 'fail', `额定扭矩 ${ratedTorqueNm} N·m 低于连续需求`, `>= ${criteria.minRatedTorqueNm}`, ratedTorqueNm))
    } else {
      checks.push(check('tau_rated', '额定扭矩', 'pass', `额定扭矩满足连续需求（裕度 ${(ratedTorqueNm / criteria.minRatedTorqueNm).toFixed(2)}x）`, `>= ${criteria.minRatedTorqueNm}`, ratedTorqueNm))
    }
  }

  const rawPeak = numOrNull(specs.tau_peak_Nm)
  const tauBasis = specs.tau_basis === 'peak' || specs.tau_basis === 'rated' ? specs.tau_basis : null
  if (criteria.minPeakTorqueNm !== undefined) {
    if (rawPeak === null || tauBasis !== 'peak') {
      checks.push(check('tau_peak', '峰值扭矩', 'unknown', `峰值扭矩口径不明或缺失（tau_basis=${tauBasis ?? 'null'}），不做跨厂商峰值合格判定`, `>= ${criteria.minPeakTorqueNm} N·m 且 tau_basis=peak`, rawPeak))
    } else if (rawPeak < criteria.minPeakTorqueNm) {
      checks.push(check('tau_peak', '峰值扭矩', 'fail', `峰值扭矩 ${rawPeak} N·m 低于瞬态需求`, `>= ${criteria.minPeakTorqueNm}`, rawPeak))
    } else {
      checks.push(check('tau_peak', '峰值扭矩', 'pass', '峰值扭矩与 tau_basis=peak 口径均满足', `>= ${criteria.minPeakTorqueNm}`, rawPeak))
    }
  }

  const ratedSpeedRpm = numOrNull(specs.speed_rated_rpm)
  if (criteria.minRatedSpeedRpm !== undefined) {
    if (ratedSpeedRpm === null) {
      checks.push(check('speed_rated', '额定转速', 'unknown', '未公布额定转速；不以空载转速替代额定工况点', `>= ${criteria.minRatedSpeedRpm} rpm`, null))
    } else if (ratedSpeedRpm < criteria.minRatedSpeedRpm) {
      checks.push(check('speed_rated', '额定转速', 'fail', `额定转速低于需求`, `>= ${criteria.minRatedSpeedRpm}`, ratedSpeedRpm))
    } else {
      checks.push(check('speed_rated', '额定转速', 'pass', '额定转速满足需求', `>= ${criteria.minRatedSpeedRpm}`, ratedSpeedRpm))
    }
  }

  const massKg = numOrNull(specs.mass_kg)
  if (criteria.maxMassKg !== undefined) {
    if (massKg === null) {
      checks.push(check('mass', '质量上限', 'unknown', '未公布质量（不用扭矩反推质量）', `<= ${criteria.maxMassKg} kg`, null))
    } else if (massKg > criteria.maxMassKg) {
      checks.push(check('mass', '质量上限', 'fail', '质量超出上限', `<= ${criteria.maxMassKg} kg`, massKg))
    } else {
      checks.push(check('mass', '质量上限', 'pass', '质量满足约束', `<= ${criteria.maxMassKg} kg`, massKg))
    }
  }

  const unitPriceCny = numOrNull(part.price_cny) ?? numOrNull(specs.price_cny)
  const localRef = criteria.localPrices?.[part.id]
  const localPriceCny = localRef && Number.isFinite(localRef.priceCny) && localRef.priceCny > 0 ? localRef.priceCny : null
  const effectiveUnitPriceCny = unitPriceCny ?? localPriceCny
  const priceSource: 'catalog' | 'local_quote' | null = unitPriceCny !== null ? 'catalog' : localPriceCny !== null ? 'local_quote' : null
  const priceSourceLabel = unitPriceCny !== null ? '目录参考价' : localRef ? `本地报价（${localRef.label}）` : null
  const qty = criteria.qty ?? 1
  const totalPriceCny = effectiveUnitPriceCny !== null ? effectiveUnitPriceCny * qty : null
  if (criteria.maxUnitPriceCny !== undefined || criteria.budgetCny !== undefined) {
    if (effectiveUnitPriceCny === null) {
      checks.push(check('price', '价格与预算', 'unknown', '无公开报价且未启用本地报价补位（null 不等于 0），需询价后复核预算', criteria.maxUnitPriceCny ?? criteria.budgetCny, null))
    } else {
      const basisNote = priceSource === 'local_quote' && priceSourceLabel ? `，${priceSourceLabel}` : ''
      if (criteria.maxUnitPriceCny !== undefined) {
        checks.push(effectiveUnitPriceCny <= criteria.maxUnitPriceCny
          ? check('price_unit', '单价上限', 'pass', `单价 ¥${effectiveUnitPriceCny} 在预算内${basisNote}`, `<= ${criteria.maxUnitPriceCny}`, effectiveUnitPriceCny)
          : check('price_unit', '单价上限', 'fail', `单价 ¥${effectiveUnitPriceCny} 超上限${basisNote}`, `<= ${criteria.maxUnitPriceCny}`, effectiveUnitPriceCny))
      }
      if (criteria.budgetCny !== undefined && totalPriceCny !== null) {
        checks.push(totalPriceCny <= criteria.budgetCny
          ? check('budget', '总价预算', 'pass', `总价 ¥${totalPriceCny}（${qty} 件）在预算内${basisNote}`, `<= ${criteria.budgetCny}`, totalPriceCny)
          : check('budget', '总价预算', 'fail', `总价 ¥${totalPriceCny} 超出预算 ¥${criteria.budgetCny}${basisNote}`, `<= ${criteria.budgetCny}`, totalPriceCny))
      }
    }
  }

  const density = ratedTorqueNm !== null && massKg !== null && massKg > 0
    ? ratedTorqueNm / massKg
    : null
  const metrics: CandidateMetrics = {
    voltageClass,
    bus,
    ratedTorqueNm,
    peakTorqueNm: rawPeak,
    ratedSpeedRpm,
    massKg,
    unitPriceCny,
    totalPriceCny,
    effectiveUnitPriceCny,
    priceSource,
    priceSourceLabel,
    ratedTorqueDensityNmPerKg: density,
  }

  const statuses = checks.map((c) => c.status)
  const verdict = statuses.includes('fail')
    ? 'reject'
    : statuses.some((s) => s === 'unknown' || s === 'warn')
      ? 'conditional'
      : 'pass'

  return {
    part,
    verdict,
    score: computeScore(criteria, metrics, tier, tauBasis === 'peak'),
    checks,
    metrics,
    trace: {
      sourceTier: tier,
      url: part.url ?? null,
      lastChecked: part.last_checked ?? null,
    },
  }
}

export function selectActuators(
  parts: CatalogPart[],
  criteria: ActuatorSelectionCriteria,
): SelectionResult {
  const categories = criteria.categories ?? ['actuator']
  const pool = parts.filter((p) => {
    if (!categories.includes(p.category)) return false
    if (criteria.subtypes && !criteria.subtypes.includes(String(p.subtype ?? ''))) return false
    return true
  })

  const all = pool.map((part) => evaluateActuator(part, criteria))
  const verdictOrder: Record<CandidateEvaluation['verdict'], number> = { pass: 0, conditional: 1, reject: 2 }
  all.sort((a, b) =>
    verdictOrder[a.verdict] - verdictOrder[b.verdict]
    || b.score - a.score
    || (a.metrics.unitPriceCny ?? Number.POSITIVE_INFINITY) - (b.metrics.unitPriceCny ?? Number.POSITIVE_INFINITY)
    || a.part.id.localeCompare(b.part.id),
  )

  const recommended = all.filter((e) => e.verdict === 'pass')
  const conditional = all.filter((e) => e.verdict === 'conditional')
  const rejected = all.filter((e) => e.verdict === 'reject')
  return {
    criteria,
    recommended,
    conditional,
    rejected,
    stats: {
      poolSize: pool.length,
      pass: recommended.length,
      conditional: conditional.length,
      reject: rejected.length,
      rejectedBySourceTier: rejected.filter((e) => e.checks.some((c) => c.code === 'source_tier' && c.status === 'fail')).length,
    },
  }
}

export function buildBomCsv(bom: { currency: 'CNY'; lines: Array<{ partId: string | null; name: string; qty: number; unitPriceCny: number | null; subtotalCny: number | null }>; knownCny: number; unpricedLineCount: number }): string {
  const esc = (v: string | number | null) => {
    if (v === null) return ''
    const s = String(v)
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const rows = [
    ['part_id', 'name', 'qty', 'unit_price_cny', 'subtotal_cny', 'currency'].join(','),
    ...bom.lines.map((l) => [l.partId, l.name, l.qty, l.unitPriceCny, l.subtotalCny, bom.currency].map(esc).join(',')),
    ['', '合计（不含未报价项）', '', '', bom.knownCny, bom.currency].map(esc).join(','),
    ['', `未报价行数: ${bom.unpricedLineCount}`, '', '', '', ''].map(esc).join(','),
  ]
  return rows.join('\n')
}
