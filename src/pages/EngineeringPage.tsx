import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Cpu, Eye, Mail, Wrench } from 'lucide-react'
import SEO from '@/components/SEO'
import { Button } from '@/components/ui/button'
import { useLanguage, useTranslation } from '@/contexts/LanguageContext'
import {
  hardwareModules,
  HARDWARE_LABELS,
  sponsorCredits,
  type HardwareCategory,
} from '@/data/engineeringRecord'
import { sponsorMetas } from '@/lib/i18n/constants/team'

const CUT_CORNER = {
  clipPath:
    'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
}

const DEPARTMENTS = [
  {
    id: 'mechanical',
    icon: Wrench,
    title: { zh: '机械 / 机构', en: 'Mechanical' },
    threshold: {
      zh: '看得懂图纸，愿意动手加工与装配。',
      en: 'Can read drawings and is willing to fabricate and assemble.',
    },
    tools: ['SolidWorks', 'STEP', 'FDM 3D 打印', '型材结构'],
    task: {
      zh: '拆一份 ROBOCON 赛季图纸，输出一份可打印的关节件改进方案。',
      en: 'Review a ROBOCON season drawing and propose a printable joint improvement.',
    },
    resource: '/engineering',
  },
  {
    id: 'electronics',
    icon: Cpu,
    title: { zh: '电控 / 嵌入式', en: 'Electronics / Embedded' },
    threshold: {
      zh: '会 C 语言和基础电路，愿意在实验室反复调试。',
      en: 'Knows C and basic circuits, and is comfortable with repeated lab debugging.',
    },
    tools: ['STM32', 'FreeRTOS', 'Modbus RTU', '示波器'],
    task: {
      zh: '让一块 STM32 开发板驱动 M3508 电机，并完成转速闭环记录。',
      en: 'Drive an M3508 motor from an STM32 board and log a closed-loop speed test.',
    },
    resource: '/learning/embedded',
  },
  {
    id: 'vision',
    icon: Eye,
    title: { zh: '视觉 / 算法', en: 'Vision / Algorithms' },
    threshold: {
      zh: '有 Python 基础，愿意从数据采集和标定做起。',
      en: 'Has Python fundamentals and is willing to start with data collection and calibration.',
    },
    tools: ['Python', 'OpenCV', 'K230', 'ROS 2'],
    task: {
      zh: '用摄像头识别场地色块，输出一页识别准确率与失败样本分析。',
      en: 'Detect field colour blocks with a camera and report accuracy plus failure cases.',
    },
    resource: '/projects',
  },
  {
    id: 'operations',
    icon: Mail,
    title: { zh: '运营 / 宣发', en: 'Operations / Outreach' },
    threshold: {
      zh: '写得清楚、做得完，愿意把工程结果讲给人听。',
      en: 'Writes clearly, follows through and can explain engineering results to others.',
    },
    tools: ['Markdown', 'Figma', '公众号', '赞助档案'],
    task: {
      zh: '把一个项目仓库整理成 300 字案例卡，附三条可核验出处。',
      en: 'Turn a project repo into a 300-word case card with three verifiable sources.',
    },
    resource: '/sponsors',
  },
]

const HARDWARE_CATEGORIES: HardwareCategory[] = ['pcb', 'structure', 'firmware', 'documentation']

export function EngineeringPage() {
  const { language } = useLanguage()
  const t = useTranslation()
  const isZh = language === 'zh'
  const [activeCategory, setActiveCategory] = useState<HardwareCategory | 'all'>('all')
  const [query, setQuery] = useState('')

  const sponsors = useMemo(
    () =>
      sponsorMetas.map((meta, idx) => {
        const text = t.team.sponsors[idx]
        return {
          id: meta.id,
          name: meta.name,
          levelName: t.team.sponsorSection.levelNames[meta.level],
          role: text?.role ?? '',
          image: meta.image ?? '',
          supports: text?.supports ?? [],
          website: meta.website && meta.website !== '#' ? meta.website : undefined,
        }
      }),
    [t.team.sponsors, t.team.sponsorSection.levelNames],
  )

  const filteredHardware = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return hardwareModules.filter((item) => {
      const categoryMatch = activeCategory === 'all' || item.category === activeCategory
      const text = [item.name, ...item.tags, item.summary.zh, item.summary.en].join(' ').toLowerCase()
      return categoryMatch && (!needle || text.includes(needle))
    })
  }, [activeCategory, query])

  return (
    <div className="min-h-screen bg-nec-void text-white">
      <SEO
        title={isZh ? '赞助致谢 · 招新任务 · 开源硬件目录' : 'Credits, Department Tasks & Hardware Index'}
        description={
          isZh
            ? '把赞助落到具体器件与项目，按四个部门拆解入门任务，并提供可检索的开源硬件与模块 BOM 索引。'
            : 'Sponsor resources mapped to real projects, four department onboarding tasks, and a searchable open-source hardware BOM index.'
        }
        path="/engineering"
      />

      <header className="border-b border-nec-line">
        <nav className="container flex flex-wrap items-center gap-x-2 py-4 text-sm">
          <Link to="/" className="text-nec-cyan transition-colors hover:text-nec-cyan-hover">
            New Energy Coder Club
          </Link>
          <span className="text-nec-mute">/</span>
          <span className="text-nec-sub">{isZh ? '工程落地' : 'Engineering'}</span>
        </nav>
      </header>

      <section className="container pb-12 pt-14 sm:pt-20">
        <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">NEC // CREDIT · ONBOARDING · BOM</p>
        <h1 className="mt-6 max-w-5xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {isZh ? '把资源、任务与模块，' : 'Resources, tasks and modules,'}
          <br className="hidden sm:block" />
          {isZh ? '一起交到新人手里' : 'handed to the next engineer'}
        </h1>
        <p className="mt-6 max-w-3xl text-lg font-light leading-relaxed text-nec-sub">
          {isZh
            ? '赞助致谢写清楚用途与项目，招新任务对应四个部门，硬件目录只收录仓库里能查到出处的模块。'
            : 'Credits name the actual use and project. Onboarding tasks map to four departments. The hardware index only lists what can be sourced in our repos.'}
        </p>
      </section>

      {/* 01 // CREDIT */}
      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container py-16">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">01 // CREDIT</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                {isZh ? '赞助落地致谢墙' : 'Sponsor credits wall'}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-nec-body">
                {isZh
                  ? '不做单纯 logo 墙：每一条都写明赞助了什么、用在哪个项目或开源方向上。'
                  : 'More than a logo wall: each entry states what was provided and where it was used.'}
              </p>
            </div>
            <Link
              to="/sponsors"
              className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-nec-sub transition-colors hover:text-nec-cyan"
            >
              {isZh ? '查看完整赞助案例' : 'View all sponsor cases'}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid gap-px overflow-hidden border border-nec-line bg-nec-line md:grid-cols-2 lg:grid-cols-3">
            {sponsorCredits.map((credit, index) => {
              const sponsor = sponsors.find((item) => item.id === credit.sponsorId)
              return (
                <article key={credit.sponsorId} className="bg-nec-ink p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-[2px] border border-nec-line bg-white p-1.5">
                        {sponsor?.image && (
                          <img
                            src={sponsor.image}
                            alt={`${credit.sponsorId} logo`}
                            loading="lazy"
                            className="max-h-9 w-full object-contain"
                          />
                        )}
                      </div>
                      <div>
                        <h3 className="text-base font-bold tracking-tight">
                          {sponsor?.name ?? credit.sponsorId}
                        </h3>
                        <p className="mt-1 font-mono text-[11px] tracking-[0.12em] text-nec-cyan">
                          {String(index + 1).padStart(2, '0')} / {sponsor?.levelName ?? credit.sponsorId}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-nec-line pt-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                      {isZh ? '用在 / USED IN' : 'USED IN'}
                    </p>
                    {credit.projectUrl ? (
                      <a
                        href={credit.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-nec-cyan-hover"
                      >
                        {credit.projectLabel}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <p className="mt-2 text-sm font-semibold text-white">{credit.projectLabel}</p>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-nec-body">
                      {isZh ? credit.noteZh : credit.noteEn}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {sponsor?.supports.map((support) => (
                      <li key={support.item} className="flex gap-3 text-xs leading-relaxed text-nec-sub">
                        <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-nec-cyan" />
                        <span>
                          {support.item}
                          {support.quantity && (
                            <span className="ml-1.5 text-nec-mute">· {support.quantity}</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {sponsor?.website && (
                    <a
                      href={sponsor.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs text-nec-cyan transition-colors hover:text-nec-cyan-hover"
                    >
                      {isZh ? '访问官网' : 'Website'}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* 02 // ONBOARDING */}
      <section className="container py-16">
        <div className="mb-10 flex flex-col gap-4 border-b border-nec-line pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">02 // ONBOARDING</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {isZh ? '四部门招新与入门任务卡' : 'Four departments, four first tasks'}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-nec-body">
              {isZh
                ? '每张卡写清入门门槛、常用工具链和第一个练手任务，从团队页过来的新生可以直接开始。'
                : 'Each card lists the entry bar, common toolchain and a first hands-on task for newcomers arriving from the team page.'}
            </p>
          </div>
          <Link
            to="/join"
            className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-nec-sub transition-colors hover:text-nec-cyan"
          >
            {isZh ? '加入俱乐部' : 'Join NEC'}
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid gap-px overflow-hidden border border-nec-line bg-nec-line md:grid-cols-2">
          {DEPARTMENTS.map((dept, index) => (
            <article key={dept.id} className="bg-nec-void p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <dept.icon className="h-6 w-6 text-nec-cyan" aria-hidden />
                  <h3 className="text-xl font-bold tracking-tight">
                    {isZh ? dept.title.zh : dept.title.en}
                  </h3>
                </div>
                <span className="font-mono text-xs tracking-[0.18em] text-nec-mute">
                  {String(index + 1).padStart(2, '0')} // DEPT
                </span>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-nec-body">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                  {isZh ? '门槛 / ENTRY' : 'ENTRY'} ·{' '}
                </span>
                {isZh ? dept.threshold.zh : dept.threshold.en}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {dept.tools.map((tool) => (
                  <span
                    key={tool}
                    className="border border-nec-line px-2 py-1 font-mono text-[11px] tracking-[0.12em] text-nec-sub"
                  >
                    {tool}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex gap-3 border-t border-nec-line pt-5">
                <span aria-hidden className="mt-2 h-px w-5 shrink-0 bg-nec-cyan" />
                <p className="text-sm leading-relaxed text-nec-strong">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                    {isZh ? '第一个任务 / TASK 01' : 'TASK 01'} ·{' '}
                  </span>
                  {isZh ? dept.task.zh : dept.task.en}
                </p>
              </div>

              <Link
                to={dept.resource}
                className="mt-6 inline-flex items-center gap-1.5 text-sm text-nec-cyan transition-colors hover:text-nec-cyan-hover"
              >
                {isZh ? '打开学习入口' : 'Open learning path'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 03 // BOM INDEX */}
      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container py-16">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">03 // BOM INDEX</p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                {isZh ? '开源硬件与模块目录' : 'Open hardware & module index'}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-nec-body">
                {isZh
                  ? '收录已验证、可复用的 PCB 板卡、结构件、固件包与文档。每条都指向真实仓库。'
                  : 'Reusable PCB boards, structures, firmware and docs that have been validated and linked to real repos.'}
              </p>
            </div>
            <p className="font-mono text-xs tracking-[0.14em] text-nec-sub">
              {String(filteredHardware.length).padStart(2, '0')} /{' '}
              {String(hardwareModules.length).padStart(2, '0')} MODULES
            </p>
          </div>

          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {(['all', ...HARDWARE_CATEGORIES] as const).map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] transition-colors ${
                    activeCategory === category
                      ? 'border-nec-cyan bg-nec-cyan text-nec-ink'
                      : 'border-nec-line text-nec-sub hover:border-nec-cyan hover:text-nec-cyan-hover'
                  }`}
                >
                  {category === 'all'
                    ? isZh
                      ? '全部'
                      : 'ALL'
                    : isZh
                      ? HARDWARE_LABELS[category].zh
                      : HARDWARE_LABELS[category].en}
                </button>
              ))}
            </div>
            <label className="flex w-full items-center gap-3 border border-nec-line bg-nec-void px-4 py-2 md:w-72">
              <span className="font-mono text-[11px] tracking-[0.14em] text-nec-mute">SEARCH</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={isZh ? '模块名 / 标签 / 技术栈' : 'Name / tag / stack'}
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-nec-mute"
              />
            </label>
          </div>

          {filteredHardware.length === 0 ? (
            <p className="border border-nec-line p-8 text-sm text-nec-sub">
              {isZh ? '没有匹配的模块，换个关键词试试。' : 'No matching modules. Try another keyword.'}
            </p>
          ) : (
            <div className="grid gap-px overflow-hidden border border-nec-line bg-nec-line md:grid-cols-2 lg:grid-cols-3">
              {filteredHardware.map((item) => (
                <article key={item.id} className="bg-nec-ink">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-40 w-full border-b border-nec-line object-cover"
                    />
                  )}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold tracking-tight">{item.name}</h3>
                      <span className="shrink-0 border border-nec-line px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-nec-cyan">
                        {isZh ? HARDWARE_LABELS[item.category].zh : HARDWARE_LABELS[item.category].en}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-nec-body">
                      {isZh ? item.summary.zh : item.summary.en}
                    </p>
                    <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-nec-mute">
                      {isZh ? item.status.zh : item.status.en}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-nec-line px-1.5 py-0.5 font-mono text-[10px] tracking-[0.1em] text-nec-sub"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-sm text-nec-cyan transition-colors hover:text-nec-cyan-hover"
                    >
                      {isZh ? '打开仓库' : 'Open repo'}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container py-20">
        <div className="border border-nec-line bg-nec-navy p-8 sm:p-12">
          <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">04 // CONTACT</p>
          <h2 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            {isZh ? '有资源、有问题，或者想接手一个模块' : 'Have resources, questions, or a module to adopt?'}
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-nec-body">
            {isZh
              ? '告诉我们你想支持的方向，或者你想挑战的入门任务。我们会给出具体场景、工具链和交付方式。'
              : 'Tell us which direction you want to support or which onboarding task you want to tackle. We will give you a concrete scenario, toolchain and delivery path.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              className="rounded-[2px] bg-nec-cyan font-bold text-nec-ink hover:bg-nec-cyan-hover"
              style={CUT_CORNER}
            >
              <a href="mailto:22230635@czu.cn">
                <Mail className="mr-2 h-4 w-4" />
                22230635@czu.cn
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-[2px] border-nec-line bg-transparent text-white hover:border-nec-cyan hover:text-nec-cyan-hover"
            >
              <Link to="/team">
                {isZh ? '回到团队页' : 'Back to team'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
