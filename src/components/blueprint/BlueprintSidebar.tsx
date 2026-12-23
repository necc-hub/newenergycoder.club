import { Boxes, Layers, ListFilter, Tags } from 'lucide-react'
import {
  DECISION_LABELS,
  GROUP_LABELS,
  type BlueprintGroup,
  type BlueprintItem,
  type Decision,
  type RoleId,
} from '@/data/siteBlueprint'
import { getDecision, type TriageState } from '@/lib/blueprint/triage'

const GROUP_ICONS: Record<BlueprintGroup, typeof Layers> = {
  site: Layers,
  datasite: Boxes,
  business: Tags,
}

const DECISION_DOT: Record<Decision, string> = {
  undecided: 'bg-[#475569]',
  keep: 'bg-emerald-400',
  merge: 'bg-amber-400',
  remove: 'bg-rose-400',
}

const DECISION_TEXT: Record<Decision, string> = {
  undecided: 'text-[#7E8BA8]',
  keep: 'text-emerald-300',
  merge: 'text-amber-300',
  remove: 'text-rose-300',
}

interface BlueprintSidebarProps {
  items: BlueprintItem[]
  selectedId: string | null
  roleId: RoleId
  state: TriageState
  onSelect: (id: string) => void
}

interface ItemButtonProps {
  item: BlueprintItem
  selected: boolean
  roleId: RoleId
  state: TriageState
  onSelect: (id: string) => void
}

function ItemButton({ item, selected, roleId, state, onSelect }: ItemButtonProps) {
  const decision = getDecision(state, item.id)
  const hiddenForRole = item.roles[roleId]?.access === 'none'
  const hasNote = Boolean(state.notes[item.id]?.trim())

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={selected ? 'true' : undefined}
      className={`group flex w-full items-start gap-2 rounded-[2px] border px-2.5 py-2 text-left transition ${
        selected
          ? 'border-[#1FA9E8]/70 bg-[#141B5E] text-[#F1F5F9]'
          : 'border-transparent text-[#CBD5E1] hover:border-[#2A3880] hover:bg-[#0B1033] hover:text-[#F1F5F9]'
      } ${hiddenForRole ? 'opacity-55' : ''}`}
    >
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DECISION_DOT[decision]}`} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{item.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
          <span className={DECISION_TEXT[decision]}>{DECISION_LABELS[decision]}</span>
          {hiddenForRole && (
            <span className="rounded-[2px] bg-[#070A1D] px-1 py-0.5 text-[#7E8BA8]">角色不可见</span>
          )}
          {hasNote && (
            <span className="rounded-[2px] bg-[#1FA9E8]/10 px-1 py-0.5 text-[#4FC3F7]">有备注</span>
          )}
        </span>
      </span>
    </button>
  )
}

export default function BlueprintSidebar({
  items,
  selectedId,
  roleId,
  state,
  onSelect,
}: BlueprintSidebarProps) {
  const groups: BlueprintGroup[] = ['site', 'datasite', 'business']

  return (
    <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]">
      <div className="flex max-h-[70vh] flex-col overflow-hidden rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 lg:max-h-[calc(100vh-6rem)]">
        <div className="flex items-center justify-between gap-2 border-b border-[#1E285E] px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]">
            <ListFilter className="h-4 w-4 text-[#4FC3F7]" /> 栏目与流程清单
          </div>
          <span className="font-mono text-xs text-[#7E8BA8]">{items.length} 项</span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-2.5">
          {items.length === 0 && (
            <div className="rounded-[2px] border border-dashed border-[#2A3880] px-3 py-6 text-center text-xs text-[#7E8BA8]">
              当前筛选下没有栏目
            </div>
          )}
          {groups.map((group) => {
            const groupItems = items.filter((item) => item.group === group)
            if (groupItems.length === 0) return null
            const Icon = GROUP_ICONS[group]

            return (
              <section key={group} aria-label={GROUP_LABELS[group]}>
                <div className="mb-1.5 flex items-center gap-2 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7E8BA8]">
                  <Icon className="h-3.5 w-3.5 text-[#1FA9E8]" />
                  {GROUP_LABELS[group]}
                  <span className="ml-auto font-mono normal-case tracking-normal">{groupItems.length}</span>
                </div>

                {group === 'business' ? (
                  <div className="space-y-3">
                    {(
                      [
                        ['pricing', '价格逻辑节点'],
                        ['flow', '开源业务流程'],
                      ] as const
                    ).map(([kind, label]) => {
                      const kindItems = groupItems.filter((item) => item.kind === kind)
                      if (kindItems.length === 0) return null
                      return (
                        <div key={kind}>
                          <div className="mb-1 px-2 text-[11px] text-[#94A3B8]">
                            {label} · {kindItems.length}
                          </div>
                          <div className="space-y-1">
                            {kindItems.map((item) => (
                              <ItemButton
                                key={item.id}
                                item={item}
                                selected={item.id === selectedId}
                                roleId={roleId}
                                state={state}
                                onSelect={onSelect}
                              />
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {groupItems.map((item) => (
                      <ItemButton
                        key={item.id}
                        item={item}
                        selected={item.id === selectedId}
                        roleId={roleId}
                        state={state}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
