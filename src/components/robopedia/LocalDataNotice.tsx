import { Link } from 'react-router-dom'
import { ExternalLink, Info, Terminal } from 'lucide-react'

interface LocalDataNoticeProps {
  title: string
  description: string
  commands: string[]
}

export function LocalDataNotice({ title, description, commands }: LocalDataNoticeProps) {
  return (
    <section className="rounded-[2px] border border-[#1FA9E8]/35 bg-[#0B1033] p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <div className="rounded-[2px] bg-[#1FA9E8]/10 p-2 text-[#4FC3F7]">
          <Info className="h-5 w-5" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#F1F5F9]">{title}</h2>
          <p className="text-sm leading-relaxed text-[#94A3B8]">{description}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <a
          href="https://robowiki.github.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#1FA9E8]/15 px-4 py-2 font-medium text-[#1FA9E8] ring-1 ring-[#1FA9E8]/40 hover:bg-[#1FA9E8]/25"
        >
          打开 RoboWiki 公开部件库 <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <a
          href="https://robowiki.github.io/selector"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#2A3880] px-4 py-2 text-[#E2E8F0] hover:border-[#1FA9E8] hover:text-[#4FC3F7]"
        >
          在线公开选型台 <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <Link
          to="/vendors"
          className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#2A3880] px-4 py-2 text-[#E2E8F0] hover:border-[#1FA9E8] hover:text-[#4FC3F7]"
        >
          厂商手册与选型索引
        </Link>
        <Link
          to="/data"
          className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#2A3880] px-4 py-2 text-[#E2E8F0] hover:border-[#1FA9E8] hover:text-[#4FC3F7]"
        >
          返回数据站概览
        </Link>
      </div>

      <details className="mt-6 rounded-[2px] border border-[#1E285E] bg-[#070A1D]/80 p-4 text-xs text-[#94A3B8]">
        <summary className="flex cursor-pointer items-center gap-2 font-medium text-[#CBD5E1]">
          <Terminal className="h-3.5 w-3.5 text-[#1FA9E8]" /> 团队成员：在本机开启完整工作台（展开查看拉取命令）
        </summary>
        <p className="mt-3 leading-relaxed">
          出于订单/报价隐私与上游许可边界，本工作台的个人订单、微信/飞书报价明细只在本地或内网数据接口就绪时加载，公网构建产物不包含这些数据。在本机仓库根目录执行以下命令后重新启动开发服务即可：
        </p>
        <pre className="mt-2 overflow-x-auto rounded bg-[#0B1033] p-3 font-mono text-[#4FC3F7]">{commands.join('\n')}</pre>
      </details>
    </section>
  )
}

export default LocalDataNotice
