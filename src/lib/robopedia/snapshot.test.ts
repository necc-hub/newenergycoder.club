import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildMjcf, buildParametricModel } from './modeling'
import { selectActuators } from './standards'
import type { CatalogPart } from './types'
import { findXmlStructureErrors } from './xmlCheck'

function readCatalog(dataDir: string): CatalogPart[] {
  const dir = path.join(dataDir, 'catalog')
  const out: CatalogPart[] = []
  const walk = (d: string) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith('.json')) {
        const arr = JSON.parse(fs.readFileSync(full, 'utf8'))
        if (Array.isArray(arr)) out.push(...arr)
      }
    }
  }
  walk(dir)
  return out
}

const pathsFile = path.resolve(process.cwd(), '.robopedia', 'paths.json')
const hasSnapshot = fs.existsSync(pathsFile)

describe.skipIf(!hasSnapshot)('RoboWiki 实拉数据快照集成校验（未拉取时跳过）', () => {
  const paths = hasSnapshot ? JSON.parse(fs.readFileSync(pathsFile, 'utf8')) : null

  it('快照元数据、真实部件选型过滤与 12 自由度参数建模全链路可运行', () => {
    const parts = readCatalog(paths.dataDir)
    expect(parts.length).toBe(427)
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length)

    const result = selectActuators(parts, {
      voltageClass: 48,
      minRatedTorqueNm: 5,
      minPeakTorqueNm: 15,
      requiredBus: 'can',
    })
    expect(result.stats.poolSize).toBeGreaterThan(20)
    expect([...result.recommended, ...result.conditional, ...result.rejected].every((e) => e.trace.sourceTier !== 'C' || e.verdict === 'reject')).toBe(true)
    for (const rec of result.recommended) {
      expect(rec.metrics.ratedTorqueNm).not.toBeNull()
      expect(rec.metrics.ratedTorqueNm!).toBeGreaterThanOrEqual(5)
    }

    const chosen = result.recommended[0]?.part
      ?? result.conditional.find((c) => c.metrics.ratedTorqueNm !== null)?.part
      ?? parts.find((p) => p.category === 'actuator')!
    expect(chosen).toBeTruthy()

    const names = ['FL_hr', 'FL_hp', 'FL_k', 'FR_hr', 'FR_hp', 'FR_k', 'RL_hr', 'RL_hp', 'RL_k', 'RR_hr', 'RR_hp', 'RR_k']
    const model = buildParametricModel({
      modelName: 'NEC-Quad-RealData',
      type: 'quadruped',
      baseMassKg: 4.5,
      modules: names.map((name, i) => ({
        name,
        parent: i % 3 === 0 ? 'base' : names[i - 1],
        axis: (i % 3 === 0 ? 'x' : 'y') as 'x' | 'y',
        linkLengthM: i % 3 === 0 ? 0.04 : 0.2,
        linkRadiusM: 0.03,
        linkMassKg: 0.15,
        actuator: chosen,
        requiredPeakTorqueNm: i % 3 === 2 ? 15 : 25,
      })),
    })
    expect(model.bom.lines.reduce((s, l) => s + l.qty, 0)).toBe(12)
    const xml = buildMjcf(model)
    expect(findXmlStructureErrors(xml)).toEqual([])
    expect(xml).not.toContain('type="continuous"')
    expect((xml.match(/<body /g) ?? []).length).toBe(13)

    const outXml = path.join(process.cwd(), '.robopedia', 'sample-quadruped.xml')
    fs.writeFileSync(outXml, xml, 'utf8')
  })
})
