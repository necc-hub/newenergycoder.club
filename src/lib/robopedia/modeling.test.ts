import { describe, expect, it } from 'vitest'
import { buildMjcf, buildParametricModel } from './modeling'
import type { CatalogPart, RobotModelParams } from './types'
import { findXmlStructureErrors } from './xmlCheck'

const actuator = (id: string, over: Record<string, unknown> = {}, top: Partial<CatalogPart> = {}): CatalogPart => ({
  id,
  category: 'actuator',
  model: `型号-${id}`,
  source_tier: 'A',
  price_cny: 600,
  specs: {
    tau_peak_Nm: 40,
    tau_rated_Nm: 15,
    tau_basis: 'peak',
    mass_kg: 0.6,
    armature_kgm2: 0.002,
    kt_Nm_per_A: 0.1,
    ...over,
  },
  ...top,
})

function sampleParams(): RobotModelParams {
  return {
    modelName: 'NEC & 测试"构型',
    type: 'quadruped',
    baseMassKg: 2,
    modules: [
      { name: 'FL_hip', axis: 'x', linkLengthM: 0.04, linkRadiusM: 0.02, linkMassKg: 0.1, rangeRad: [-0.6, 0.6], actuator: actuator('m1'), requiredPeakTorqueNm: 30, requiredRatedTorqueNm: 10 },
      { name: 'FL_thigh', axis: 'y', linkLengthM: 0.2, linkRadiusM: 0.03, linkMassKg: 0.3, rangeRad: [-1.2, 1.2], actuator: actuator('m1'), requiredPeakTorqueNm: 35 },
      { name: 'FL_calf', parent: 'FL_thigh', axis: 'y', linkLengthM: 0.2, linkRadiusM: 0.025, linkMassKg: 0.2, actuator: actuator('m1') },
      { name: 'FR_hip', axis: 'x', linkLengthM: 0.04, linkRadiusM: 0.02, linkMassKg: 0.1 },
    ],
  }
}

describe('模块化参数建模与 MJCF 导出', () => {
  it('BOM 合并同类执行器数量，null 价格不记 0 且单独计数', () => {
    const model = buildParametricModel(sampleParams())
    expect(model.bom.lines).toHaveLength(1)
    expect(model.bom.lines[0]).toMatchObject({ partId: 'm1', qty: 3, unitPriceCny: 600, subtotalCny: 1800 })
    expect(model.bom.knownCny).toBe(1800)
    expect(model.bom.unpricedLineCount).toBe(0)

    const noPrice = buildParametricModel({
      ...sampleParams(),
      modules: [{ name: 'j1', axis: 'y', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.2, actuator: actuator('np', {}, { price_cny: null }) }],
    })
    expect(noPrice.bom.knownCny).toBe(0)
    expect(noPrice.bom.unpricedLineCount).toBe(1)
    expect(noPrice.bom.lines[0].subtotalCny).toBeNull()
  })

  it('反射惯量优先用 armature_kgm2，其次按 rotor 口径 N²J 折算，缺失时不在 MJCF 伪造 0', () => {
    const direct = buildParametricModel(sampleParams())
    expect(direct.bodies[0].actuator?.armatureKgm2).toBe(0.002)
    expect(direct.bodies[0].actuator?.armatureSource).toBe('part_armature')

    const computed = buildParametricModel({
      ...sampleParams(),
      modules: [{ name: 'j1', axis: 'y', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.2, actuator: actuator('rotor', { armature_kgm2: null, rotor_inertia_kgm2: 0.00005, inertia_basis: 'rotor', gear: 10 }) }],
    })
    expect(computed.bodies[0].actuator?.armatureKgm2).toBeCloseTo(0.005)

    const unknown = buildParametricModel({
      ...sampleParams(),
      modules: [{ name: 'j1', axis: 'y', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.2, actuator: actuator('unk', { armature_kgm2: null, rotor_inertia_kgm2: null }) }],
    })
    const xml = buildMjcf(unknown)
    expect(xml).not.toContain('armature=')
    expect(unknown.assumptions.some((a) => a.includes('不以 0'))).toBe(true)
  })

  it('导出合法 MJCF：连续关节用无 range 的 hinge，不输出 URDF 的 type="continuous"，XML 转义与标签闭合正确', () => {
    const model = buildParametricModel(sampleParams())
    const xml = buildMjcf(model)
    expect(findXmlStructureErrors(xml)).toEqual([])
    expect(xml).toContain('model="NEC &amp; 测试&quot;构型"')
    expect(xml).not.toContain('type="continuous"')
    expect(xml).toContain('name="FL_calf_joint" type="hinge"')
    expect(xml).toMatch(/name="FL_calf_joint" type="hinge" axis="0 1 0"(?! range)/)
    expect(xml).toContain('forcerange="-40 40"')
  })

  it('质量台账区分已知总重与完整总重，并记录估算假设', () => {
    const model = buildParametricModel({
      ...sampleParams(),
      modules: [
        { name: 'a', axis: 'y', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.2, actuator: actuator('m-known') },
        { name: 'b', axis: 'y', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.2, actuator: actuator('m-nomass', { mass_kg: null }) },
      ],
    })
    expect(model.mass.complete).toBe(false)
    expect(model.mass.unknownActuatorMassCount).toBe(1)
    expect(model.mass.knownTotalKg).toBeCloseTo(2 + (0.2 + 0.6) + 0.2)
    expect(model.bodies[0].actuator?.estimatedPeakCurrentA).toBeNull()
  })

  it('建模假设去重，MJCF 注释不重复堆叠同一说明', () => {
    const model = buildParametricModel(sampleParams())
    expect(model.assumptions.length).toBe(new Set(model.assumptions).size)
    const xml = buildMjcf(model)
    const marker = 'geom mass 按'
    expect(xml.indexOf(marker)).toBe(xml.lastIndexOf(marker))
  })

  it('非法参数（质量/长度非正、重名、缺父节点、循环引用、反向区间）直接抛错', () => {
    const base = sampleParams()
    expect(() => buildParametricModel({ ...base, baseMassKg: 0 })).toThrow()
    expect(() => buildParametricModel({ ...base, modules: [{ ...base.modules[0], linkLengthM: 0 }] })).toThrow()
    expect(() => buildParametricModel({ ...base, modules: [base.modules[0], { ...base.modules[0] }] })).toThrow()
    expect(() => buildParametricModel({ ...base, modules: [{ ...base.modules[0], parent: 'ghost' }] })).toThrow()
    expect(() => buildParametricModel({
      ...base,
      modules: [
        { name: 'a', parent: 'b', axis: 'x', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.1 },
        { name: 'b', parent: 'a', axis: 'x', linkLengthM: 0.1, linkRadiusM: 0.02, linkMassKg: 0.1 },
      ],
    })).toThrow(/循环引用/)
    expect(() => buildParametricModel({ ...base, modules: [{ ...base.modules[0], rangeRad: [1, -1] }] })).toThrow()
  })
})
