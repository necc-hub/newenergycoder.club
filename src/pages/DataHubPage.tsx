import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  Boxes,
  ExternalLink,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Tags,
  Wallet,
} from 'lucide-react'
import SEO from '@/components/SEO'
import DataSiteNav from '@/components/robopedia/DataSiteNav'

interface LocalStatusProbe {
  dataVersion: string
  semanticsVersion: string
  counts: Record<string, number>
}

const PRINCIPLES = [
  { title: '来源分级与可追溯', desc: 'A 级逐项核对手册、B 级厂商公开页、C 级仅作线索不进推荐；保留核对日期与来源链接。' },
  { title: '额定与峰值分开', desc: '连续需求只看额定扭矩，绝不用峰值扭矩冒充；缺值记 null 不当 0，未知项进入待复核。' },
  { title: '历史实付不等于标价', desc: '教育折扣、协议价与历史成交只作预算参考区间；单笔发票总额与均摊价不混作单件单价。' },
]

export default function DataHubPage() {
  const [localStatus, setLocalStatus] = useState<LocalStatusProbe | null>(null)
  const [probed, setProbed] = useState(false)

  useEffect(() => {
    let alive = true
    fetch('/__robopedia/status')
      .then(async (r) => {
        if (!r.ok || !r.headers.get('content-type')?.includes('json')) return null
        const body = await r.json()
        return body?.ok ? (body as LocalStatusProbe) : null
      })
      .then((body) => {
        if (!alive) return
        setLocalStatus(body)
        setProbed(true)
      })
      .catch(() => {
        if (alive) {
          setLocalStatus(null)
          setProbed(true)
        }
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="bg-[#070A1D] text-[#E2E8F0]">
      <SEO
        title="数据站 · 选型与采购数据中心"
        description="NEC 数据站：机器人选型标准、参数建模、部件目录、厂商手册与采购报价学习参考的统一入口。"
        path="/data"
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <DataSiteNav active="overview" />

        <section className="mb-8 rounded-[2px] border border-[#1E285E] bg-gradient-to-br from-[#0B1033] via-[#0B1033] to-[#141B5E] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#1FA9E8]/40 bg-[#1FA9E8]/10 px-3 py-1 text-[#4FC3F7]">
              <Layers className="h-3.5 w-3.5" /> NEC 数据站
            </span>
            {probed && localStatus && (
              <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-200">
                本地数据已连接 · {localStatus.dataVersion}
              </span>
            )}
            {probed && !localStatus && (
              <span className="rounded-[2px] border border-[#2A3880] bg-[#141B5E]/70 px-3 py-1 text-[#CBD5E1]">
                公开目录模式
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">数据与选型中心</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            把主站的工程落地、厂商资料与选型数据工具有机串起来：公开访客可直接查阅厂商手册、公开部件库与选型方法；NEC 成员在本机拉取数据后，即可使用供应商分析、内部报价库、历史实付学习与参数建模全套工作台。
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/robopedia?cat=open_hw"
              className="inline-flex items-center gap-2 rounded-[2px] bg-[#1FA9E8]/20 px-4 py-2.5 text-sm font-semibold text-[#1FA9E8] ring-1 ring-[#1FA9E8]/50 hover:bg-[#1FA9E8]/30"
            >
              <Boxes className="h-4 w-4" /> 浏览开源硬件目录 <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/robopedia-quotes"
              className="inline-flex items-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#0B1033] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
            >
              <Tags className="h-4 w-4" /> 报价库与实付学习参考
            </Link>
            <Link
              to="/vendors"
              className="inline-flex items-center gap-2 rounded-[2px] border border-[#2A3880] bg-[#0B1033] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] hover:border-[#1FA9E8]/60 hover:text-[#4FC3F7]"
            >
              <BookOpenCheck className="h-4 w-4" /> 厂商手册与选型索引
            </Link>
          </div>

          {localStatus && (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['目录部件', localStatus.counts.parts],
                ['整机方案', localStatus.counts.robots],
                ['BOM 行数', localStatus.counts.bom_lines],
                ['材料/工艺', localStatus.counts.materials],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-[2px] border border-[#1E285E] bg-[#070A1D]/80 p-3">
                  <div className="text-xs text-[#7E8BA8]">{label}</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-[#F1F5F9]">{val}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: '工程选型与 MJCF 建模',
              desc: '电压档位、CAN/CANFD 总线、来源等级与扭矩预算筛选；一键生成四足/机械臂参数模型与 MuJoCo MJCF。',
              to: '/robopedia?tab=selection',
              icon: SlidersHorizontal,
              tag: '本地参数快照',
            },
            {
              title: '供应商与采购看板',
              desc: '本地淘宝机器人采购、复购与供应商备注、教育优惠比价、微信付款与自有设备资产联动。',
              to: '/robopedia?tab=suppliers',
              icon: Wallet,
              tag: '本地采购数据',
            },
            {
              title: '开源硬件与部件目录',
              desc: '公开部件参数在线浏览：开源硬件、关节电机、控制器、相机与雷达等品类的参数筛选与并排对比。',
              to: '/robopedia?cat=open_hw',
              icon: Boxes,
              tag: '公网可用',
            },
            {
              title: '报价库与实付学习参考',
              desc: '汇总本地表格、微信报价单/PDF、飞书已支付与 BOM 报价；对比历史实付中位数与官方标价。',
              to: '/robopedia-quotes',
              icon: Tags,
              tag: '本地报价库',
            },
          ].map(({ title, desc, to, icon: Icon, tag }) => (
            <Link
              key={title}
              to={to}
              className="group flex flex-col justify-between rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-5 transition hover:border-[#1FA9E8]/60 hover:bg-[#141B5E]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="rounded-[2px] bg-[#1FA9E8]/10 p-2 text-[#4FC3F7]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-[2px] bg-[#141B5E] px-2.5 py-0.5 text-[11px] text-[#94A3B8]">{tag}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#F1F5F9] group-hover:text-cyan-200">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#4FC3F7]">
                打开模块 <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </section>

        <section className="mb-8 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-base font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> NEC 选型与报价数据口径（主站统一规范）
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-[2px] border border-[#1E285E] bg-[#070A1D]/80 p-4">
                <div className="text-sm font-medium text-[#E2E8F0]">{p.title}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/70 p-5 text-xs leading-relaxed text-[#94A3B8] sm:p-6">
          <div className="mb-2 font-medium text-[#E2E8F0]">公开数据源与许可说明</div>
          <p>
            公开部件参数口径参考 RoboWiki（整理集合适用 AGPL-3.0，引用格式：<code className="rounded bg-[#0B1033] px-1.5 py-0.5 text-[#CBD5E1]">RoboWiki Data, data_version, https://github.com/RoboWiki/RoboWiki</code>）。
            本站的本地订单、微信与飞书报价明细仅在本地数据接口可用时加载，公网构建产物不包含个人订单或私密报价，搜索引擎不索引内部工作台。
          </p>
          <div className="mt-3 flex flex-wrap gap-4">
            <Link to="/engineering" className="text-[#4FC3F7] hover:underline">主站工程落地 →</Link>
            <Link to="/projects" className="text-[#4FC3F7] hover:underline">项目展示 →</Link>
            <a href="https://robowiki.github.io/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#4FC3F7] hover:underline">
              RoboWiki 公开站 <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
