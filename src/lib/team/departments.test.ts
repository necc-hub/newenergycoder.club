import { describe, expect, it } from 'vitest'
import { DEPARTMENTS, deriveDepartment } from './departments'
import { sigMaintainers } from '@/lib/i18n/constants/team'

const member = (role: string, tags: string[] = []) => ({ role, tags })

describe('department derivation', () => {
  it('maps SIG tags to their department', () => {
    expect(deriveDepartment(member('SIG 维护者 · 机械 SIG', ['机械 SIG']))?.id).toBe('mech')
    expect(deriveDepartment(member('SIG 维护者 · 电控 SIG', ['电控 SIG']))?.id).toBe('elec')
    expect(deriveDepartment(member('SIG 维护者 · 视觉 SIG', ['视觉 SIG']))?.id).toBe('vision')
    expect(deriveDepartment(member('现任维护者 · 运营 SIG', ['运营 SIG']))?.id).toBe('ops')
  })

  it('falls back to role keywords when no SIG tag exists', () => {
    expect(deriveDepartment(member('嵌入式开发工程师'))?.id).toBe('elec')
    expect(deriveDepartment(member('机械结构设计贡献者'))?.id).toBe('mech')
    expect(deriveDepartment(member('视觉算法工程师'))?.id).toBe('vision')
  })

  it('does not misclassify visual designers as computer vision', () => {
    expect(deriveDepartment(member('视觉设计师&财务分析师', ['品牌设计']))).toBeNull()
    expect(deriveDepartment(member('UI/UX设计师 & 仓库PM', ['UI设计']))).toBeNull()
  })

  it('does not misclassify 新能源运维 as 运营宣发', () => {
    expect(deriveDepartment(member('新能源运维工程师', ['运维部署', 'Linux']))).toBeNull()
  })

  it('returns null for members without any department signal', () => {
    expect(deriveDepartment(member('学生', ['读研']))).toBeNull()
    expect(deriveDepartment(member('', []))).toBeNull()
  })

  it('uses the CSS variables defined for every department', () => {
    for (const dept of Object.values(DEPARTMENTS)) {
      expect(dept.colorVar).toMatch(/^var\(--nec-dept-(mech|elec|vision|ops)\)$/)
    }
  })

  it('derives a department for every SIG maintainer in the roster', () => {
    for (const m of sigMaintainers) {
      expect(deriveDepartment(m), `${m.name} should map to a department`).not.toBeNull()
    }
  })
})
