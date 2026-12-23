import { Briefcase, Code2, Eye, ShieldCheck } from 'lucide-react'
import { ROLE_IDS, ROLES, type RoleId } from '@/data/siteBlueprint'
import type { RoleScope } from '@/lib/blueprint/triage'

const ROLE_ICONS: Record<RoleId, typeof Eye> = {
  visitor: Eye,
  developer: Code2,
  maintainer: ShieldCheck,
  operator: Briefcase,
}

interface RoleSwitcherProps {
  roleId: RoleId
  scope: RoleScope
  onChange: (roleId: RoleId) => void
}

export default function RoleSwitcher({ roleId, scope, onChange }: RoleSwitcherProps) {
  const active = ROLES[roleId]

  return (
    <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.18em] text-[#7E8BA8]">角色视图</div>
          <h2 className="mt-1 text-base font-semibold text-[#F1F5F9]">切换四层角色，查看各自可见栏目与职责范围</h2>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          <span className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-2.5 py-1 text-[#4FC3F7]">
            可见 {scope.visible}/{scope.total}
          </span>
          <span className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-2.5 py-1 text-[#94A3B8]">
            可编辑 {scope.editable}
          </span>
          <span className="rounded-[2px] border border-[#1E285E] bg-[#070A1D] px-2.5 py-1 text-[#94A3B8]">
            不可见 {scope.hidden}
          </span>
        </div>
      </div>

      <div role="tablist" aria-label="角色视图" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ROLE_IDS.map((id) => {
          const meta = ROLES[id]
          const Icon = ROLE_ICONS[id]
          const selected = id === roleId
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(id)}
              className={`flex items-center justify-center gap-2 rounded-[2px] border px-3 py-2.5 text-sm font-medium transition ${
                selected
                  ? 'border-[#1FA9E8] bg-[#1FA9E8] text-[#070A1D]'
                  : 'border-[#2A3880] bg-[#070A1D]/60 text-[#CBD5E1] hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]'
              }`}
            >
              <Icon className="h-4 w-4" /> {meta.label}
            </button>
          )
        })}
      </div>

      <div className="mt-4 rounded-[2px] border border-[#1E285E] bg-[#070A1D]/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-[2px] border border-[#1FA9E8]/40 bg-[#1FA9E8]/10 px-2 py-0.5 text-xs text-[#4FC3F7]">
            {active.label}视图
          </span>
          <span className="text-xs text-[#94A3B8]">仅显示该角色可访问的栏目；可在下方切换显示全部</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{active.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {active.scope.map((entry) => (
            <span
              key={entry}
              className="rounded-[2px] border border-[#2A3880] bg-[#0B1033] px-2.5 py-1 text-xs text-[#94A3B8]"
            >
              {entry}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
