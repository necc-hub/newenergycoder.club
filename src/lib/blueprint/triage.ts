import {
  ACCESS_LABELS,
  BLUEPRINT_ITEMS,
  DECISION_LABELS,
  GROUP_LABELS,
  ROLE_IDS,
  ROLES,
  SENSITIVITY_LABELS,
  type BlueprintGroup,
  type BlueprintItem,
  type Decision,
  type RoleId,
} from '../../data/siteBlueprint'

export const TRIAGE_STORAGE_KEY = 'nec.site-blueprint.triage.v1'
export const ROLE_STORAGE_KEY = 'nec.site-blueprint.role.v1'
export const TRIAGE_VERSION = 1 as const

export type DecisionFilter = 'all' | Decision

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface TriageState {
  version: typeof TRIAGE_VERSION
  decisions: Record<string, Decision>
  notes: Record<string, string>
}

export interface TriageStats {
  total: number
  decided: number
  undecided: number
  keep: number
  merge: number
  remove: number
  notes: number
  progressPct: number
}

export interface RoleScope {
  total: number
  visible: number
  hidden: number
  editable: number
}

export interface ExportOptions {
  items: BlueprintItem[]
  state: TriageState
  roleId?: RoleId
  generatedAt?: string
}

const KNOWN_ITEM_IDS = new Set(BLUEPRINT_ITEMS.map((item) => item.id))

export function isDecision(value: unknown): value is Decision {
  return value === 'undecided' || value === 'keep' || value === 'merge' || value === 'remove'
}

export function createEmptyTriageState(): TriageState {
  return { version: TRIAGE_VERSION, decisions: {}, notes: {} }
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage
  } catch {
    return null
  }
  return null
}

export function getDecision(state: TriageState, id: string): Decision {
  return state.decisions[id] ?? 'undecided'
}

export function getNote(state: TriageState, id: string): string {
  return state.notes[id] ?? ''
}

export function withDecision(state: TriageState, id: string, decision: Decision): TriageState {
  const decisions = { ...state.decisions }
  if (decision === 'undecided') delete decisions[id]
  else decisions[id] = decision
  return { ...state, decisions }
}

export function withNote(state: TriageState, id: string, note: string): TriageState {
  const notes = { ...state.notes }
  if (note.trim()) notes[id] = note
  else delete notes[id]
  return { ...state, notes }
}

export function loadTriageState(storage?: StorageLike | null): TriageState {
  const store = resolveStorage(storage)
  if (!store) return createEmptyTriageState()

  let raw: string | null = null
  try {
    raw = store.getItem(TRIAGE_STORAGE_KEY)
  } catch {
    return createEmptyTriageState()
  }
  if (!raw) return createEmptyTriageState()

  try {
    const parsed = JSON.parse(raw) as {
      version?: unknown
      decisions?: unknown
      notes?: unknown
    }
    if (!parsed || typeof parsed !== 'object' || parsed.version !== TRIAGE_VERSION) {
      return createEmptyTriageState()
    }

    const decisions: Record<string, Decision> = {}
    if (parsed.decisions && typeof parsed.decisions === 'object') {
      for (const [id, value] of Object.entries(parsed.decisions as Record<string, unknown>)) {
        if (KNOWN_ITEM_IDS.has(id) && isDecision(value) && value !== 'undecided') {
          decisions[id] = value
        }
      }
    }

    const notes: Record<string, string> = {}
    if (parsed.notes && typeof parsed.notes === 'object') {
      for (const [id, value] of Object.entries(parsed.notes as Record<string, unknown>)) {
        if (KNOWN_ITEM_IDS.has(id) && typeof value === 'string' && value.trim()) {
          notes[id] = value
        }
      }
    }

    return { version: TRIAGE_VERSION, decisions, notes }
  } catch {
    return createEmptyTriageState()
  }
}

export function saveTriageState(state: TriageState, storage?: StorageLike | null): void {
  const store = resolveStorage(storage)
  if (!store) return
  try {
    store.setItem(
      TRIAGE_STORAGE_KEY,
      JSON.stringify({ version: TRIAGE_VERSION, decisions: state.decisions, notes: state.notes }),
    )
  } catch {
    // 存储不可用或配额已满时保持内存状态
  }
}

export function resetTriageState(storage?: StorageLike | null): TriageState {
  const store = resolveStorage(storage)
  if (store) {
    try {
      store.removeItem(TRIAGE_STORAGE_KEY)
    } catch {
      // ignore
    }
  }
  return createEmptyTriageState()
}

export function computeTriageStats(items: BlueprintItem[], state: TriageState): TriageStats {
  let keep = 0
  let merge = 0
  let remove = 0
  let notes = 0
  for (const item of items) {
    const decision = getDecision(state, item.id)
    if (decision === 'keep') keep += 1
    else if (decision === 'merge') merge += 1
    else if (decision === 'remove') remove += 1
    if (getNote(state, item.id).trim()) notes += 1
  }
  const total = items.length
  const decided = keep + merge + remove
  return {
    total,
    decided,
    undecided: total - decided,
    keep,
    merge,
    remove,
    notes,
    progressPct: total ? Math.round((decided / total) * 100) : 0,
  }
}

export function filterByDecision(
  items: BlueprintItem[],
  state: TriageState,
  filter: DecisionFilter,
): BlueprintItem[] {
  if (filter === 'all') return items
  return items.filter((item) => getDecision(state, item.id) === filter)
}

export function isVisibleForRole(item: BlueprintItem, roleId: RoleId): boolean {
  return item.roles[roleId]?.access !== 'none'
}

export function filterByRole(
  items: BlueprintItem[],
  roleId: RoleId,
  showHidden = false,
): BlueprintItem[] {
  if (showHidden) return items
  return items.filter((item) => isVisibleForRole(item, roleId))
}

export function computeRoleScope(items: BlueprintItem[], roleId: RoleId): RoleScope {
  let visible = 0
  let editable = 0
  for (const item of items) {
    const access = item.roles[roleId]?.access ?? 'none'
    if (access !== 'none') visible += 1
    if (access === 'edit') editable += 1
  }
  return {
    total: items.length,
    visible,
    hidden: items.length - visible,
    editable,
  }
}

export function parseRoleId(value: string | null | undefined): RoleId | null {
  if (!value) return null
  const normalized = value.trim().toLowerCase()
  return (ROLE_IDS as readonly string[]).includes(normalized) ? (normalized as RoleId) : null
}

export function loadRole(storage?: StorageLike | null): RoleId | null {
  const store = resolveStorage(storage)
  if (!store) return null
  try {
    return parseRoleId(store.getItem(ROLE_STORAGE_KEY))
  } catch {
    return null
  }
}

export function saveRole(roleId: RoleId, storage?: StorageLike | null): void {
  const store = resolveStorage(storage)
  if (!store) return
  try {
    store.setItem(ROLE_STORAGE_KEY, roleId)
  } catch {
    // ignore
  }
}

export function buildJsonExport({ items, state, roleId, generatedAt }: ExportOptions): string {
  return JSON.stringify(
    {
      schema: 'nec.site-blueprint.v1',
      generatedAt: generatedAt ?? null,
      roleView: roleId ?? null,
      stats: computeTriageStats(items, state),
      entries: items.map((item) => ({
        id: item.id,
        kind: item.kind,
        group: item.group,
        title: item.title,
        path: item.path,
        summary: item.summary,
        sensitivity: item.sensitivity,
        decision: getDecision(state, item.id),
        note: getNote(state, item.id),
        recommendedDecision: item.recommendedDecision ?? null,
        relatedFlow: item.relatedFlow ?? [],
        relatedPricing: item.relatedPricing ?? [],
        roles: item.roles,
      })),
    },
    null,
    2,
  )
}

export function buildMarkdownExport({ items, state, roleId, generatedAt }: ExportOptions): string {
  const stats = computeTriageStats(items, state)
  const lines: string[] = ['# NEC 官网栏目与业务流程梳理']

  if (generatedAt) lines.push('', `> 生成时间：${generatedAt}`)
  if (roleId) lines.push(`> 当前角色视图：${ROLES[roleId].label}`)
  lines.push(
    '',
    `- 决策进度：${stats.decided}/${stats.total}（${stats.progressPct}%）`,
    `- 保留 ${stats.keep} · 合并 ${stats.merge} · 移除 ${stats.remove} · 未决策 ${stats.undecided}`,
    `- 已填写备注：${stats.notes} 条`,
  )

  const groups: BlueprintGroup[] = ['site', 'datasite', 'business']
  for (const group of groups) {
    const groupItems = items.filter((item) => item.group === group)
    if (groupItems.length === 0) continue
    lines.push('', `## ${GROUP_LABELS[group]}`)
    for (const item of groupItems) {
      const decision = getDecision(state, item.id)
      lines.push(
        '',
        `### [${DECISION_LABELS[decision]}] ${item.title}`,
        '',
        `- 路径/位置：\`${item.path}\``,
        `- 敏感度：${SENSITIVITY_LABELS[item.sensitivity]}`,
        `- 建议决策：${item.recommendedDecision ? DECISION_LABELS[item.recommendedDecision] : '无'}`,
        `- 摘要：${item.summary}`,
        `- 角色权限：${ROLE_IDS.map(
          (roleIdKey) => `${ROLES[roleIdKey].label}=${ACCESS_LABELS[item.roles[roleIdKey].access]}`,
        ).join('；')}`,
      )
      const note = getNote(state, item.id).trim()
      if (note) lines.push(`- 备注：${note.replace(/\r?\n/g, ' ')}`)
    }
  }

  return lines.join('\n')
}
