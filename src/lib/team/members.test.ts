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
    tail(contributors, ['刘小榆', '顾佳欣', '魏鹏程'])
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
    expect(zhDarren?.projects).toEqual(enDarren?.projects)
    expect(enDarren?.directions).toEqual(zhDarren?.directions)
  })

  it('maps the drifted Chinese name 彭柯颖 back to the canonical peng-keying id', () => {
    const chinese = buildMemberDirectory(translations.zh.team)
    const member = findMember(chinese, 'peng-keying')
    expect(member?.name).toBe('彭柯颖')
    expect(member?.projects?.length).toBeGreaterThan(0)
  })

  it('keeps exactly one record per person after deduplication', () => {
    const chinese = buildMemberDirectory(translations.zh.team)
    expect(chinese.filter(m => m.name === '张旺旺').map(m => m.id)).toEqual(['zhang-wangwang'])
    expect(chinese.filter(m => m.name === '卢永杰').map(m => m.id)).toEqual(['lu-yongjie'])
  })
})
