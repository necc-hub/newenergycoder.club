import type {
  ActuatorModelInfo,
  BomLine,
  CatalogPart,
  JointModuleInput,
  ModelledBody,
  ParametricModel,
  RobotModelParams,
} from './types'

const AXIS_MAP: Record<JointModuleInput['axis'], [number, number, number]> = {
  x: [1, 0, 0],
  y: [0, 1, 0],
  z: [0, 0, 1],
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function fmt(value: number): string {
  return String(Number(value.toPrecision(8)))
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function validateParams(params: RobotModelParams): void {
  if (!params.modelName.trim()) throw new Error('modelName 不能为空')
  if (!Number.isFinite(params.baseMassKg) || params.baseMassKg <= 0) {
    throw new Error('baseMassKg 必须为有限正数')
  }
  const names = new Set<string>()
  for (const m of params.modules) {
    if (!m.name.trim()) throw new Error('模块 name 不能为空')
    if (names.has(m.name)) throw new Error(`模块名重复: ${m.name}`)
    names.add(m.name)
    if (m.name === 'base') throw new Error('模块名 base 为系统保留根节点')
    if (!(m.linkLengthM > 0 && Number.isFinite(m.linkLengthM))) throw new Error(`${m.name} linkLengthM 必须为正数`)
    if (!(m.linkRadiusM > 0 && Number.isFinite(m.linkRadiusM))) throw new Error(`${m.name} linkRadiusM 必须为正数`)
    if (!(m.linkMassKg > 0 && Number.isFinite(m.linkMassKg))) throw new Error(`${m.name} linkMassKg 必须为正数`)
    if (m.kp !== undefined && (!(m.kp > 0) || !Number.isFinite(m.kp))) throw new Error(`${m.name} kp 必须为正数`)
    if (m.rangeRad && (!(m.rangeRad[0] < m.rangeRad[1]) || !m.rangeRad.every(Number.isFinite))) {
      throw new Error(`${m.name} rangeRad 必须满足 min < max`)
    }
  }
  for (let i = 0; i < params.modules.length; i++) {
    const m = params.modules[i]
    const parent = m.parent ?? (i === 0 ? 'base' : params.modules[i - 1].name)
    if (parent !== 'base' && !names.has(parent)) {
      throw new Error(`${m.name} 的父节点 ${parent} 不存在`)
    }
    const visited = new Set<string>([m.name])
    let cursor: string | undefined = parent
    while (cursor && cursor !== 'base') {
      if (visited.has(cursor)) throw new Error(`模块树存在循环引用（涉及 ${m.name} -> ${cursor}）`)
      visited.add(cursor)
      const idx = params.modules.findIndex((x) => x.name === cursor)
      const node = params.modules[idx]
      cursor = node.parent ?? (idx === 0 ? 'base' : params.modules[idx - 1].name)
    }
  }
}

function resolveParentName(m: JointModuleInput, index: number, modules: JointModuleInput[]): string {
  return m.parent ?? (index === 0 ? 'base' : modules[index - 1].name)
}

function buildActuatorInfo(module: JointModuleInput): { info: ActuatorModelInfo | null; issues: string[]; assumptions: string[]; mass: number | null } {
  const issues: string[] = []
  const assumptions: string[] = []
  const p = module.actuator
  if (!p) {
    if (module.requiredPeakTorqueNm !== undefined || module.requiredRatedTorqueNm !== undefined) {
      issues.push(`${module.name}: 已给出力矩需求但未绑定执行器`)
    }
    return { info: null, issues, assumptions, mass: null }
  }

  const specs = p.specs ?? {}
  const rawPeak = numOrNull(specs.tau_peak_Nm)
  const peak = specs.tau_basis === 'peak' ? rawPeak : null
  if (rawPeak !== null && peak === null) {
    assumptions.push(`${module.name}: ${p.id} 的 tau_basis=${String(specs.tau_basis ?? 'null')}，不把 tau_peak_Nm 当作峰值写入 forcerange`)
  }
  const rated = numOrNull(specs.tau_rated_Nm)
  const kt = numOrNull(specs.kt_Nm_per_A)
  const gear = numOrNull(specs.gear)

  let armatureKgm2: number | null = null
  let armatureSource: ActuatorModelInfo['armatureSource'] = 'unavailable'
  const directArmature = numOrNull(specs.armature_kgm2)
  const rotorInertia = numOrNull(specs.rotor_inertia_kgm2)
  if (directArmature !== null && directArmature > 0) {
    armatureKgm2 = directArmature
    armatureSource = 'part_armature'
  } else if (rotorInertia !== null && rotorInertia > 0 && specs.inertia_basis === 'rotor' && gear !== null && gear > 0) {
    armatureKgm2 = gear * gear * rotorInertia
    armatureSource = 'computed_from_rotor'
  } else {
    assumptions.push(`${module.name}: 反射惯量缺失或口径不全，MJCF 省略 armature（不以 0 冒充实测/折算值）`)
  }

  if (module.requiredRatedTorqueNm !== undefined) {
    if (rated === null) issues.push(`${module.name}: 未公布额定扭矩，无法校核连续力矩需求 ${module.requiredRatedTorqueNm} N·m`)
    else if (rated < module.requiredRatedTorqueNm) issues.push(`${module.name}: 额定扭矩 ${rated} N·m 低于需求 ${module.requiredRatedTorqueNm} N·m`)
  }
  if (module.requiredPeakTorqueNm !== undefined) {
    if (peak === null) issues.push(`${module.name}: 峰值扭矩口径不明或缺失，无法校核峰值需求 ${module.requiredPeakTorqueNm} N·m`)
    else if (peak < module.requiredPeakTorqueNm) issues.push(`${module.name}: 峰值扭矩 ${peak} N·m 低于需求 ${module.requiredPeakTorqueNm} N·m`)
  }

  return {
    info: {
      partId: p.id,
      model: String(p.model ?? p.title ?? p.id),
      tauPeakNm: peak,
      tauRatedNm: rated,
      ktNmPerA: kt,
      armatureKgm2,
      armatureSource,
      estimatedPeakCurrentA: module.requiredPeakTorqueNm !== undefined && kt !== null && kt > 0
        ? module.requiredPeakTorqueNm / kt
        : null,
      estimatedRatedCurrentA: module.requiredRatedTorqueNm !== undefined && kt !== null && kt > 0
        ? module.requiredRatedTorqueNm / kt
        : null,
    },
    issues,
    assumptions,
    mass: numOrNull(specs.mass_kg),
  }
}

export function buildParametricModel(params: RobotModelParams): ParametricModel {
  validateParams(params)
  const assumptions: string[] = [
    'geom mass 按 连杆质量 + 已知执行器质量 近似集中到关节体上，未做惯性张量精算',
    '电流为 I≈τ/kt 的估算值，未计入驱动效率、母线压降与温升',
  ]

  const bodies: ModelledBody[] = params.modules.map((m, index) => {
    const { info, issues, assumptions: modAssumptions, mass } = buildActuatorInfo(m)
    assumptions.push(...modAssumptions)
    return {
      name: m.name,
      parentName: resolveParentName(m, index, params.modules),
      pos: m.pos ?? [0, 0, 0],
      jointName: `${m.name}_joint`,
      axis: AXIS_MAP[m.axis],
      rangeRad: m.rangeRad ?? null,
      linkLengthM: m.linkLengthM,
      linkRadiusM: m.linkRadiusM,
      linkMassKg: m.linkMassKg,
      actuatorMassKg: info ? mass : null,
      bodyMassKg: info && mass !== null ? m.linkMassKg + mass : m.linkMassKg,
      kp: m.kp ?? 50,
      actuator: info,
      torqueIssues: issues,
    }
  })

  let unknownActuatorMassCount = 0
  for (const b of bodies) {
    if (b.actuator && b.actuatorMassKg === null) unknownActuatorMassCount += 1
  }
  const knownTotalKg = bodies.reduce((s, b) => s + (b.bodyMassKg ?? 0), params.baseMassKg)
  if (unknownActuatorMassCount > 0) {
    assumptions.push(`有 ${unknownActuatorMassCount} 个执行器质量未公布，knownTotalKg 仅累加已知质量，质量台账不完整`)
  }

  const grouped = new Map<string, BomLine>()
  for (const m of params.modules) {
    const p = m.actuator as CatalogPart | null | undefined
    if (!p) continue
    const existing = grouped.get(p.id)
    if (existing) {
      existing.qty += 1
      existing.subtotalCny = existing.unitPriceCny !== null ? existing.unitPriceCny * existing.qty : null
    } else {
      const price = numOrNull(p.price_cny)
      grouped.set(p.id, {
        key: p.id,
        partId: p.id,
        category: p.category,
        name: String(p.model ?? p.title ?? p.id),
        qty: 1,
        unit: 'pcs',
        unitPriceCny: price,
        subtotalCny: price,
        sourceTier: typeof p.source_tier === 'string' ? p.source_tier : null,
      })
    }
  }
  const lines = [...grouped.values()].sort((a, b) => a.key.localeCompare(b.key))
  const knownCny = Math.round(lines.reduce((s, l) => s + (l.subtotalCny ?? 0), 0) * 100) / 100
  const unpricedLineCount = lines.filter((l) => l.subtotalCny === null).length
  const hasCGradeSource = lines.some((l) => l.sourceTier !== 'A' && l.sourceTier !== 'B')

  return {
    params,
    bodies,
    bom: { currency: 'CNY', lines, knownCny, unpricedLineCount, hasCGradeSource },
    mass: { knownTotalKg: Math.round(knownTotalKg * 1e6) / 1e6, complete: unknownActuatorMassCount === 0, unknownActuatorMassCount },
    assumptions: [...new Set(assumptions)],
  }
}

export function buildMjcf(model: ParametricModel): string {
  const { params, bodies } = model
  const childrenByParent = new Map<string, ModelledBody[]>()
  for (const b of bodies) {
    const list = childrenByParent.get(b.parentName) ?? []
    list.push(b)
    childrenByParent.set(b.parentName, list)
  }

  const renderBody = (b: ModelledBody, indent: string): string => {
    const rangeAttr = b.rangeRad ? ` range="${fmt(b.rangeRad[0])} ${fmt(b.rangeRad[1])}"` : ''
    const armatureAttr = b.actuator?.armatureKgm2 != null ? ` armature="${fmt(b.actuator.armatureKgm2)}"` : ''
    const pos = b.pos.map(fmt).join(' ')
    const axis = b.axis.join(' ')
    const geomMass = b.bodyMassKg ?? b.linkMassKg
    const inner = (childrenByParent.get(b.name) ?? []).map((c) => renderBody(c, indent + '  ')).join('')
    return [
      `${indent}<body name="${escapeXml(b.name)}" pos="${pos}">`,
      `${indent}  <joint name="${escapeXml(b.jointName)}" type="hinge" axis="${axis}"${rangeAttr}${armatureAttr}/>`,
      `${indent}  <geom type="capsule" fromto="0 0 0 0 0 ${fmt(-b.linkLengthM)}" size="${fmt(b.linkRadiusM)}" mass="${fmt(geomMass)}"/>`,
      inner,
      `${indent}</body>`,
    ].filter((line) => line.length > 0).join('\n')
  }

  const rootBodyChildren = (childrenByParent.get('base') ?? []).map((b) => renderBody(b, '    ')).join('\n')
  const basePos = (params.basePos ?? [0, 0, 0]).map(fmt).join(' ')
  const actuatorXml = bodies.map((b) => {
    const forceRange = b.actuator?.tauPeakNm != null
      ? ` forcerange="${fmt(-b.actuator.tauPeakNm)} ${fmt(b.actuator.tauPeakNm)}"`
      : ''
    return `    <position name="act_${escapeXml(b.jointName)}" joint="${escapeXml(b.jointName)}" kp="${fmt(b.kp)}"${forceRange}/>`
  }).join('\n')

  const comment = model.assumptions
    .concat(bodies.flatMap((b) => b.torqueIssues))
    .join(' | ')
    .replace(/--/g, '-')
    .replace(/[<>&]/g, ' ')

  return [
    `<mujoco model="${escapeXml(params.modelName)}">`,
    `  <!-- ${comment} -->`,
    '  <compiler angle="radian" autolimits="true"/>',
    '  <option gravity="0 0 -9.81"/>',
    '  <worldbody>',
    `    <body name="base" pos="${basePos}">`,
    '      <freejoint name="root"/>',
    `      <geom name="base_geom" type="box" size="0.15 0.1 0.05" mass="${fmt(params.baseMassKg)}"/>`,
    rootBodyChildren,
    '    </body>',
    '  </worldbody>',
    '  <actuator>',
    actuatorXml,
    '  </actuator>',
    '</mujoco>',
    '',
  ].join('\n')
}
