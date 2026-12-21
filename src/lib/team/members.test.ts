import { describe, expect, it } from 'vitest'
import { assertUniqueMemberIds, buildMemberDirectory, findMember, memberProfilePath } from './members'
import { maintainers, sigMaintainers, earlyFounders, developers, designers, contributors } from '@/lib/i18n/constants/team'
import { translations } from '@/lib/i18n'
import type { TeamMember } from '@/lib/i18n/types/translations'

const person = (id: string, name = id): TeamMember => ({ id, name, role: 'Developer', bio: '', image: '' })

describe('member identity', () => {
  it('creates an encoded profile path', () => {
    expect(memberProfilePath(person('peng-keying'))).toBe('/team/member/peng-keying')
  })

  it('rejects duplicate ids with readable names', () => {
    expect(() => assertUniqueMemberIds([person('zhang-wangwang'), person('zhang-wangwang', '张旺旺')]))
      .toThrow('Duplicate member id "zhang-wangwang": zhang-wangwang, 张旺旺')
  })

  it('rejects invalid id format', () => {
    expect(() => assertUniqueMemberIds([person('Peng Keying')]))
      .toThrow('Invalid member id "Peng Keying"')
  })
})

describe('member constants', () => {
  it('has unique, valid ids across all groups', () => {
    const all = [...maintainers, ...sigMaintainers, ...earlyFounders, ...developers, ...designers, ...contributors]
    expect(all.length).toBeGreaterThanOrEqual(70)
    assertUniqueMemberIds(all)
    expect(new Set(all.map(m => m.id)).size).toBe(all.length)
  })

  it('keeps a single merged identity for 张旺旺 in Early Founders', () => {
    const all = [...maintainers, ...sigMaintainers, ...earlyFounders, ...developers, ...designers, ...contributors]
    const zhangs = all.filter(m => m.name === '张旺旺')
    expect(zhangs.map(m => m.id)).toEqual(['zhang-wangwang'])
    expect(zhangs[0].role).toBe('早期发起者 · 机器人运行时工程师')
    expect(earlyFounders.some(m => m.id === 'zhang-wangwang')).toBe(true)
  })

  it('places adjusted members at the end of their groups with intern tags', () => {
    const tail = (group: TeamMember[], names: string[]) => {
      const lastIndex = group.length - names.length
      expect(group.slice(lastIndex).map(m => m.name)).toEqual(names)
      for (const member of group.slice(lastIndex)) {
        expect(member.tags).toContain('实习生')
      }
    }

    expect(earlyFounders.at(-1)?.name).toBe('张旺旺')
    expect(earlyFounders.at(-1)?.github).toBe('https://github.com/zhangwangwang')
    // 韩祺冉 ↔ 孙雯艳 跨组交换（2026-12-20 用户确认）：韩祺冉落到设计师组末尾，孙雯艳保留实习生标签移入贡献者组
    expect(designers.slice(-2).map(m => m.name)).toEqual(['印书瑶', '韩祺冉'])
    expect(designers.at(-2)?.tags).toContain('实习生')
    expect(contributors.some(m => m.id === 'sun-wenyan' && m.tags?.includes('实习生'))).toBe(true)
    // 贡献者组末尾四位（刘小榆、顾佳欣保留实习生标签；彭柯尹、陈春林 2026-12-22 由 Developer 移入，保留原标签）
    expect(contributors.slice(-4).map(m => m.name)).toEqual(['刘小榆', '顾佳欣', '彭柯尹', '陈春林'])
    expect(contributors.at(-4)?.tags).toContain('实习生')
    expect(contributors.at(-3)?.tags).toContain('实习生')
    expect(contributors.some(m => m.id === 'peng-keying')).toBe(true)
    expect(contributors.some(m => m.id === 'chen-chunlin')).toBe(true)
    // 已移除成员不再出现在任何分组（2026-12-22 用户确认从贡献清单去掉）
    const all = [...maintainers, ...sigMaintainers, ...earlyFounders, ...developers, ...designers, ...contributors]
    expect(all.some(m => m.id === 'wei-pengcheng')).toBe(false)
    expect(all.some(m => m.id === 'zhang-luanxin')).toBe(false)
    // 指定成员移入 Developer 组（2026-12-22 用户确认：含原 SIG 的洪嘉悦、徐海婷一并迁入）
    const movedToDevelopers = ['hong-jiayue', 'xu-haiting', 'xia-wangxi', 'cai-ruijie', 'ling-minfei', 'liu-yingqi', 'cui-zhengyang', 'xiao-changting', 'jiang-chengjiao']
    for (const id of movedToDevelopers) {
      expect(developers.some(m => m.id === id)).toBe(true)
    }
    // 崇瑶、黄奕角色改名（2026-12-22 用户确认）
    const chongYao = maintainers.find(m => m.id === 'chong-yao')
    expect(chongYao?.role).toBe('现任维护者 · 赛事领队')
    expect(chongYao?.tags).not.toContain('仓库运营')
    const huangYi = maintainers.find(m => m.id === 'huang-yi')
    expect(huangYi?.role).toBe('现任维护者 · 合规运营')
    expect(huangYi?.tags).not.toContain('运营 SIG')
    // 张岩皓头像从左边裁剪（2026-12-22 用户确认：Designer 组）
    expect(designers.find(m => m.id === 'zhang-yanhao')?.imagePosition).toBe('left top')
    // DarrenPig 英文简介默认折叠隐藏（2026-12-22 用户确认）
    const darren = maintainers.find(m => m.id === 'darrenpig')
    expect(darren?.bio).toBe('Renewable energy researcher with a focus on AI applications for energy optimization.')
    expect(darren?.bioCollapsedByDefault).toBe(true)
    // ROBOCON 赛季标注：只标有依据的成员（2026-12-22 按现有资料核对后回填）
    const seasonsById: Record<string, number[]> = {
      'hong-jiayue': [2027],
      'xu-haiting': [2025, 2026],
      'xia-wangxi': [2024, 2025],
      'cui-zhengyang': [2024, 2025],
      'chen-chunlin': [2027],
      'chong-yao': [2025, 2026],
    }
    for (const [id, seasons] of Object.entries(seasonsById)) {
      expect(all.find(m => m.id === id)?.roboconSeasons).toEqual(seasons)
    }
    // 其余本轮迁移成员暂无赛季依据，不标注
    for (const id of ['cai-ruijie', 'ling-minfei', 'liu-yingqi', 'xiao-changting', 'jiang-chengjiao', 'peng-keying']) {
      expect(all.find(m => m.id === id)?.roboconSeasons).toBeUndefined()
    }
  })

  it('keeps 卢永杰 only in the vision SIG group', () => {
    const all = [...maintainers, ...sigMaintainers, ...earlyFounders, ...developers, ...designers, ...contributors]
    const lus = all.filter(m => m.name === '卢永杰')
    expect(lus.map(m => m.id)).toEqual(['lu-yongjie'])
    expect(sigMaintainers.some(m => m.id === 'lu-yongjie')).toBe(true)
    expect(developers.some(m => m.id === 'lu-yongjie')).toBe(false)
  })
})

describe('localized member directory', () => {
  it('contains every unique member record built from constants', () => {
    const english = buildMemberDirectory(translations.en.team)
    const expectedCount = [...maintainers, ...sigMaintainers, ...earlyFounders, ...developers, ...designers, ...contributors].length
    expect(english).toHaveLength(expectedCount)
    expect(new Set(english.map(m => m.id)).size).toBe(expectedCount)
  })

  it('resolves profile records for SIG maintainers and early founders', () => {
    const chinese = buildMemberDirectory(translations.zh.team)
    expect(findMember(chinese, 'bi-weiting')?.group).toBe('sigMaintainers')
    expect(findMember(chinese, 'yin-tongchuang')?.group).toBe('earlyFounders')
  })

  it('keeps identity and projects stable when Chinese text changes', () => {
    const english = buildMemberDirectory(translations.en.team)
    const chinese = buildMemberDirectory(translations.zh.team)
    expect(chinese).toHaveLength(english.length)
    const enDarren = english.find(m => m.id === 'darrenpig')
    const zhDarren = chinese.find(m => m.id === 'darrenpig')
    expect(zhDarren?.role).toContain('实验室')
    expect(zhDarren?.bioCollapsedByDefault).toBe(true)
    expect(zhDarren?.projects).toEqual(enDarren?.projects)
    expect(enDarren?.directions).toEqual(zhDarren?.directions)
  })

  it('maps peng-keying (彭柯尹, ex-Developer) to the contributors group', () => {
    const chinese = buildMemberDirectory(translations.zh.team)
    const member = findMember(chinese, 'peng-keying')
    expect(member?.name).toBe('彭柯尹')
    expect(member?.group).toBe('contributors')
    expect(member?.projects?.length).toBeGreaterThan(0)
  })

  it('keeps exactly one record per person after deduplication', () => {
    const chinese = buildMemberDirectory(translations.zh.team)
    expect(chinese.filter(m => m.name === '张旺旺').map(m => m.id)).toEqual(['zhang-wangwang'])
    expect(chinese.filter(m => m.name === '卢永杰').map(m => m.id)).toEqual(['lu-yongjie'])
  })
})
