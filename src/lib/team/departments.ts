import type { TeamMember } from '@/lib/i18n/types/translations'

/**
 * 四部门 Tool-Finder 功能色标（品牌规范 v1.0）
 * 借鉴 Wera「Take it easy」色标思路：仅用于成员卡 3px 左侧色条或微徽章，
 * 禁止用作大面积背景。
 */
export type DepartmentId = 'mech' | 'elec' | 'vision' | 'ops'

export interface Department {
  id: DepartmentId
  /** 指向 index.css 中 --nec-dept-* 变量的 CSS var() 引用 */
  colorVar: string
  zh: string
  en: string
}

export const DEPARTMENTS: Record<DepartmentId, Department> = {
  mech: { id: 'mech', colorVar: 'var(--nec-dept-mech)', zh: '机械', en: 'MECH' },
  elec: { id: 'elec', colorVar: 'var(--nec-dept-elec)', zh: '电控', en: 'ELEC' },
  vision: { id: 'vision', colorVar: 'var(--nec-dept-vision)', zh: '视觉与算法', en: 'VISION' },
  ops: { id: 'ops', colorVar: 'var(--nec-dept-ops)', zh: '运营与宣发', en: 'OPS' },
}

/** 关键词故意精确：避免“视觉设计师”被误判为视觉算法、“运维”被误判为运营宣发 */
const DEPARTMENT_KEYWORDS: [DepartmentId, string[]][] = [
  ['mech', ['机械 SIG', '机械']],
  ['elec', ['电控 SIG', '电控', '嵌入式']],
  ['vision', ['视觉 SIG', '机器视觉', '视觉算法', '运控算法', '算法']],
  ['ops', ['运营 SIG', '运营', '宣发', '赞助', '商务']],
]

/**
 * 从成员的角色与标签推导主属部门；无法判断时返回 null（不渲染色条）。
 * SIG 标签优先于普通关键词（数组顺序即优先级：机械 > 电控 > 视觉 > 运营）。
 */
export function deriveDepartment(member: Pick<TeamMember, 'role' | 'tags'>): Department | null {
  const haystack = [member.role, ...(member.tags ?? [])].join(' ')
  if (!haystack.trim()) return null
  for (const [id, keywords] of DEPARTMENT_KEYWORDS) {
    if (keywords.some(keyword => haystack.includes(keyword))) {
      return DEPARTMENTS[id]
    }
  }
  return null
}
