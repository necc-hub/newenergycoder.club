import { Link } from 'react-router-dom'
import { ExternalLink, LayoutGrid, SlidersHorizontal, Tags, Database } from 'lucide-react'

interface DataSiteNavProps {
  active: 'overview' | 'lab' | 'quotes'
}

const ITEMS = [
  { key: 'overview' as const, to: '/data', label: '数据站概览', icon: LayoutGrid },
  { key: 'lab' as const, to: '/robopedia', label: '工程选型与部件库', icon: SlidersHorizontal },
  { key: 'quotes' as const, to: '/robopedia-quotes', label: '报价库与学习参考', icon: Tags },
]

export function DataSiteNav({ active }: DataSiteNavProps) {
  return (
    <nav aria-label="数据站导航" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {ITEMS.map(({ key, to, label, icon: Icon }) => {
          const isActive = active === key
          return (
            <Link
              key={key}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-[2px] px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-[#1FA9E8] text-[#070A1D] ring-1 ring-[#1FA9E8]'
                  : 'text-[#94A3B8] hover:bg-[#141B5E] hover:text-zinc-100'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 px-2 text-xs">
        <Link to="/vendors" className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-[#4FC3F7]">
          <Database className="h-3.5 w-3.5" /> 厂商手册索引
        </Link>
        <a
          href="https://robowiki.github.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-[#4FC3F7]"
        >
          RoboWiki 公开站 <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </nav>
  )
}

export default DataSiteNav
