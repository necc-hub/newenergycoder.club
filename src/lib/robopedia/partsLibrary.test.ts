import { describe, expect, it } from 'vitest'
import { buildKitBomCsv, type ComponentKit } from './partsLibrary'

describe('kit BOM CSV builder', () => {
  it('escapes commas and includes real local paths and download urls', () => {
    const kit: ComponentKit = {
      kitId: 'k1', title: '轮组,套件', group: 'mechanical', description: 'd',
      familyCount: 1, assemblyCount: 0, stepCount: 1, bomMemberCount: 2, sampleFamilies: [],
      bomMembers: [
        { kind: '零件族', name: '脚轮,5寸', category: '脚轮', path: 'D:/dir/a.sldprt', sizeBytes: 1000 },
        { kind: 'STEP模型', name: 'M3508', category: '电机', path: 'D:/m.stp', sizeBytes: 2000, downloadUrl: '/__robopedia/registry/file/art_1' },
      ],
    }
    const csv = buildKitBomCsv(kit)
    expect(csv).toContain('"轮组,套件"')
    expect(csv).toContain('D:/m.stp')
    expect(csv).toContain('/__robopedia/registry/file/art_1')
  })
})
