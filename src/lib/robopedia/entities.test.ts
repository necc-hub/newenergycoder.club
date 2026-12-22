import { describe, expect, it } from 'vitest'
import {
  ROBOWIKI_BASE_FIELDS,
  normalizeSources,
  toRoboWikiEntity,
  validateRoboWikiEntity,
} from './entities'

describe('RoboWiki base entity compatibility', () => {
  it('fills every base schema field and writes unknown values as null', () => {
    const entity = toRoboWikiEntity({
      id: 'nec-demo',
      name: 'NEC 示例设备',
      description: '说明',
      sourceType: 'NEC 自有记录',
      sourceRef: '本地资料',
    })

    for (const field of ROBOWIKI_BASE_FIELDS) expect(entity).toHaveProperty(field)
    expect(entity.kind).toBe('nec_asset')
    expect(entity.title).toBe('NEC 示例设备')
    expect(entity.source_tier).toBe('B')
    expect(entity.verified).toBeNull()
    expect(entity.last_checked).toBeNull()
    expect(entity.url).toBeNull()
    expect(entity.sources).toEqual([])
    expect(entity.notes).toBe('说明')

    const report = validateRoboWikiEntity(entity as unknown as Record<string, unknown>)
    expect(report.errors).toEqual([])
    expect(report.missing).toContain('verified')
  })

  it('resolves catalog URL and preserves explicit seed overrides', () => {
    const entity = toRoboWikiEntity({
      id: 'nec-demo',
      name: '示例板卡',
      sourceRef: '本地资料',
      catalogPartId: 'part-1',
      catalogPart: {
        id: 'part-1',
        category: 'controller_low',
        url: 'https://example.com/board',
      },
      source_tier: 'A',
      verified: true,
      last_checked: '2026-12-22',
      license: 'MIT',
    })

    expect(entity.source_tier).toBe('A')
    expect(entity.verified).toBe(true)
    expect(entity.last_checked).toBe('2026-12-22')
    expect(entity.url).toBe('https://example.com/board')
    expect(entity.sources).toEqual([{ url: 'https://example.com/board', kind: 'official_site' }])
    expect(entity.license).toBe('MIT')
    expect(validateRoboWikiEntity(entity as unknown as Record<string, unknown>).errors).toEqual([])
  })

  it('extracts http source urls and validates malformed fields', () => {
    const entity = toRoboWikiEntity({
      id: 'x',
      name: '项目',
      sourceRef: '项目地址 https://github.com/example/demo',
    })
    expect(entity.url).toBe('https://github.com/example/demo')
    expect(entity.sources[0]).toEqual({ url: 'https://github.com/example/demo', kind: 'project' })

    const report = validateRoboWikiEntity({ ...entity, source_tier: 'D' } as unknown as Record<string, unknown>)
    expect(report.errors).toContain('id must match ^\\S{2,96}$')
    expect(report.errors).toContain('source_tier must be A, B, C or null')
  })

  it('normalizes source arrays defensively', () => {
    expect(normalizeSources([{ url: 'https://a', kind: 'repo', checked_on: '2026-12-22' }, { nope: 1 }])).toEqual([
      { url: 'https://a', kind: 'repo', checked_on: '2026-12-22' },
    ])
  })
})
