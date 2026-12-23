import { describe, expect, it } from 'vitest'
import { BLUEPRINT_ITEMS, type BlueprintItem } from '../../data/siteBlueprint'
import {
  ROLE_STORAGE_KEY,
  TRIAGE_STORAGE_KEY,
  TRIAGE_VERSION,
  buildJsonExport,
  buildMarkdownExport,
  computeRoleScope,
  computeTriageStats,
  createEmptyTriageState,
  filterByDecision,
  filterByRole,
  getDecision,
  isVisibleForRole,
  loadRole,
  loadTriageState,
  parseRoleId,
  resetTriageState,
  saveRole,
  saveTriageState,
  withDecision,
  withNote,
  type StorageLike,
} from './triage'

class MemoryStorage implements StorageLike {
  data = new Map<string, string>()

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key)! : null
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value)
  }

  removeItem(key: string): void {
    this.data.delete(key)
  }
}

const sampleItems: BlueprintItem[] = [BLUEPRINT_ITEMS[0], BLUEPRINT_ITEMS.find((i) => i.id === 'admin')!]

describe('栏目梳理决策状态', () => {
  it('初始状态为空且未决策项返回 undecided', () => {
    const state = createEmptyTriageState()
    expect(state).toEqual({ version: TRIAGE_VERSION, decisions: {}, notes: {} })
    expect(getDecision(state, 'home')).toBe('undecided')
  })

  it('设置/清除决策与备注保持不可变', () => {
    const state = createEmptyTriageState()
    const withKeep = withDecision(state, 'home', 'keep')
    expect(withKeep.decisions.home).toBe('keep')
    expect(state.decisions).toEqual({})

    const withNoteState = withNote(withKeep, 'home', '保留首页')
    expect(withNoteState.notes.home).toBe('保留首页')

    const cleared = withDecision(withNoteState, 'home', 'undecided')
    expect(cleared.decisions.home).toBeUndefined()
    const noteCleared = withNote(cleared, 'home', '   ')
    expect(noteCleared.notes.home).toBeUndefined()
  })

  it('按版本化 localStorage key 持久化并恢复，过滤未知项与非法值', () => {
    const storage = new MemoryStorage()
    const state = withNote(
      withDecision(withDecision(createEmptyTriageState(), 'home', 'keep'), 'admin', 'remove'),
      'home',
      '首页保留',
    )
    saveTriageState(state, storage)

    const raw = storage.getItem(TRIAGE_STORAGE_KEY)
    expect(raw).toBeTruthy()
    expect(JSON.parse(raw!)).toEqual({
      version: TRIAGE_VERSION,
      decisions: { home: 'keep', admin: 'remove' },
      notes: { home: '首页保留' },
    })
    expect(loadTriageState(storage)).toEqual(state)

    storage.setItem(
      TRIAGE_STORAGE_KEY,
      JSON.stringify({
        version: TRIAGE_VERSION,
        decisions: { home: 'merge', ghost: 'keep', admin: 'unknown' },
        notes: { home: '合并到首页', ghost: '丢弃', admin: '   ' },
      }),
    )
    const loaded = loadTriageState(storage)
    expect(loaded.decisions).toEqual({ home: 'merge' })
    expect(loaded.notes).toEqual({ home: '合并到首页' })
  })

  it('版本不匹配、损坏 JSON 或存储缺失时回退为空状态', () => {
    const storage = new MemoryStorage()
    storage.setItem(TRIAGE_STORAGE_KEY, JSON.stringify({ version: 0, decisions: { home: 'keep' } }))
    expect(loadTriageState(storage)).toEqual(createEmptyTriageState())

    storage.setItem(TRIAGE_STORAGE_KEY, '{not json')
    expect(loadTriageState(storage)).toEqual(createEmptyTriageState())

    expect(loadTriageState(null)).toEqual(createEmptyTriageState())
    expect(() => saveTriageState(createEmptyTriageState(), null)).not.toThrow()
  })

  it('重置会移除存储 key 并返回空状态', () => {
    const storage = new MemoryStorage()
    saveTriageState(withDecision(createEmptyTriageState(), 'home', 'merge'), storage)
    const reset = resetTriageState(storage)
    expect(storage.getItem(TRIAGE_STORAGE_KEY)).toBeNull()
    expect(reset).toEqual(createEmptyTriageState())
  })

  it('统计进度与决策筛选', () => {
    const state = withNote(
      withDecision(
        withDecision(withDecision(createEmptyTriageState(), 'home', 'keep'), 'admin', 'remove'),
        'team',
        'merge',
      ),
      'home',
      '保留',
    )
    const items = [
      BLUEPRINT_ITEMS.find((i) => i.id === 'home')!,
      BLUEPRINT_ITEMS.find((i) => i.id === 'admin')!,
      BLUEPRINT_ITEMS.find((i) => i.id === 'team')!,
      BLUEPRINT_ITEMS.find((i) => i.id === 'projects')!,
    ]
    const stats = computeTriageStats(items, state)
    expect(stats.total).toBe(4)
    expect(stats.decided + stats.undecided).toBe(stats.total)
    expect(stats.keep).toBe(1)
    expect(stats.merge).toBe(1)
    expect(stats.remove).toBe(1)
    expect(stats.undecided).toBe(1)
    expect(stats.notes).toBe(1)
    expect(stats.progressPct).toBe(75)

    expect(filterByDecision(items, state, 'all')).toHaveLength(4)
    expect(filterByDecision(items, state, 'keep').map((i) => i.id)).toEqual(['home'])
    expect(filterByDecision(items, state, 'remove').map((i) => i.id)).toEqual(['admin'])
    expect(filterByDecision(items, state, 'merge').map((i) => i.id)).toEqual(['team'])
    expect(filterByDecision(items, state, 'undecided').map((i) => i.id)).toEqual(['projects'])
    expect(
      filterByDecision(items, state, 'undecided').every((i) => getDecision(state, i.id) === 'undecided'),
    ).toBe(true)
  })

  it('角色筛选与角色范围统计', () => {
    const visitorVisible = filterByRole(BLUEPRINT_ITEMS, 'visitor', false)
    expect(visitorVisible.some((i) => i.id === 'robopedia-quotes')).toBe(false)
    expect(visitorVisible.some((i) => i.id === 'public-catalog')).toBe(true)
    expect(filterByRole(BLUEPRINT_ITEMS, 'visitor', true)).toHaveLength(BLUEPRINT_ITEMS.length)

    const scope = computeRoleScope(BLUEPRINT_ITEMS, 'visitor')
    expect(scope.total).toBe(BLUEPRINT_ITEMS.length)
    expect(scope.visible + scope.hidden).toBe(scope.total)
    expect(scope.visible).toBe(visitorVisible.length)
    expect(isVisibleForRole(BLUEPRINT_ITEMS.find((i) => i.id === 'admin')!, 'visitor')).toBe(false)
    expect(isVisibleForRole(BLUEPRINT_ITEMS.find((i) => i.id === 'home')!, 'visitor')).toBe(true)
    expect(sampleItems.every((item) => item.roles.visitor !== undefined)).toBe(true)
  })

  it('角色解析与持久化', () => {
    expect(parseRoleId('Developer')).toBe('developer')
    expect(parseRoleId(' MAINTAINER ')).toBe('maintainer')
    expect(parseRoleId('operator')).toBe('operator')
    expect(parseRoleId('visitor')).toBe('visitor')
    expect(parseRoleId('admin')).toBeNull()
    expect(parseRoleId(null)).toBeNull()

    const storage = new MemoryStorage()
    expect(loadRole(storage)).toBeNull()
    saveRole('operator', storage)
    expect(storage.getItem(ROLE_STORAGE_KEY)).toBe('operator')
    expect(loadRole(storage)).toBe('operator')
    expect(loadRole(null)).toBeNull()
  })

  it('导出 JSON 与 Markdown 包含决策、备注和角色信息', () => {
    const state = withNote(
      withDecision(createEmptyTriageState(), 'home', 'keep'),
      'home',
      '保留首页，合并重复入口',
    )
    const options = {
      items: sampleItems,
      state,
      roleId: 'maintainer' as const,
      generatedAt: '2026-12-23 12:00:00',
    }

    const json = JSON.parse(buildJsonExport(options))
    expect(json.schema).toBe('nec.site-blueprint.v1')
    expect(json.roleView).toBe('maintainer')
    expect(json.stats.keep).toBe(1)
    expect(json.entries).toHaveLength(2)
    const home = json.entries.find((entry: { id: string }) => entry.id === 'home')
    expect(home.decision).toBe('keep')
    expect(home.note).toBe('保留首页，合并重复入口')
    expect(home.roles.visitor.access).toBe('view')
    expect(home.roles.operator.access).toBe('view')

    const markdown = buildMarkdownExport(options)
    expect(markdown).toContain('# NEC 官网栏目与业务流程梳理')
    expect(markdown).toContain('当前角色视图：维护者')
    expect(markdown).toContain('## 主站栏目')
    expect(markdown).toContain('### [保留] 首页')
    expect(markdown).toContain('备注：保留首页，合并重复入口')
    expect(markdown).toContain('游客=查看')
    expect(markdown).toContain('### [未决策] 管理后台')
  })
})
