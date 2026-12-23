import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Code2, Copy, Download, Eye, FileText, Filter, RotateCcw } from 'lucide-react'
import SEO from '@/components/SEO'
import BlueprintDetail from '@/components/blueprint/BlueprintDetail'
import BlueprintSidebar from '@/components/blueprint/BlueprintSidebar'
import RoleSwitcher from '@/components/blueprint/RoleSwitcher'
import {
  BLUEPRINT_ITEMS,
  DECISION_LABELS,
  ITEM_BY_ID,
  type Decision,
  type RoleId,
} from '@/data/siteBlueprint'
import {
  buildJsonExport,
  buildMarkdownExport,
  computeRoleScope,
  computeTriageStats,
  filterByDecision,
  filterByRole,
  isVisibleForRole,
  loadRole,
  loadTriageState,
  parseRoleId,
  resetTriageState,
  saveRole,
  saveTriageState,
  withDecision,
  withNote,
  type DecisionFilter,
  type TriageState,
} from '@/lib/blueprint/triage'

const FILTER_OPTIONS: Array<{ value: DecisionFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'undecided', label: DECISION_LABELS.undecided },
  { value: 'keep', label: DECISION_LABELS.keep },
  { value: 'merge', label: DECISION_LABELS.merge },
  { value: 'remove', label: DECISION_LABELS.remove },
]

function fallbackCopy(text: string): boolean {
  if (typeof document === 'undefined') return false
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  try {
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    textarea.remove()
    return false
  }
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return fallbackCopy(text)
    }
  }
  return fallbackCopy(text)
}

function downloadTextFile(text: string, filename: string, mime: string): void {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function initialRoleFrom(searchParams: URLSearchParams): RoleId {
  return parseRoleId(searchParams.get('role')) ?? loadRole() ?? 'visitor'
}

export default function SiteBlueprintPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [roleId, setRoleId] = useState<RoleId>(() => initialRoleFrom(searchParams))
  const [state, setState] = useState<TriageState>(() => loadTriageState())
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const visible = filterByRole(BLUEPRINT_ITEMS, initialRoleFrom(searchParams), false)
    return visible[0]?.id ?? BLUEPRINT_ITEMS[0]?.id ?? null
  })
  const [decisionFilter, setDecisionFilter] = useState<DecisionFilter>('all')
  const [showHidden, setShowHidden] = useState(false)
  const [exportStatus, setExportStatus] = useState<string | null>(null)

  useEffect(() => {
    const fromUrl = parseRoleId(searchParams.get('role'))
    if (fromUrl && fromUrl !== roleId) {
      setRoleId(fromUrl)
      saveRole(fromUrl)
    }
  }, [searchParams, roleId])

  useEffect(() => {
    if (showHidden) return
    const visible = filterByRole(BLUEPRINT_ITEMS, roleId, false)
    if (!selectedId || !visible.some((item) => item.id === selectedId)) {
      setSelectedId(visible[0]?.id ?? null)
    }
  }, [roleId, showHidden, selectedId])

  const roleItems = useMemo(() => filterByRole(BLUEPRINT_ITEMS, roleId, showHidden), [roleId, showHidden])
  const sidebarItems = useMemo(
    () => filterByDecision(roleItems, state, decisionFilter),
    [roleItems, state, decisionFilter],
  )
  const stats = useMemo(() => computeTriageStats(BLUEPRINT_ITEMS, state), [state])
  const scope = useMemo(() => computeRoleScope(BLUEPRINT_ITEMS, roleId), [roleId])
  const selectedItem = useMemo(
    () => (selectedId ? ITEM_BY_ID[selectedId] ?? null : null),
    [selectedId],
  )

  const mutateState = (updater: (prev: TriageState) => TriageState) => {
    setState((prev) => {
      const next = updater(prev)
      saveTriageState(next)
      return next
    })
  }

  const handleRoleChange = (next: RoleId) => {
    setRoleId(next)
    saveRole(next)
    setSearchParams({ role: next }, { replace: true })
  }

  const handleDecision = (id: string, decision: Decision) => {
    mutateState((prev) => withDecision(prev, id, decision))
  }

  const handleNote = (id: string, note: string) => {
    mutateState((prev) => withNote(prev, id, note))
  }

  const handleSelectRelated = (id: string) => {
    const target = ITEM_BY_ID[id]
    if (!target) return
    if (!isVisibleForRole(target, roleId)) setShowHidden(true)
    setSelectedId(id)
  }

  const handleReset = () => {
    if (typeof window !== 'undefined' && !window.confirm('确定要清空所有人工决策与备注吗？该操作不可撤销。')) {
      return
    }
    setState(resetTriageState())
    setDecisionFilter('all')
    setExportStatus('已清空全部决策与备注')
  }

  const buildExportText = (kind: 'md' | 'json') => {
    const generatedAt = new Date().toLocaleString('zh-CN')
    const options = { items: BLUEPRINT_ITEMS, state, roleId, generatedAt }
    return kind === 'md' ? buildMarkdownExport(options) : buildJsonExport(options)
  }

  const handleCopy = async (kind: 'md' | 'json') => {
    const ok = await copyToClipboard(buildExportText(kind))
    setExportStatus(ok ? `已复制 ${kind === 'md' ? 'Markdown' : 'JSON'} 到剪贴板` : '复制失败，请改用下载导出')
  }

  const handleDownload = (kind: 'md' | 'json') => {
    const filename = `nec-site-blueprint-${roleId}.${kind}`
    downloadTextFile(
      buildExportText(kind),
      filename,
      kind === 'md' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8',
    )
    setExportStatus(`已下载 ${filename}`)
  }

  const filterCount = (value: DecisionFilter): number => {
    if (value === 'all') return stats.total
    return stats[value]
  }

  return (
    <div className="min-h-screen bg-[#070A1D] text-[#F1F5F9]">
      <SEO
        title="站点栏目与业务流程梳理"
        description="NEC 官网栏目取舍、价格逻辑拆解与开源业务流程人工梳理工作台。"
        path="/blueprint"
        noindex
      />

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <header className="mb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#1FA9E8]/40 bg-[#1FA9E8]/10 px-2.5 py-1 text-[#4FC3F7]">
              <Code2 className="h-3.5 w-3.5" /> 内部梳理工作台 · noindex
            </span>
            <span className="rounded-[2px] border border-[#2A3880] bg-[#0B1033] px-2.5 py-1 text-[#94A3B8]">
              主站栏目 / 数据站 Robopedia / 价格逻辑 / 开源业务流程
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#F1F5F9] sm:text-3xl">
            站点栏目与业务流程梳理
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#94A3B8]">
            逐项人工判断官网栏目与数据站工作台的保留、合并或移除，同时按游客、开发者、维护者、运营四层角色核对访问权限，并拆解价格逻辑与开源业务流程。决策和备注仅保存在本机浏览器。
          </p>
        </header>

        <RoleSwitcher roleId={roleId} scope={scope} onChange={handleRoleChange} />

        <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#F1F5F9]">人工梳理进度</h2>
              <span className="font-mono text-sm text-[#4FC3F7]">
                {stats.decided}/{stats.total}（{stats.progressPct}%）
              </span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#141B5E]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={stats.total}
              aria-valuenow={stats.decided}
              aria-label="人工梳理进度"
            >
              <div
                className="h-full rounded-full bg-[#1FA9E8] transition-all"
                style={{ width: `${stats.progressPct}%` }}
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-5">
              {(
                [
                  ['保留', stats.keep, 'text-emerald-300'],
                  ['合并', stats.merge, 'text-amber-300'],
                  ['移除', stats.remove, 'text-rose-300'],
                  ['未决策', stats.undecided, 'text-[#94A3B8]'],
                  ['备注', stats.notes, 'text-[#4FC3F7]'],
                ] as const
              ).map(([label, value, color]) => (
                <div key={label} className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-2.5 py-2">
                  <div className="text-[10px] text-[#7E8BA8]">{label}</div>
                  <div className={`mt-0.5 text-base font-semibold ${color}`}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#F1F5F9]">导出与重置</h2>
              <span className="text-xs text-[#7E8BA8]">Markdown / JSON</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleCopy('md')}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-3 py-2 text-xs font-medium text-[#CBD5E1] transition hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
              >
                <Copy className="h-3.5 w-3.5" /> 复制 Markdown
              </button>
              <button
                type="button"
                onClick={() => handleDownload('md')}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-3 py-2 text-xs font-medium text-[#CBD5E1] transition hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
              >
                <Download className="h-3.5 w-3.5" /> 下载 Markdown
              </button>
              <button
                type="button"
                onClick={() => handleCopy('json')}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-3 py-2 text-xs font-medium text-[#CBD5E1] transition hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
              >
                <Copy className="h-3.5 w-3.5" /> 复制 JSON
              </button>
              <button
                type="button"
                onClick={() => handleDownload('json')}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-3 py-2 text-xs font-medium text-[#CBD5E1] transition hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
              >
                <Download className="h-3.5 w-3.5" /> 下载 JSON
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-[2px] border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 重置全部决策
              </button>
              <span className="text-[11px] text-[#7E8BA8]">重置前会二次确认</span>
            </div>
            <div className="mt-3 min-h-4 text-xs text-[#4FC3F7]" aria-live="polite">
              {exportStatus ?? '导出包含当前角色视图、每项决策与备注。'}
            </div>
          </div>
        </section>

        <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-1 text-xs text-[#94A3B8]">
              <Filter className="h-3.5 w-3.5 text-[#4FC3F7]" /> 按决策筛选
            </span>
            {FILTER_OPTIONS.map((option) => {
              const selected = decisionFilter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDecisionFilter(option.value)}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-xs transition ${
                    selected
                      ? 'border-[#1FA9E8] bg-[#1FA9E8]/20 text-[#4FC3F7]'
                      : 'border-[#2A3880] bg-[#070A1D]/60 text-[#94A3B8] hover:border-[#1FA9E8]/50 hover:text-[#CBD5E1]'
                  }`}
                >
                  {option.label}
                  <span className="font-mono text-[10px] opacity-80">{filterCount(option.value)}</span>
                </button>
              )
            })}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#070A1D]/60 px-3 py-2 text-xs text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={showHidden}
              onChange={(event) => setShowHidden(event.target.checked)}
              className="h-3.5 w-3.5 accent-[#1FA9E8]"
            />
            <Eye className="h-3.5 w-3.5 text-[#4FC3F7]" />
            显示当前角色不可见的栏目
            <span className="font-mono text-[10px] text-[#7E8BA8]">{scope.hidden}</span>
          </label>
        </section>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <BlueprintSidebar
            items={sidebarItems}
            selectedId={selectedId}
            roleId={roleId}
            state={state}
            onSelect={setSelectedId}
          />

          <main className="min-w-0">
            {selectedItem ? (
              <BlueprintDetail
                item={selectedItem}
                roleId={roleId}
                state={state}
                onDecision={handleDecision}
                onNote={handleNote}
                onSelectRelated={handleSelectRelated}
              />
            ) : (
              <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-8 text-center text-sm text-[#94A3B8]">
                <FileText className="h-5 w-5 text-[#4FC3F7]" />
                当前筛选或角色视角下没有可显示的栏目，可切换角色、清空决策筛选或勾选“显示当前角色不可见的栏目”。
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
