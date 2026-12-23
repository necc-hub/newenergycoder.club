import {
  AlertTriangle,
  Check,
  ChevronRight,
  Circle,
  FileText,
  GitMerge,
  Info,
  Layers,
  XCircle,
} from 'lucide-react'
import {
  ACCESS_LABELS,
  DECISION_LABELS,
  FLOW_BY_ID,
  GROUP_LABELS,
  ITEM_BY_ID,
  PRICING_BY_ID,
  ROLE_IDS,
  ROLES,
  SENSITIVITY_LABELS,
  type AccessLevel,
  type BlueprintItem,
  type Decision,
  type RoleId,
} from '@/data/siteBlueprint'
import { getDecision, getNote, type TriageState } from '@/lib/blueprint/triage'

const DECISIONS: Array<{ value: Decision; icon: typeof Circle }> = [
  { value: 'undecided', icon: Circle },
  { value: 'keep', icon: Check },
  { value: 'merge', icon: GitMerge },
  { value: 'remove', icon: XCircle },
]

const ACCESS_STYLES: Record<AccessLevel, string> = {
  view: 'border-[#1FA9E8]/40 bg-[#1FA9E8]/10 text-[#4FC3F7]',
  edit: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  none: 'border-[#2A3880] bg-[#070A1D] text-[#7E8BA8]',
}

const SENSITIVITY_STYLES: Record<BlueprintItem['sensitivity'], string> = {
  public: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
  local: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
  internal: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
}

interface BlueprintDetailProps {
  item: BlueprintItem
  roleId: RoleId
  state: TriageState
  onDecision: (id: string, decision: Decision) => void
  onNote: (id: string, note: string) => void
  onSelectRelated: (id: string) => void
}

export default function BlueprintDetail({
  item,
  roleId,
  state,
  onDecision,
  onNote,
  onSelectRelated,
}: BlueprintDetailProps) {
  const pricingNode = item.kind === 'pricing' ? PRICING_BY_ID[item.id] : null
  const flowStage = item.kind === 'flow' ? FLOW_BY_ID[item.id] : null
  const decision = getDecision(state, item.id)
  const note = getNote(state, item.id)
  const activeRole = ROLES[roleId]
  const currentAccess = item.roles[roleId]
  const auditNote =
    item.kind === 'pricing'
      ? pricingNode?.auditNote
      : item.kind === 'flow'
        ? flowStage?.auditNote
        : item.auditNote

  const relatedFlowIds = pricingNode ? pricingNode.relatedFlow : item.relatedFlow ?? []
  const relatedPricingIds = flowStage ? flowStage.relatedPricing : item.relatedPricing ?? []
  const relatedFlow = relatedFlowIds
    .map((id) => FLOW_BY_ID[id])
    .filter((stage): stage is NonNullable<typeof stage> => Boolean(stage))
    .map((stage) => ({ id: stage.id, title: `${stage.order}. ${stage.title}` }))
  const relatedPricing = relatedPricingIds
    .map((id) => PRICING_BY_ID[id])
    .filter((node): node is NonNullable<typeof node> => Boolean(node))
    .map((node) => ({ id: node.id, title: node.title }))
  const relatedItemIds = [
    ...(pricingNode?.relatedItems ?? []),
    ...(flowStage?.relatedItems ?? []),
  ].filter((id, index, arr) => id !== item.id && arr.indexOf(id) === index)

  return (
    <article className="space-y-4">
      <header className="rounded-[2px] border border-[#1E285E] bg-gradient-to-br from-[#0B1033] via-[#0B1033] to-[#141B5E] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#1FA9E8]/40 bg-[#1FA9E8]/10 px-2 py-0.5 text-[#4FC3F7]">
            <Layers className="h-3 w-3" /> {GROUP_LABELS[item.group]}
          </span>
          <span
            className={`rounded-[2px] border px-2 py-0.5 ${SENSITIVITY_STYLES[item.sensitivity]}`}
          >
            {SENSITIVITY_LABELS[item.sensitivity]}
          </span>
          {item.recommendedDecision && (
            <span className="rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-2 py-0.5 text-[#CBD5E1]">
              建议：{DECISION_LABELS[item.recommendedDecision]}
            </span>
          )}
          <span className="rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-2 py-0.5 font-mono text-[#94A3B8]">
            ID: {item.id}
          </span>
        </div>

        <h2 className="mt-3 text-xl font-bold tracking-tight text-[#F1F5F9] sm:text-2xl">{item.title}</h2>
        <div className="mt-1.5 inline-flex max-w-full items-center gap-1.5 overflow-x-auto rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-2.5 py-1 font-mono text-xs text-[#4FC3F7]">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{item.path}</span>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#CBD5E1]">{item.summary}</p>
      </header>

      {auditNote && (
        <section className="rounded-[2px] border border-amber-500/30 bg-amber-500/10 p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <AlertTriangle className="h-4 w-4" /> 审计提示与已知风险
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-amber-100/90">{auditNote}</p>
        </section>
      )}

      <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#F1F5F9]">四层角色权限矩阵</h3>
          <span className="text-xs text-[#94A3B8]">
            当前视角：<span className="text-[#4FC3F7]">{activeRole.label}</span>
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ROLE_IDS.map((id) => {
            const meta = ROLES[id]
            const access = item.roles[id]
            const isActive = id === roleId
            return (
              <div
                key={id}
                className={`rounded-[2px] border p-3 ${
                  isActive
                    ? 'border-[#1FA9E8]/70 bg-[#141B5E]/70'
                    : 'border-[#1E285E] bg-[#070A1D]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#F1F5F9]">{meta.label}</span>
                  <span
                    className={`rounded-[2px] border px-2 py-0.5 text-[11px] ${ACCESS_STYLES[access.access]}`}
                  >
                    {ACCESS_LABELS[access.access]}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{access.note}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-[2px] border border-[#1E285E] bg-[#070A1D]/70 px-3 py-2 text-xs text-[#94A3B8]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4FC3F7]" />
          <span>
            在「{activeRole.label}」视角下，本项为
            <span className="mx-1 text-[#F1F5F9]">{ACCESS_LABELS[currentAccess.access]}</span>
            权限：{currentAccess.note}
          </span>
        </div>
      </section>

      <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-5">
        <h3 className="text-sm font-semibold text-[#F1F5F9]">人工梳理决策</h3>
        <p className="mt-1 text-xs text-[#94A3B8]">
          决策与备注只保存在本机浏览器 localStorage，不随构建发布。
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DECISIONS.map(({ value, icon: Icon }) => {
            const selected = decision === value
            const style =
              value === 'keep'
                ? selected
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-[#2A3880] text-[#CBD5E1] hover:border-emerald-500/50 hover:text-emerald-200'
                : value === 'merge'
                  ? selected
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-[#2A3880] text-[#CBD5E1] hover:border-amber-500/50 hover:text-amber-200'
                  : value === 'remove'
                    ? selected
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-[#2A3880] text-[#CBD5E1] hover:border-rose-500/50 hover:text-rose-200'
                    : selected
                      ? 'border-[#4FC3F7] bg-[#1FA9E8]/15 text-[#4FC3F7]'
                      : 'border-[#2A3880] text-[#CBD5E1] hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]'
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => onDecision(item.id, value)}
                className={`inline-flex items-center justify-center gap-2 rounded-[2px] border px-3 py-2 text-sm font-medium transition ${style}`}
              >
                <Icon className="h-4 w-4" /> {DECISION_LABELS[value]}
              </button>
            )
          })}
        </div>

        <label className="mt-4 block text-xs text-[#94A3B8]" htmlFor={`blueprint-note-${item.id}`}>
          梳理备注
        </label>
        <textarea
          id={`blueprint-note-${item.id}`}
          value={note}
          onChange={(event) => onNote(item.id, event.target.value)}
          rows={4}
          placeholder="记录保留/合并/移除的判断依据，例如：与 XX 页面合并、入口重复、保留给运营使用…"
          className="mt-1.5 w-full rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-3 py-2 text-sm leading-relaxed text-[#F1F5F9] placeholder:text-[#5B6785] focus:border-[#1FA9E8] focus:outline-none"
        />
      </section>

      {pricingNode && (
        <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]">
            <TagsIcon /> 价格逻辑拆解
          </h3>
          <div className="mt-3 space-y-3">
            <div className="rounded-[2px] border border-[#1FA9E8]/30 bg-[#1FA9E8]/5 p-3">
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#7E8BA8]">规则</div>
              <p className="mt-1 text-sm leading-relaxed text-[#F1F5F9]">{pricingNode.rule}</p>
            </div>
            {pricingNode.formula && (
              <div className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] p-3">
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#7E8BA8]">公式</div>
                <pre className="mt-1 overflow-x-auto font-mono text-xs leading-relaxed text-[#4FC3F7]">
                  {pricingNode.formula}
                </pre>
              </div>
            )}
            <p className="text-sm leading-relaxed text-[#CBD5E1]">{pricingNode.detail}</p>
            {pricingNode.exceptions && pricingNode.exceptions.length > 0 && (
              <div>
                <div className="text-xs font-medium text-[#94A3B8]">例外与边界</div>
                <ul className="mt-1.5 space-y-1.5">
                  {pricingNode.exceptions.map((exception) => (
                    <li
                      key={exception}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#CBD5E1]"
                    >
                      <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1FA9E8]" />
                      {exception}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <SourceList sources={pricingNode.sources} />
          </div>
        </section>
      )}

      {flowStage && (
        <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]">
            <FlowIcon /> 开源业务流程
            <span className="rounded-[2px] border border-[#1FA9E8]/40 bg-[#1FA9E8]/10 px-2 py-0.5 font-mono text-xs text-[#4FC3F7]">
              阶段 {flowStage.order}/8
            </span>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{flowStage.summary}</p>

          <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] p-3">
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#7E8BA8]">命令 / 入口</div>
              <div className="mt-2 space-y-1.5">
                {flowStage.commands.map((command) => (
                  <code
                    key={command}
                    className="block overflow-x-auto rounded-[2px] bg-[#0B1033] px-2 py-1.5 font-mono text-xs text-[#4FC3F7]"
                  >
                    {command}
                  </code>
                ))}
              </div>
            </div>
            <div className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] p-3">
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#7E8BA8]">产物</div>
              <ul className="mt-2 space-y-1.5">
                {flowStage.outputs.map((output) => (
                  <li key={output} className="flex items-start gap-2 text-xs leading-relaxed text-[#CBD5E1]">
                    <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1FA9E8]" />
                    {output}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {(relatedFlow.length > 0 || relatedPricing.length > 0 || relatedItemIds.length > 0) && (
        <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-5">
          <h3 className="text-sm font-semibold text-[#F1F5F9]">关联流程与价格逻辑</h3>
          <div className="mt-3 space-y-3">
            {relatedFlow.length > 0 && (
              <RelationRow label="关联流程" items={relatedFlow} onSelect={onSelectRelated} />
            )}
            {relatedPricing.length > 0 && (
              <RelationRow label="关联价格逻辑" items={relatedPricing} onSelect={onSelectRelated} />
            )}
            {relatedItemIds.length > 0 && (
              <RelationRow
                label="关联栏目"
                items={relatedItemIds
                  .map((id) => {
                    const target = ITEM_BY_ID[id]
                    return target ? { id: target.id, title: target.title } : null
                  })
                  .filter((entry): entry is { id: string; title: string } => Boolean(entry))}
                onSelect={onSelectRelated}
              />
            )}
          </div>
        </section>
      )}
    </article>
  )
}

function RelationRow({
  label,
  items,
  onSelect,
}: {
  label: string
  items: Array<{ id: string; title: string }>
  onSelect: (id: string) => void
}) {
  if (items.length === 0) return null
  return (
    <div>
      <div className="text-xs font-medium text-[#94A3B8]">{label}</div>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {items.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelect(entry.id)}
            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-2.5 py-1.5 text-xs text-[#CBD5E1] transition hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
          >
            {entry.title}
            <ChevronRight className="h-3 w-3" />
          </button>
        ))}
      </div>
    </div>
  )
}

function SourceList({ sources }: { sources: string[] }) {
  return (
    <div>
      <div className="text-xs font-medium text-[#94A3B8]">代码与数据来源</div>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {sources.map((source) => (
          <code
            key={source}
            className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-2 py-1 font-mono text-[11px] text-[#94A3B8]"
          >
            {source}
          </code>
        ))}
      </div>
    </div>
  )
}

function TagsIcon() {
  return <Layers className="h-4 w-4 text-[#4FC3F7]" />
}

function FlowIcon() {
  return <GitMerge className="h-4 w-4 text-[#4FC3F7]" />
}
